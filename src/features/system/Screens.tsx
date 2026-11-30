import { RefreshCw, Settings2 } from "lucide-react";
import { Link } from "react-router";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { RuneCircle } from "@/components/ui/RuneCircle";

export function SplashScreen({ label = "Opening the rift…" }: { label?: string }) {
  return (
    <div className="grid min-h-dvh place-items-center" role="status" aria-live="polite">
      <div className="relative flex flex-col items-center">
        <RuneCircle className="absolute -top-24 w-80 opacity-80" />
        <div className="relative mt-16 animate-float">
          <Logo size="lg" />
        </div>
        <p className="relative mt-8 text-sm tracking-wide text-muted">{label}</p>
      </div>
    </div>
  );
}

export function ConfigMissingScreen() {
  return (
    <div className="grid min-h-dvh place-items-center p-6">
      <div className="glass max-w-lg rounded-3xl p-8 text-center">
        <Settings2 className="mx-auto size-10 text-arcane-bright" />
        <h1 className="mt-4 text-2xl font-semibold">Backend not configured</h1>
        <p className="mt-3 text-muted">
          This build has no Supabase connection. Copy <code className="text-cyan">.env.example</code> to{" "}
          <code className="text-cyan">.env.local</code>, fill in your project URL and publishable key, then restart the dev
          server. See PROJECT.md for the full setup.
        </p>
      </div>
    </div>
  );
}

export function LoadErrorScreen({ message, onRetry, onSignOut }: { message: string; onRetry: () => void; onSignOut: () => void }) {
  return (
    <div className="grid min-h-dvh place-items-center p-6">
      <div className="glass max-w-md rounded-3xl p-8 text-center">
        <h1 className="text-2xl font-semibold">The rift is unstable</h1>
        <p className="mt-3 text-muted">{message}</p>
        <div className="mt-6 flex justify-center gap-2">
          <Button onClick={onRetry} icon={<RefreshCw className="size-4" />}>
            Try again
          </Button>
          <Button variant="ghost" onClick={onSignOut}>
            Sign out
          </Button>
        </div>
      </div>
    </div>
  );
}

export function NotFoundPage() {
  return (
    <div className="grid place-items-center py-24 text-center">
      <p className="font-display text-6xl font-bold text-gradient">404</p>
      <p className="mt-4 text-lg font-semibold">This path leads into the void.</p>
      <Link to="/" className="mt-6">
        <Button variant="secondary">Back to the Nexus</Button>
      </Link>
    </div>
  );
}
