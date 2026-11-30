import { motion } from "motion/react";
import { Info, Package } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { RarityBadge } from "@/components/game/Badges";
import { ChestArt } from "@/components/game/ChestArt";
import { Button } from "@/components/ui/Button";
import { Amount } from "@/components/ui/Currency";
import { CurrencyIcon } from "@/components/ui/CurrencyIcon";
import { Modal } from "@/components/ui/Modal";
import { Panel } from "@/components/ui/Panel";
import { Spinner } from "@/components/ui/Spinner";
import { RARITIES, RARITY_ORDER } from "@/game/elements";
import { api } from "@/lib/api";
import type { ChestType, PlayerChest, Species } from "@/lib/types";
import { useCatalog } from "@/state/catalog";
import { usePets } from "@/state/pets";
import { useSession } from "@/state/session";
import { toast } from "@/state/toast";
import { ChestOpening } from "./ChestOpening";

const NO_SPECIES: Species[] = [];

const SOURCE_TEXT: Record<string, string> = {
  welcome: "Welcome gift",
  daily_reward: "Daily blessing",
  level_up: "Level-up reward",
  shop: "Bought in the shop",
};

export function ChestsPage() {
  const catalog = useCatalog((s) => s.catalog);
  const chests = usePets((s) => s.chests);
  const loadChests = usePets((s) => s.loadChests);
  const wallet = useSession((s) => s.player?.wallet);
  const setPlayer = useSession((s) => s.setPlayer);
  const [opening, setOpening] = useState<PlayerChest | null>(null);
  const [odds, setOdds] = useState<ChestType | null>(null);
  const [buying, setBuying] = useState<string | null>(null);

  useEffect(() => {
    loadChests().catch((e: Error) => toast.error("Couldn't load chests", e.message));
  }, [loadChests]);

  const grouped = useMemo(() => {
    const map = new Map<string, PlayerChest[]>();
    for (const c of chests ?? []) map.set(c.chest_type, [...(map.get(c.chest_type) ?? []), c]);
    return [...map.entries()].sort((a, b) => (catalog?.chests.find((t) => t.id === a[0])?.tier ?? 0) - (catalog?.chests.find((t) => t.id === b[0])?.tier ?? 0));
  }, [chests, catalog]);

  if (!catalog || !wallet) return null;
  const shop = catalog.chests.filter((c) => c.price_coins != null || c.price_gems != null);
  const nextOfSameType = opening ? (chests ?? []).find((c) => c.chest_type === opening.chest_type && c.id !== opening.id) : null;

  async function buy(type: ChestType) {
    setBuying(type.id);
    try {
      const r = await api.buyChest(type.id);
      setPlayer(r.state);
      const chest: PlayerChest = { id: r.chest_id, chest_type: type.id, source: "shop", created_at: new Date().toISOString() };
      usePets.setState((s) => ({ chests: [...(s.chests ?? []), chest] }));
      setOpening(chest);
    } catch (e) {
      toast.error("Purchase failed", (e as Error).message);
    } finally {
      setBuying(null);
    }
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-arcane-bright/80">Treasury</p>
        <h1 className="mt-1 text-3xl font-semibold">Chests</h1>
        <p className="mt-1 text-muted">Every chest is rolled on the server with the drop rates shown here.</p>
      </header>

      <Panel eyebrow="Inventory" title={`Your chests${chests ? ` (${chests.length})` : ""}`}>
        {!chests ? (
          <div className="grid place-items-center py-10 text-muted">
            <Spinner />
          </div>
        ) : grouped.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-8 text-center">
            <Package className="size-10 text-faint" />
            <p className="font-semibold">No chests waiting</p>
            <p className="max-w-sm text-sm text-muted">Earn them with daily blessings and level-ups – or buy one in the shop below.</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {grouped.map(([typeId, list], i) => {
              const type = catalog.chests.find((t) => t.id === typeId)!;
              return (
                <motion.div
                  key={typeId}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="relative flex flex-col items-center rounded-2xl border border-line bg-abyss/50 p-4 text-center"
                >
                  <span className="absolute right-3 top-3 rounded-full bg-arcane px-2.5 py-0.5 text-xs font-bold tabular-nums text-white">×{list.length}</span>
                  <button type="button" onClick={() => setOpening(list[0])} className="size-32 animate-float" aria-label={`Open ${type.name}`}>
                    <ChestArt type={typeId} className="size-full" />
                  </button>
                  <p className="font-semibold">{type.name}</p>
                  <p className="text-xs text-faint">{SOURCE_TEXT[list[0].source] ?? "Reward"}</p>
                  <div className="mt-3 flex w-full gap-2">
                    <Button size="sm" className="flex-1" onClick={() => setOpening(list[0])}>
                      Open
                    </Button>
                    <Button size="sm" variant="secondary" onClick={() => setOdds(type)} aria-label={`Drop rates for ${type.name}`}>
                      <Info className="size-4" />
                    </Button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </Panel>

      <Panel eyebrow="Shop" title="Buy chests">
        <div className="grid gap-4 md:grid-cols-3">
          {shop.map((type) => {
            const currency = type.price_coins != null ? "coins" : "gems";
            const price = (type.price_coins ?? type.price_gems)!;
            const affordable = (currency === "coins" ? wallet.coins : wallet.gems) >= price;
            return (
              <div key={type.id} className="flex flex-col rounded-2xl border border-line bg-abyss/50 p-5">
                <div className="flex items-center gap-4">
                  <ChestArt type={type.id} className="size-24 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-lg font-semibold">{type.name}</p>
                    <p className="text-sm text-muted">
                      {type.pets} creature{type.pets > 1 ? "s" : ""} + bonus loot
                    </p>
                  </div>
                </div>
                <OddsBar weights={type.weights} className="mt-4" />
                <button type="button" onClick={() => setOdds(type)} className="mt-2 self-start text-sm font-medium text-arcane-bright hover:text-ink">
                  View drop rates
                </button>
                <Button
                  className="mt-4"
                  variant={currency === "coins" ? "gold" : "primary"}
                  disabled={!affordable}
                  loading={buying === type.id}
                  onClick={() => buy(type)}
                  icon={<CurrencyIcon kind={currency} className="size-5" />}
                >
                  {price.toLocaleString("en")} · Buy & open
                </Button>
                {!affordable && <p className="mt-2 text-center text-xs text-faint">Not enough {currency} yet</p>}
              </div>
            );
          })}
        </div>
        <p className="mt-4 text-sm text-faint">
          Nexus Chests are never sold – they are earned through achievements and the arena.{" "}
          <button type="button" className="font-medium text-arcane-bright hover:text-ink" onClick={() => setOdds(catalog.chests.find((c) => c.id === "nexus") ?? null)}>
            See what's inside
          </button>
        </p>
      </Panel>

      <DropRatesModal chest={odds} onClose={() => setOdds(null)} />
      <ChestOpening chest={opening} onClose={() => setOpening(null)} next={nextOfSameType} onNext={(c) => setOpening(c)} />
    </div>
  );
}

function OddsBar({ weights, className }: { weights: ChestType["weights"]; className?: string }) {
  return (
    <div className={className}>
      <div className="flex h-2 overflow-hidden rounded-full bg-white/5">
        {RARITY_ORDER.filter((r) => weights[r] > 0).map((r) => (
          <div key={r} style={{ width: `${weights[r] / 100}%`, backgroundColor: RARITIES[r].color }} title={`${RARITIES[r].name} ${weights[r] / 100}%`} />
        ))}
      </div>
    </div>
  );
}

function DropRatesModal({ chest, onClose }: { chest: ChestType | null; onClose: () => void }) {
  const species = useCatalog((s) => s.catalog?.species) ?? NO_SPECIES;
  return (
    <Modal open={Boolean(chest)} onClose={onClose} title={chest ? `${chest.name} · drop rates` : ""}>
      {chest && (
        <div className="space-y-5">
          <p className="text-sm text-muted">{chest.description}</p>
          <div className="overflow-hidden rounded-xl border border-line">
            <table className="w-full text-sm">
              <thead className="bg-white/[0.03] text-left text-xs uppercase tracking-wider text-faint">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Rarity</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Chance per creature</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Creatures</th>
                </tr>
              </thead>
              <tbody>
                {RARITY_ORDER.map((r) => (
                  <tr key={r} className="border-t border-line">
                    <td className="px-4 py-2.5">
                      <RarityBadge rarity={r} />
                    </td>
                    <td className="px-4 py-2.5 text-right font-semibold tabular-nums">
                      {chest.weights[r] > 0 ? `${(chest.weights[r] / 100).toLocaleString("en", { maximumFractionDigits: 2 })}%` : "–"}
                    </td>
                    <td className="px-4 py-2.5 text-right tabular-nums text-muted">{species.filter((s) => s.rarity === r).length}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-faint">Contents</p>
            <ul className="space-y-1.5 text-sm text-muted">
              <li>
                {chest.pets} creature{chest.pets > 1 ? "s" : ""}, each rolled separately. Within a rarity, every creature is equally likely.
              </li>
              <li className="flex flex-wrap items-center gap-1.5">
                <Amount kind="coins" amount={chest.coins_min} /> – <Amount kind="coins" amount={chest.coins_max} />
              </li>
              {chest.gems_max > 0 && (
                <li className="flex flex-wrap items-center gap-1.5">
                  <Amount kind="gems" amount={chest.gems_min} /> – <Amount kind="gems" amount={chest.gems_max} />
                </li>
              )}
              {chest.essence_max > 0 && (
                <li className="flex flex-wrap items-center gap-1.5">
                  <Amount kind="essence" amount={chest.essence_min} /> – <Amount kind="essence" amount={chest.essence_max} />
                </li>
              )}
            </ul>
          </div>
        </div>
      )}
    </Modal>
  );
}
