import { CalendarDays, KeyRound, LogOut, Pencil, Shield, Swords, Trophy } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { Panel } from "@/components/ui/Panel";
import { PlayerAvatar } from "@/components/ui/PlayerAvatar";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { supabase } from "@/lib/supabase";
import { useSession } from "@/state/session";
import { toast } from "@/state/toast";

export function ProfilePage() {
  const player = useSession((s) => s.player);
  const session = useSession((s) => s.session);
  const signOut = useSession((s) => s.signOut);
  const [renaming, setRenaming] = useState(false);
  const [changingPw, setChangingPw] = useState(false);
  if (!player) return null;
  const p = player.profile;
  const games = p.pvp_wins + p.pvp_losses;
  const winRate = games ? Math.round((p.pvp_wins / games) * 100) : 0;

  const stats = [
    { icon: Trophy, label: "Arena rating", value: p.rating, sub: `Peak ${p.peak_rating}` },
    { icon: Swords, label: "PvP record", value: `${p.pvp_wins}–${p.pvp_losses}`, sub: games ? `${winRate}% win rate` : "No battles yet" },
    { icon: CalendarDays, label: "Tamer since", value: formatDate(p.created_at), sub: `Login streak ${player.daily.streak_alive ? player.daily.streak : 0}` },
  ];

  return (
    <div className="space-y-5 sm:space-y-6">
      <Panel className="overflow-hidden">
        <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
          <PlayerAvatar name={p.username} level={p.level} species={p.avatar_species} size="lg" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-center gap-2 sm:justify-start">
              <h1 className="truncate text-3xl font-semibold">{p.username}</h1>
              <button
                onClick={() => setRenaming(true)}
                className="grid size-9 place-items-center rounded-lg text-faint transition-colors hover:bg-white/5 hover:text-ink"
                aria-label="Change name"
                title="Change name"
              >
                <Pencil className="size-4" />
              </button>
            </div>
            <p className="mt-1 text-sm text-muted">Level {p.level} Tamer</p>
            <div className="mx-auto mt-4 max-w-sm sm:mx-0">
              <ProgressBar value={p.xp} max={p.xp_to_next} label="Player XP" />
              <p className="mt-1.5 text-xs tabular-nums text-faint">
                {p.xp.toLocaleString("en")} / {p.xp_to_next.toLocaleString("en")} XP to level {p.level + 1}
              </p>
            </div>
          </div>
        </div>
      </Panel>

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <Panel key={s.label} className="!p-5">
            <s.icon className="size-5 text-cyan" />
            <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-faint">{s.label}</p>
            <p className="mt-0.5 text-2xl font-semibold tabular-nums">{s.value}</p>
            <p className="mt-0.5 text-sm text-muted">{s.sub}</p>
          </Panel>
        ))}
      </div>

      <Panel eyebrow="Account" title="Security & session">
        <div className="space-y-3">
          <div className="flex flex-col justify-between gap-3 rounded-xl border border-line bg-abyss/50 p-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <Shield className="size-5 text-faint" />
              <div>
                <p className="text-sm font-medium">Signed in as</p>
                <p className="text-sm text-muted">{session?.user.email}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" icon={<KeyRound className="size-4" />} onClick={() => setChangingPw(true)}>
                Change password
              </Button>
              <Button variant="ghost" size="sm" icon={<LogOut className="size-4" />} onClick={() => void signOut()}>
                Sign out
              </Button>
            </div>
          </div>
          <p className="text-xs text-faint">Your email is private. Other players only see your tamer name and game stats.</p>
        </div>
      </Panel>

      <RenameModal open={renaming} onClose={() => setRenaming(false)} current={p.username} />
      <PasswordModal open={changingPw} onClose={() => setChangingPw(false)} />
    </div>
  );
}

function RenameModal({ open, onClose, current }: { open: boolean; onClose: () => void; current: string }) {
  const setPlayer = useSession((s) => s.setPlayer);
  const [name, setName] = useState(current);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      setPlayer(await api.updateUsername(name.trim()));
      toast.success("Name changed", `You are now known as ${name.trim()}.`);
      onClose();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Change tamer name">
      <form onSubmit={submit} className="space-y-5">
        <Field
          label="New name"
          value={name}
          maxLength={16}
          onChange={(e) => setName(e.target.value.replace(/\s/g, ""))}
          error={error}
          hint="3–16 characters. You can change it once every 24 hours."
          autoFocus
        />
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={busy} disabled={name.trim() === current || name.trim().length < 3}>
            Save name
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function PasswordModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error } = await supabase.auth.updateUser({ password: pw });
    setBusy(false);
    if (error) {
      setError(error.message);
      return;
    }
    toast.success("Password updated");
    setPw("");
    onClose();
  }

  return (
    <Modal open={open} onClose={onClose} title="Change password">
      <form onSubmit={submit} className="space-y-5">
        <Field
          label="New password"
          type="password"
          autoComplete="new-password"
          value={pw}
          onChange={(e) => setPw(e.target.value)}
          error={error ?? (pw && pw.length < 8 ? "At least 8 characters." : null)}
          autoFocus
        />
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={busy} disabled={pw.length < 8}>
            Update password
          </Button>
        </div>
      </form>
    </Modal>
  );
}
