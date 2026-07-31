import React from "react";
import ReactDOM from "react-dom/client";
import { createBrowserRouter, Navigate, RouterProvider } from "react-router-dom";
import { App } from "./App";
import { AuthCallback } from "./components/auth/AuthCallback";
import { AuthPage } from "./components/auth/AuthPage";
import { RequireAuth } from "./components/auth/RequireAuth";
import { SetupNotice } from "./components/auth/SetupNotice";
import { ProfilePage } from "./components/workspace/ProfilePage";
import { WorkspacePage } from "./components/workspace/WorkspacePage";
import { WorkspacesPage } from "./components/workspace/WorkspacesPage";
import { isSupabaseConfigured } from "./lib/supabase";
import { initAuth } from "./store/useAuthStore";
import "./styles/globals.scss";

function boot() {
  // ponytail: TEMP DISABLED — setup gate bypassed on request. Restore before ship:
  // if (!isSupabaseConfigured) return <SetupNotice />;
  void isSupabaseConfigured;
  void SetupNotice;

  initAuth();
  const router = createBrowserRouter([
    // ponytail: TEMP — root bypasses Supabase entirely, local-only temp workspace.
    // Restore before ship: Navigate to="/workspaces"
    { path: "/", element: <App /> },
    { path: "/login", element: <AuthPage mode="login" /> },
    { path: "/signup", element: <AuthPage mode="signup" /> },
    { path: "/auth/callback", element: <AuthCallback /> },
    { path: "/workspaces", element: <RequireAuth><WorkspacesPage /></RequireAuth> },
    { path: "/profile", element: <RequireAuth><ProfilePage /></RequireAuth> },
    // Not wrapped in RequireAuth — a public workspace is readable signed out.
    { path: "/w/:id", element: <WorkspacePage /> },
    { path: "*", element: <Navigate to="/" replace /> },
  ]);
  return <RouterProvider router={router} />;
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>{boot()}</React.StrictMode>
);
