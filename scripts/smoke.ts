/**
 * End-to-end smoke test against the REAL Supabase project, driven through the
 * real UI in the locally installed Microsoft Edge (playwright-core, no download).
 *
 *   node scripts/smoke.ts [appUrl] [screenshotDir]
 *
 * Creates a throwaway account (smoke_<random>), plays through the core flows,
 * checks that direct database writes are rejected, and prints the account email
 * so it can be removed afterwards (see PROJECT.md).
 */
import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { createClient } from "@supabase/supabase-js";
import { chromium, type Page } from "playwright-core";

const appUrl = process.argv[2] ?? "http://localhost:5173/";
const shots = process.argv[3] ?? "smoke-shots";
mkdirSync(shots, { recursive: true });

const env = Object.fromEntries(
  readFileSync(new URL("../.env.local", import.meta.url), "utf8")
    .split(/\r?\n/)
    .filter((l) => l.includes("="))
    .map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]),
);

const rand = Math.random().toString(36).slice(2, 8);
const username = `smoke_${rand}`;
const email = `nexus.smoke.${rand}@example.com`;
const password = `Sm0ke-${rand}-pass`;

const results: { step: string; ok: boolean; info?: string }[] = [];
function check(step: string, ok: boolean, info?: string) {
  results.push({ step, ok, info });
  console.log(`${ok ? "PASS" : "FAIL"}  ${step}${info ? `  (${info})` : ""}`);
}

async function shot(page: Page, name: string) {
  await page.waitForTimeout(900); // let entrance animations settle
  await page.screenshot({ path: join(shots, `${name}.png`), fullPage: true });
}

