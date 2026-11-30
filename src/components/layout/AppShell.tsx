import { AnimatePresence, motion } from "motion/react";
import { LogOut } from "lucide-react";
import { NavLink, Outlet, useLocation } from "react-router";
import { cn } from "@/components/ui/cn";
import { CurrencyPill } from "@/components/ui/Currency";
import { Logo, Sigil } from "@/components/ui/Logo";
import { PlayerAvatar } from "@/components/ui/PlayerAvatar";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useSession } from "@/state/session";
import { navItems } from "./nav";

export function AppShell() {
  const location = useLocation();
  return (
    <div className="min-h-dvh lg:pl-64">
      <Sidebar />
      <TopBar />
      <main className="mx-auto w-full max-w-6xl px-4 pb-32 pt-4 sm:px-6 lg:px-10 lg:pb-14 lg:pt-6">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
      <BottomNav />
    </div>
  );
}

function Sidebar() {
  const player = useSession((s) => s.player);
  const signOut = useSession((s) => s.signOut);
  const p = player?.profile;
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-line bg-abyss/60 backdrop-blur-xl lg:flex">
      <div className="px-6 pb-6 pt-7">
        <Logo />
      </div>
      <nav className="flex-1 space-y-1 px-3" aria-label="Main">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/"}
            className={({ isActive }) =>
              cn(
                "group relative flex h-12 items-center gap-3 rounded-xl px-4 font-medium transition-colors",
                isActive ? "bg-arcane/15 text-ink" : "text-muted hover:bg-white/5 hover:text-ink",
              )
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.span
                    layoutId="sidebar-active"
                    className="absolute inset-y-2 left-0 w-1 rounded-full bg-[linear-gradient(180deg,#a78bfa,#22d3ee)]"
                  />
                )}
                <item.icon className={cn("size-5", isActive ? "text-arcane-bright" : "text-faint group-hover:text-muted")} />
                {item.label}
              </>
            )}
          </NavLink>
        ))}
      </nav>
      {p && (
        <div className="m-3 rounded-2xl border border-line bg-panel/70 p-4">
          <div className="flex items-center gap-3">
            <PlayerAvatar name={p.username} species={p.avatar_species} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{p.username}</p>
              <p className="text-xs text-faint">Level {p.level}</p>
            </div>
            <button
              onClick={() => void signOut()}
              className="grid size-9 place-items-center rounded-lg text-faint transition-colors hover:bg-white/5 hover:text-ink"
              aria-label="Sign out"
              title="Sign out"
            >
              <LogOut className="size-4" />
            </button>
          </div>
          <ProgressBar className="mt-3" value={p.xp} max={p.xp_to_next} label="Player XP" />
          <p className="mt-1.5 text-right text-[11px] tabular-nums text-faint">
            {p.xp.toLocaleString("en")} / {p.xp_to_next.toLocaleString("en")} XP
          </p>
        </div>
      )}
    </aside>
  );
}

function TopBar() {
  const player = useSession((s) => s.player);
  if (!player) return null;
  const { profile: p, wallet } = player;
  return (
    <header className="sticky top-0 z-20 border-b border-line/60 bg-void/70 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-3 px-4 sm:px-6 lg:px-10">
        <NavLink to="/" className="lg:hidden" aria-label="NEXUS home">
          <Sigil className="size-8" />
        </NavLink>
        <div className="hidden min-w-0 flex-1 items-center gap-3 lg:flex">
          <span className="text-sm text-faint">Welcome back,</span>
          <span className="truncate font-semibold">{p.username}</span>
        </div>
        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <CurrencyPill kind="coins" amount={wallet.coins} />
          <CurrencyPill kind="gems" amount={wallet.gems} />
          <CurrencyPill kind="essence" amount={wallet.essence} className="hidden sm:inline-flex" />
          <NavLink to="/profile" className="ml-1 lg:hidden" aria-label="Your profile">
            <PlayerAvatar name={p.username} level={p.level} species={p.avatar_species} size="sm" />
          </NavLink>
        </div>
      </div>
    </header>
  );
}

function BottomNav() {
  const items = navItems.filter((i) => i.mobile);
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-abyss/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden"
      aria-label="Main"
    >
      <div className="mx-auto flex max-w-lg items-stretch justify-around px-2">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/"}
            className={({ isActive }) =>
              cn(
                "relative flex min-h-16 flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors",
                isActive ? "text-ink" : "text-faint",
              )
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.span
                    layoutId="bottom-active"
                    className="absolute top-0 h-0.5 w-10 rounded-full bg-[linear-gradient(90deg,#a78bfa,#22d3ee)]"
                  />
                )}
                <item.icon className={cn("size-[22px]", isActive && "text-arcane-bright")} />
                {item.label}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
