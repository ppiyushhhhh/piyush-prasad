import { useState, useEffect } from "react";
import { createFileRoute, Link, Outlet, useRouterState, useNavigate } from "@tanstack/react-router";
import brandLogo from "@/assets/piyush-logo.png";
import {
  Activity,
  Award,
  BarChart3,
  BookOpen,
  Bot,
  FileText,
  FolderGit2,
  Network,
  Gauge,
  Github,
  Rocket,
  Settings,
  Database,
  HardDrive,
  LogOut,
  Shield,
  ShieldAlert,
  Loader2,
  Lock,
  Mail,
} from "lucide-react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { MobileDashboardNav } from "@/components/dashboard/MobileDashboardNav";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Operations Console — Piyush Prasad" },
      {
        name: "description",
        content: "Privileged operations console and infrastructure monitoring.",
      },
      { property: "og:type", content: "website" },
      { property: "og:title", content: "Operations Console — Piyush Prasad" },
      {
        property: "og:description",
        content: "Privileged operations console and infrastructure monitoring.",
      },
      { property: "og:url", content: "https://admin.piyushprasad.in" },
      { property: "og:image", content: "https://www.piyushprasad.in/og-image.png" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Operations Console — Piyush Prasad" },
      {
        name: "twitter:description",
        content: "Privileged operations console and infrastructure monitoring.",
      },
      { name: "twitter:image", content: "https://www.piyushprasad.in/og-image.png" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: DashboardLayout,
});

const NAV = [
  { to: "/dashboard", label: "Overview", icon: Gauge, exact: true },
  { to: "/dashboard/messages", label: "Messages", icon: Mail },
  { to: "/dashboard/health", label: "Website Health", icon: Activity },
  { to: "/dashboard/performance", label: "Performance", icon: BarChart3 },
  { to: "/dashboard/github", label: "GitHub", icon: Github },
  { to: "/dashboard/cicd", label: "CI/CD", icon: Rocket },
  { to: "/dashboard/ai-chat", label: "AI Chat", icon: Bot },
  { to: "/dashboard/reports", label: "Reports", icon: FileText },
  { to: "/dashboard/resume", label: "Résumé", icon: FileText },
  { to: "/dashboard/credly-badges", label: "Credly Badges", icon: Award },
  { to: "/dashboard/projects", label: "Projects", icon: FolderGit2 },
  { to: "/dashboard/blog", label: "Technical Blog", icon: BookOpen },
  { to: "/dashboard/architectures", label: "Architectures", icon: Network },
  { to: "/dashboard/database", label: "Database", icon: Database },
  { to: "/dashboard/manual-backups", label: "Manual Backups", icon: HardDrive },
  { to: "/dashboard/rate-limiting", label: "Rate Limiting", icon: ShieldAlert },
  { to: "/dashboard/settings", label: "Settings", icon: Settings },
] as const;

