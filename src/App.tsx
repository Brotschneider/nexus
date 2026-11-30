import { MotionConfig } from "motion/react";
import { useEffect } from "react";
import { createBrowserRouter, Outlet, RouterProvider } from "react-router";
import { AppShell } from "@/components/layout/AppShell";
import { LevelUpOverlay } from "@/components/LevelUpOverlay";
import { Toaster } from "@/components/ui/Toaster";
import { AuthPage } from "@/features/auth/AuthPage";
import { ChestsPage } from "@/features/chests/ChestsPage";
import { CollectionPage } from "@/features/collection/CollectionPage";
import { HomePage } from "@/features/home/HomePage";
import { ProfilePage } from "@/features/profile/ProfilePage";
import { ConfigMissingScreen, LoadErrorScreen, NotFoundPage, SplashScreen } from "@/features/system/Screens";
import { backendConfigured } from "@/lib/supabase";
import { useSession } from "@/state/session";

/** Decides between splash, sign-in and the game for every route. */
function Gate() {
  const status = useSession((s) => s.status);
  const player = useSession((s) => s.player);
  const loadError = useSession((s) => s.loadError);
  const refresh = useSession((s) => s.refresh);
  const signOut = useSession((s) => s.signOut);

  if (!backendConfigured) return <ConfigMissingScreen />;
  if (status === "loading") return <SplashScreen />;
  if (status === "signed-out") return <AuthPage />;
  if (!player) {
    return loadError ? (
      <LoadErrorScreen message={loadError} onRetry={() => void refresh()} onSignOut={() => void signOut()} />
    ) : (
      <SplashScreen label="Summoning your profile…" />
    );
  }
  return <Outlet />;
}

const router = createBrowserRouter(
  [
    {
      element: <Gate />,
      children: [
        {
          element: <AppShell />,
          children: [
            { index: true, element: <HomePage /> },
            { path: "collection", element: <CollectionPage /> },
            { path: "chests", element: <ChestsPage /> },
            { path: "profile", element: <ProfilePage /> },
            { path: "*", element: <NotFoundPage /> },
          ],
        },
      ],
    },
  ],
  { basename: import.meta.env.BASE_URL.replace(/\/$/, "") || "/" },
);

export function App() {
  const init = useSession((s) => s.init);
  useEffect(() => init(), [init]);
  return (
    <MotionConfig reducedMotion="user">
      <div className="nexus-sky" />
      <RouterProvider router={router} />
      <Toaster />
      <LevelUpOverlay />
    </MotionConfig>
  );
}