const browser = await chromium.launch({ channel: "msedge", headless: true });
const consoleErrors: string[] = [];
const openPages: Page[] = [];
try {
  // ---------- Desktop: register through the UI ----------
  const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await desktop.newPage();
  openPages.push(page);
  page.on("console", (m) => m.type() === "error" && consoleErrors.push(m.text()));
  page.on("pageerror", (e) => consoleErrors.push(String(e)));

  await page.goto(appUrl);
  await page.getByRole("tab", { name: "Create account" }).click();
  await page.getByLabel("Tamer name").fill(username);
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByText("Great name").waitFor({ timeout: 8000 });
  check("username availability check", true);
  await shot(page, "01-register-desktop");
  await page.getByRole("button", { name: "Create my account" }).click();

  await page.getByRole("heading", { name: "Choose your first companion" }).waitFor({ timeout: 15000 });
  check("registration logs in and shows the starter choice", true);
  await shot(page, "02-home-desktop");

  // ---------- Daily reward (server-validated) ----------
  await page.getByRole("button", { name: /Claim day 1/ }).click();
  await page.getByText("Daily blessing received").waitFor({ timeout: 10000 });
  await shot(page, "03-daily-claimed-modal");
  await page.getByRole("button", { name: "Collect" }).click();
  const claimedBtn = page.getByRole("button", { name: "Claimed" });
  await claimedBtn.waitFor({ timeout: 5000 });
  check("daily reward claimed once, button locks", await claimedBtn.isDisabled());
  const coinsTitle = await page.locator('[title^="Coins:"]').first().getAttribute("title");
  check("wallet shows 500 + 150 coins", coinsTitle === "Coins: 650", coinsTitle ?? "");


  // ---------- Phase 2: starter, chests, collection ----------
  await page.getByRole("button", { name: /cindrel/i }).first().click();
  await page.getByRole("button", { name: "Bind Cindrel" }).click();
  await page.getByText("joined your team").waitFor({ timeout: 10000 });
  await shot(page, "10-starter-bound");
  await page.getByRole("button", { name: "Open my chests" }).click();
  await page.getByRole("heading", { name: "Chests", exact: true }).waitFor();
  await page.getByText("Arcane Chest").first().waitFor();
  await shot(page, "11-chests-desktop");
  for (let i = 0; i < 2; i++) {
    await page.getByRole("button", { name: "Open", exact: true }).first().click();
    await page.getByRole("button", { name: "Open chest" }).click({ force: true });
    const done = page.getByRole("button", { name: /Awesome|Done for now/ });
    await done.waitFor({ timeout: 15000 });
    await shot(page, `12-chest-reveal-${i}`);
    await done.click();
    await page.waitForTimeout(400);
  }
  check("welcome chests open with server rolls", true);
  await page.getByRole("button", { name: /350 · Buy & open/ }).click();
  await page.getByRole("button", { name: "Open chest" }).click({ force: true });
  await page.getByRole("button", { name: /Awesome|Done for now/ }).click({ timeout: 15000 });
  check("buy & open a Rift Chest with coins", true);

  await page.getByRole("link", { name: "Collection" }).first().click();
  await page.getByText("Team power").waitFor();
  await page.waitForTimeout(800);
  const petCount = await page.locator('main button[aria-label*=", level "]').count();
  check("collection lists every pet (4 + team slot)", petCount >= 5, `${petCount} cards`);
  await shot(page, "13-collection-desktop");
  await page.locator('main .grid button[aria-label*=", level "]').last().click();
  await page.getByText(/Strong vs/).waitFor();
  await shot(page, "14-pet-detail");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Edit team" }).click();
  const unpicked = page.locator('[role="dialog"] button[aria-pressed="false"]');
  await unpicked.first().click();
  await unpicked.first().click();
  await page.getByRole("button", { name: /Save team \(3\/3\)/ }).click();
  await page.getByText("Team saved").waitFor({ timeout: 10000 });
  check("team of three saved on the server", true);
  await page.getByRole("tab", { name: "Codex" }).click();
  await page.getByText("Discovered").waitFor();
  await shot(page, "15-codex");
  await page.getByRole("link", { name: "Nexus" }).first().click();
  await page.getByRole("heading", { name: username }).waitFor();
  await shot(page, "16-home-with-team");

  // ---------- Profile ----------
  await page.getByRole("link", { name: "Profile" }).first().click();
  await page.getByText("Security & session").waitFor();
  await shot(page, "04-profile-desktop");

  // ---------- Persistence: reload keeps the session and state ----------
  await page.reload();
  await page.getByText("Security & session").waitFor({ timeout: 15000 });
  check("session survives reload (deep link /profile)", true);

  // ---------- Mobile: second device signs in ----------
  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  const m = await mobile.newPage();
  openPages.push(m);
  m.on("pageerror", (e) => consoleErrors.push(String(e)));
  await m.goto(appUrl);
  await shot(m, "05-signin-mobile");
  await m.getByLabel("Email", { exact: true }).fill(email);
  await m.getByLabel("Password", { exact: true }).fill(password);
  await m.getByRole("button", { name: "Enter the Nexus" }).click();
  await m.getByRole("heading", { name: username }).waitFor({ timeout: 15000 });
  const mobileClaimed = await m.getByRole("button", { name: "Claimed" }).isDisabled();
  check("second device sees the same saved progress", mobileClaimed);
  const overflow = await m.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check("no horizontal overflow on a 390px phone", overflow <= 0, `overflow ${overflow}px`);
  await shot(m, "06-home-mobile");
  await m.getByRole("link", { name: "Collection" }).first().click();
  await m.getByText("Team power").waitFor();
  await shot(m, "07-collection-mobile");
  await m.getByRole("link", { name: "Chests" }).first().click();
  await m.getByRole("heading", { name: "Chests", exact: true }).waitFor();
  await shot(m, "08-chests-mobile");

  // ---------- Security: direct writes must be rejected ----------
  const sb = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: false } });
  const { data: signIn, error: signInError } = await sb.auth.signInWithPassword({ email, password });
  check("API sign-in works", !signInError && Boolean(signIn.session), signInError?.message);
  const uid = signIn.user!.id;
  const upd = await sb.from("wallets").update({ coins: 999999 }).eq("user_id", uid).select();
  check("direct wallet update is rejected", Boolean(upd.error) || (upd.data?.length ?? 0) === 0, upd.error?.message);
  const ins = await sb.from("currency_ledger").insert({ user_id: uid, currency: "gems", delta: 1, balance_after: 1, reason: "x" });
  check("direct ledger insert is rejected", Boolean(ins.error), ins.error?.message);
  const again = await sb.rpc("claim_daily_reward");
  check("second daily claim is rejected by the server", Boolean(again.error), again.error?.message);
  const others = await sb.from("wallets").select("user_id");
  check("only own wallet is visible", (others.data ?? []).every((w) => w.user_id === uid), `${others.data?.length} rows`);
  const anon = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: false } });
  const anonProfiles = await anon.from("profiles").select("id");
  check("signed-out visitors cannot read profiles", Boolean(anonProfiles.error) || (anonProfiles.data?.length ?? 0) === 0);

  check("no console errors", consoleErrors.length === 0, consoleErrors.slice(0, 3).join(" | "));
} catch (e) {
  check("smoke run", false, (e as Error).message.split("\n").slice(0, 3).join(" "));
  for (const [i, pg] of openPages.entries()) await pg.screenshot({ path: join(shots, `fail-${i}.png`) }).catch(() => undefined);
  if (consoleErrors.length) console.log("console:", consoleErrors.slice(0, 5).join(" | "));
} finally {
  await browser.close();
}

console.log(`\nTest account: ${email}`);
const failed = results.filter((r) => !r.ok);
console.log(failed.length ? `${failed.length} check(s) FAILED` : `All ${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
