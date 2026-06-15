import { createBrowserRouter, Navigate } from "react-router-dom";
import { AppLayout } from "./AppLayout";
import { AuthGate } from "./AuthGate";
import { HomePage } from "@/features/onboarding/HomePage";
import { CodexPage } from "@/features/codex/CodexPage";
import { StyleguidePage } from "@/features/styleguide/StyleguidePage";
import { RosterPage } from "@/features/characters/RosterPage";
import { BuilderPage } from "@/features/characters/BuilderPage";
import { SheetPage } from "@/features/characters/SheetPage";
import { GmMapPage } from "@/features/gm-map/GmMapPage";
import { ResolutionPage } from "@/features/resolution/ResolutionPage";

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
      { path: "map", element: <GmMapPage /> },
      { path: "resolution", element: <ResolutionPage /> },
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
]);
