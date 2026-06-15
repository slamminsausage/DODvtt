import { lazy } from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";
import { AppLayout } from "./AppLayout";
import { AuthGate } from "./AuthGate";

// Feature pages are code-split: each becomes its own chunk, loaded on demand.
// The Suspense boundary lives in AppLayout around the <Outlet />.
const HomePage = lazy(() => import("@/features/onboarding/HomePage").then((m) => ({ default: m.HomePage })));
const CodexPage = lazy(() => import("@/features/codex/CodexPage").then((m) => ({ default: m.CodexPage })));
const StyleguidePage = lazy(() => import("@/features/styleguide/StyleguidePage").then((m) => ({ default: m.StyleguidePage })));
const RosterPage = lazy(() => import("@/features/characters/RosterPage").then((m) => ({ default: m.RosterPage })));
const BuilderPage = lazy(() => import("@/features/characters/BuilderPage").then((m) => ({ default: m.BuilderPage })));
const SheetPage = lazy(() => import("@/features/characters/SheetPage").then((m) => ({ default: m.SheetPage })));
const GmMapPage = lazy(() => import("@/features/gm-map/GmMapPage").then((m) => ({ default: m.GmMapPage })));
const ResolutionPage = lazy(() => import("@/features/resolution/ResolutionPage").then((m) => ({ default: m.ResolutionPage })));
const CampaignsPage = lazy(() => import("@/features/campaigns/CampaignsPage").then((m) => ({ default: m.CampaignsPage })));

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
      { path: "campaigns", element: <CampaignsPage /> },
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
]);
