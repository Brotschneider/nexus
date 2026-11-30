import { AnimatePresence, motion } from "motion/react";
import { AtSign, Eye, EyeOff, KeyRound, Sparkles, Swords, Trophy, UserRound } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/components/ui/cn";
import { Field } from "@/components/ui/Field";
import { Logo } from "@/components/ui/Logo";
import { RuneCircle } from "@/components/ui/RuneCircle";
import { api } from "@/lib/api";
import { supabase } from "@/lib/supabase";

type Mode = "signin" | "signup";

const USERNAME_RE = /^[A-Za-z0-9_]{3,16}$/;

function authMessage(message: string) {
  if (/invalid login credentials/i.test(message)) return "Wrong email or password.";
  if (/already registered|already exists/i.test(message)) return "An account with this email already exists. Try signing in.";
  if (/rate limit|too many/i.test(message)) return "Too many attempts. Please wait a minute and try again.";
  if (/password/i.test(message) && /at least|short|weak/i.test(message)) return "Please choose a stronger password (at least 8 characters).";
  if (/email/i.test(message) && /invalid/i.test(message)) return "That email address doesn't look right.";
  if (/fetch|network/i.test(message)) return "Connection problem. Check your internet and try again.";
  return message;
}

export function AuthPage() {
  const [mode, setMode] = useState<Mode>("signin");
  return (
    <div className="relative grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
      <Hero />
      <div className="flex items-start justify-center px-4 pb-12 pt-2 sm:px-6 lg:items-center lg:py-12">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
          className="glass w-full max-w-md rounded-3xl p-6 sm:p-8"
        >
          <div className="mb-7 grid grid-cols-2 rounded-xl border border-line bg-abyss/70 p-1" role="tablist">
            {(["signin", "signup"] as const).map((m) => (
              <button
                key={m}
                role="tab"
                aria-selected={mode === m}
                onClick={() => setMode(m)}
                className={cn(
                  "relative h-10 rounded-lg text-sm font-semibold transition-colors",
                  mode === m ? "text-ink" : "text-faint hover:text-muted",
                )}
              >
                {mode === m && (
                  <motion.span
                    layoutId="auth-tab"
                    className="absolute inset-0 rounded-lg bg-[linear-gradient(110deg,rgb(124_58_237/0.55),rgb(37_99_235/0.45))] shadow-[inset_0_1px_0_rgb(255_255_255/0.15)]"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
                <span className="relative">{m === "signin" ? "Sign in" : "Create account"}</span>
              </button>
            ))}
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={mode}
              initial={{ opacity: 0, x: mode === "signin" ? -12 : 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {mode === "signin" ? <SignInForm onSwitch={() => setMode("signup")} /> : <SignUpForm onSwitch={() => setMode("signin")} />}
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}

function Hero() {
  const features = [
    { icon: Sparkles, title: "Collect", text: "Hatch mystical creatures from six elemental realms." },
    { icon: Swords, title: "Battle", text: "Outsmart real players in turn-based arena fights." },
    { icon: Trophy, title: "Ascend", text: "Climb the global ranks and evolve your legends." },
  ];
  return (
    <div className="relative flex flex-col items-center justify-center overflow-hidden px-6 pb-6 pt-10 text-center lg:items-start lg:px-16 lg:text-left">
      <RuneCircle className="absolute -right-24 top-1/2 hidden w-[38rem] -translate-y-1/2 opacity-70 lg:block" />
      <RuneCircle className="absolute left-1/2 top-2 w-80 -translate-x-1/2 opacity-60 lg:hidden" />
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="relative"
      >
        <Logo size="lg" className="justify-center lg:justify-start" />
        <h1 className="mt-6 max-w-xl text-2xl font-semibold leading-tight text-ink sm:text-4xl lg:text-5xl">
          Bind the creatures of the rift.
          <span className="block text-gradient">Rule the arena.</span>
        </h1>
        <p className="mx-auto mt-4 max-w-md text-muted lg:mx-0 lg:text-lg">
          A multiplayer pet RPG for quick sessions with friends – your progress follows you to every device.
        </p>
      </motion.div>
      <ul className="relative mt-10 hidden max-w-xl gap-4 lg:grid lg:grid-cols-3">
        {features.map((f, i) => (
          <motion.li
            key={f.title}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.25 + i * 0.08 }}
            className="rounded-2xl border border-line bg-panel/50 p-4 backdrop-blur"
          >
            <f.icon className="size-5 text-cyan" />
            <p className="mt-3 font-semibold">{f.title}</p>
            <p className="mt-1 text-sm leading-relaxed text-muted">{f.text}</p>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}

function PasswordToggle({ shown, onToggle }: { shown: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="-mr-1 grid size-9 place-items-center rounded-lg text-faint hover:text-ink"
      aria-label={shown ? "Hide password" : "Show password"}
    >
      {shown ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
    </button>
  );
}

function SignInForm({ onSwitch }: { onSwitch: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) setError(authMessage(error.message));
  }

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      <div>
        <h2 className="text-2xl font-semibold">Welcome back, tamer</h2>
        <p className="mt-1 text-sm text-muted">Your creatures are waiting.</p>
      </div>
      <Field
        label="Email"
        type="email"
        autoComplete="email"
        icon={<AtSign />}
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />
      <Field
        label="Password"
        type={show ? "text" : "password"}
        autoComplete="current-password"
        icon={<KeyRound />}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        trailing={<PasswordToggle shown={show} onToggle={() => setShow(!show)} />}
        required
      />
      {error && (
        <p className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger" role="alert">
          {error}
        </p>
      )}
      <Button type="submit" size="lg" className="w-full" loading={busy} disabled={!email || !password}>
        Enter the Nexus
      </Button>
      <p className="text-center text-sm text-faint">
        New here?{" "}
        <button type="button" onClick={onSwitch} className="font-semibold text-arcane-bright hover:text-ink">
          Create an account
        </button>
      </p>
    </form>
  );
}

function SignUpForm({ onSwitch }: { onSwitch: () => void }) {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [availability, setAvailability] = useState<"idle" | "checking" | "free" | "taken">("idle");
  const latest = useRef("");

  const nameFormatOk = USERNAME_RE.test(username);
  useEffect(() => {
    latest.current = username;
    if (!nameFormatOk) {
      setAvailability("idle");
      return;
    }
    setAvailability("checking");
    const t = setTimeout(async () => {
      try {
        const free = await api.usernameAvailable(username);
        if (latest.current === username) setAvailability(free ? "free" : "taken");
      } catch {
        if (latest.current === username) setAvailability("idle");
      }
    }, 350);
    return () => clearTimeout(t);
  }, [username, nameFormatOk]);

  const nameError =
    username && !nameFormatOk
      ? "3–16 characters: letters, numbers or _"
      : availability === "taken"
        ? "That name is already taken."
        : null;
  const nameHint =
    availability === "checking" ? "Checking…" : availability === "free" ? "Great name – it's yours if you hurry." : "This is how other players see you.";
  const pwError = password && password.length < 8 ? "At least 8 characters." : null;
  const canSubmit = nameFormatOk && availability !== "taken" && email.includes("@") && password.length >= 8;

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    setBusy(true);
    setError(null);
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { username } },
    });
    setBusy(false);
    if (error) {
      setError(authMessage(error.message));
      return;
    }
    if (!data.session) {
      setNotice("Almost there! Confirm the link we emailed you, then sign in.");
    }
  }

  if (notice) {
    return (
      <div className="space-y-5 text-center">
        <p className="text-lg font-semibold">Check your inbox</p>
        <p className="text-muted">{notice}</p>
        <Button variant="secondary" onClick={onSwitch} className="w-full">
          Back to sign in
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      <div>
        <h2 className="text-2xl font-semibold">Begin your legend</h2>
        <p className="mt-1 text-sm text-muted">Free forever. Takes ten seconds.</p>
      </div>
      <Field
        label="Tamer name"
        autoComplete="username"
        icon={<UserRound />}
        value={username}
        maxLength={16}
        onChange={(e) => setUsername(e.target.value.replace(/\s/g, ""))}
        error={nameError}
        hint={nameHint}
        required
      />
      <Field
        label="Email"
        type="email"
        autoComplete="email"
        icon={<AtSign />}
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        hint="Only used to sign in. Never shown to other players."
        required
      />
      <Field
        label="Password"
        type={show ? "text" : "password"}
        autoComplete="new-password"
        icon={<KeyRound />}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        error={pwError}
        trailing={<PasswordToggle shown={show} onToggle={() => setShow(!show)} />}
        required
      />
      {error && (
        <p className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger" role="alert">
          {error}
        </p>
      )}
      <Button type="submit" size="lg" className="w-full" loading={busy} disabled={!canSubmit}>
        Create my account
      </Button>
      <p className="text-center text-sm text-faint">
        Already a tamer?{" "}
        <button type="button" onClick={onSwitch} className="font-semibold text-arcane-bright hover:text-ink">
          Sign in
        </button>
      </p>
    </form>
  );
}
