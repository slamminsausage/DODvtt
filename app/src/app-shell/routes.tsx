import { createBrowserRouter, Navigate } from "react-router-dom";
import { AppLayout } from "./AppLayout";
import { AuthGate } from "./AuthGate";
import { HomePage } from "@/features/onboarding/HomePage";
import { CodexPage } from "@/features/codex/CodexPage";
import { StyleguidePage } from "@/features/styleguide/StyleguidePage";
import { RosterPage } from "@/features/characters/RosterPage";
import { BuilderPage } from "@/features/characters/BuilderPage";
import { SheetPage } from "@/features/characters/SheetPage";
import { ComingSoon } from "@/features/placeholder/ComingSoon";

export const router = createBrowserRouter([
  {
    element: (
      <AuthGate>
        <AppLayout />
      </AuthGate>
    ),
    children: [
      { index: true, element: <HomePage /> },
      { path: "codex", element: <CodexPage /> },
      { path: "codex/:chapterId", element: <CodexPage /> },
      { path: "styleguide", element: <StyleguidePage /> },
      { path: "characters", element: <RosterPage /> },
      { path: "characters/new", element: <BuilderPage /> },
      { path: "characters/:id", element: <SheetPage /> },
      { path: "characters/:id/edit", element: <BuilderPage /> },
      {
        path: "map",
        element: (
          <ComingSoon
            phase="Phase 3"
            title="The Dry — GM Console"
            blurb="The region map with 39 locations across 7 regions, Heat halos, derived regional Heat, and Pressure Tracks — plus a combat/encounter tracker. Heat and region derivation already live in game/heat and game/region."
          />
        ),
      },
      {
        path: "resolution",
        element: (
          <ComingSoon
            phase="Phase 4"
            title="Golden Loop Engine"
            blurb="Declare Intent → Build Pools → Roll &amp; Count → Resolve Outcome → Move Systems → World Responds, with a shared roll log that can push Heat onto the map. Dice and outcome bands already live in game/dice."
          />
        ),
      },
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
]);