function DashboardLayout() {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const [session, setSession] = useState<Session | null | undefined>(undefined);

  // Subscribe to auth state
  useEffect(() => {
    let isMounted = true;

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (isMounted) setSession(session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (isMounted) setSession(session);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  async function handleSignOut() {
    await supabase.auth.signOut();
    navigate({ to: "/dashboard/login" });
  }

  // If on login page, render child directly without sidebar or guard
  if (pathname === "/dashboard/login") {
    return <Outlet />;
  }

  // Checking session loading state
  if (session === undefined) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center text-muted-foreground font-mono text-xs gap-3">
        <Loader2 className="h-6 w-6 animate-spin text-accent" />
        <span>Verifying admin authentication…</span>
      </div>
    );
  }

  // If not logged in, show access wall with redirect to login
  if (!session) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 text-text">
        <div className="max-w-md w-full rounded-sm border border-border bg-surface p-8 text-center shadow-sm overflow-hidden">
          <div className="h-0.5 w-full bg-accent -mt-8 -mx-8 mb-8" />
          <div className="flex h-14 w-fit items-center justify-center border border-border bg-surface px-4 shadow-xs mx-auto mb-4">
            <img
              src={brandLogo}
              alt="Piyush Prasad"
              className="h-8 w-auto object-contain"
              onError={(e) => {
                const target = e.currentTarget;
                target.style.display = "none";
                if (target.parentElement) {
                  target.parentElement.innerHTML =
                    '<span class="mono font-bold text-accent text-base">PP</span>';
                }
              }}
            />
          </div>
          <h2 className="text-base font-bold tracking-tight text-text">
            Piyush Prasad &bull; Operations Console
          </h2>
          <p className="mt-1 mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            Privileged Administrator Gateway
          </p>
          <p className="mt-3 text-xs text-muted-foreground leading-relaxed">
            Access to telemetry probes, production pipelines, and database infrastructure is
            restricted to verified administrators.
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            <Link
              to="/dashboard/login"
              className="inline-flex items-center justify-center gap-2 rounded-sm bg-accent py-2.5 text-xs font-semibold text-text-on-accent shadow-2xs hover:bg-accent-hover transition-colors"
            >
              <Shield className="h-4 w-4" />
              Sign In to Console
            </Link>
            <Link
              to="/"
              className="inline-flex items-center justify-center py-2 text-xs text-muted-foreground hover:text-text transition-colors"
            >
              Return to Public Portfolio
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Authenticated admin view
  return (
    <div className="min-h-screen bg-background text-text selection:bg-accent selection:text-text-on-accent">
      <div className="mx-auto flex max-w-[1440px]">
        {/* Sidebar */}
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-border bg-surface px-4 py-6 md:flex justify-between">
          <div>
            <Link
              to="/"
              className="mb-8 flex items-center gap-3 px-2 transition-opacity hover:opacity-90"
            >
              <div className="flex h-9 shrink-0 items-center justify-center border border-border bg-surface px-2.5 shadow-2xs">
                <img
                  src={brandLogo}
                  alt="Piyush Prasad"
                  className="h-5 w-auto object-contain"
                  onError={(e) => {
                    const target = e.currentTarget;
                    target.style.display = "none";
                    if (target.parentElement) {
                      target.parentElement.innerHTML =
                        '<span class="mono font-bold text-accent text-[12px]">PP</span>';
                    }
                  }}
                />
              </div>
              <div className="flex flex-col">
                <span className="text-[13px] font-bold tracking-tight text-text">PP · OPS</span>
                <span className="mono text-[9px] text-muted-foreground tracking-widest">
                  MONITORING CONSOLE
                </span>
              </div>
            </Link>
            <nav className="space-y-1">
              {NAV.map(({ to, label, icon: Icon }) => (
                <Link
                  key={to}
                  to={to}
                  activeOptions={{ exact: to === "/dashboard" }}
                  activeProps={{ className: "bg-accent text-text-on-accent font-semibold shadow-2xs" }}
                  className="flex items-center gap-3 rounded-sm px-3 py-2 text-xs font-medium text-text-muted transition-colors hover:bg-surface-muted hover:text-accent"
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {label}
                </Link>
              ))}
            </nav>
          </div>

          {/* User profile & Sign Out in sidebar footer */}
          <div className="border-t border-border pt-4 mt-6">
            <div className="rounded-sm border border-border bg-surface-muted p-2.5 mb-2">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-success">
                <Shield className="h-3 w-3" />
                <span>Admin Session</span>
              </div>
              <p
                className="truncate text-[11px] text-muted-foreground font-mono mt-0.5"
                title={session.user.email}
              >
                {session.user.email}
              </p>
            </div>
            <button
              onClick={handleSignOut}
              className="w-full flex items-center justify-center gap-2 rounded-sm border border-transparent px-3 py-1.5 text-xs text-muted-foreground hover:text-rose-600 hover:bg-rose-50 hover:border-rose-200 transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="min-w-0 flex-1 flex flex-col min-h-screen overflow-x-hidden">
          {/* Mobile Top Navigation with Fast Jump Menu */}
          <MobileDashboardNav
            currentPath={pathname}
            userEmail={session.user.email}
            onSignOut={handleSignOut}
          />

          <main className="flex-1 px-3.5 py-6 sm:px-6 md:px-10 md:py-10 max-w-full overflow-x-hidden">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
