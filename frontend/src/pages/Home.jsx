import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  FolderKanban,
  LayoutDashboard,
  ListTodo,
  Shield,
  Users,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const features = [
  {
    icon: FolderKanban,
    title: "Project Planning",
    description: "Create projects, set scope, and organize team work in one place.",
  },
  {
    icon: ListTodo,
    title: "Task Assignment",
    description: "Assign tasks to members, add due dates, and track progress instantly.",
  },
  {
    icon: LayoutDashboard,
    title: "Live Dashboard",
    description: "Monitor pending, completed, and overdue tasks at a glance.",
  },
  {
    icon: Shield,
    title: "Role Control",
    description: "Use admin and member roles with secure route-level protection.",
  },
];

/** Delay between each sequential reveal (ms) */
const STEP_MS = 90;

/** Order: header brand → nav → badge → headline → paragraph → CTAs → feature cards */
const STEP = {
  headerBrand: 0,
  headerNav: 1,
  badge: 2,
  headline: 3,
  paragraph: 4,
  ctas: 5,
  feature0: 6,
};

function HomeReveal({ step, children, className = "" }) {
  return (
    <div
      className={`animate-home-reveal ${className}`}
      style={{ animationDelay: `${step * STEP_MS}ms` }}
    >
      {children}
    </div>
  );
}

export default function Home() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_right,#4338ca_0%,rgba(2,6,23,0.9)_35%,#020617_70%)]" />

      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6 lg:px-8">
        <HomeReveal step={STEP.headerBrand} className="flex items-center gap-2">
          <div className="rounded-lg bg-indigo-500/20 p-2 ring-1 ring-indigo-400/30">
            <CheckCircle2 className="h-5 w-5 text-indigo-300" />
          </div>
          <span className="text-lg font-semibold tracking-wide">TaskFlow</span>
        </HomeReveal>

        <HomeReveal step={STEP.headerNav} className="flex items-center gap-3">
          {isAuthenticated ? (
            <Link
              to="/dashboard"
              className="rounded-lg bg-indigo-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-400"
            >
              Open Dashboard
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-200 transition hover:border-slate-500 hover:bg-slate-900"
              >
                Login
              </Link>
              <Link
                to="/signup"
                className="rounded-lg bg-indigo-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-400"
              >
                Get Started
              </Link>
            </>
          )}
        </HomeReveal>
      </header>

      <main className="mx-auto grid w-full max-w-6xl gap-10 px-6 pb-20 pt-8 lg:grid-cols-2 lg:gap-14 lg:px-8 lg:pt-16">
        <section>
          <HomeReveal
            step={STEP.badge}
            className="mb-5 inline-flex items-center gap-2 rounded-full bg-indigo-500/15 px-3 py-1 text-xs font-medium text-indigo-200 ring-1 ring-indigo-400/25"
          >
            <Users className="h-3.5 w-3.5" />
            Team Task Manager
          </HomeReveal>

          <HomeReveal step={STEP.headline}>
            <h1 className="text-4xl font-bold leading-tight tracking-tight text-white md:text-5xl">
              Manage your team work with a clean, modern workflow.
            </h1>
          </HomeReveal>

          <HomeReveal step={STEP.paragraph}>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300">
              TaskFlow helps teams create projects, assign tasks, and track status with
              a clear dashboard designed for both admins and members.
            </p>
          </HomeReveal>

          <HomeReveal step={STEP.ctas}>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to={isAuthenticated ? "/dashboard" : "/signup"}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400"
              >
                {isAuthenticated ? "Go to Dashboard" : "Create Account"}
                <ArrowRight className="h-4 w-4" />
              </Link>
              {!isAuthenticated && (
                <Link
                  to="/login"
                  className="rounded-xl border border-slate-700 px-5 py-3 text-sm font-medium text-slate-200 transition hover:border-slate-500 hover:bg-slate-900"
                >
                  Sign In
                </Link>
              )}
            </div>
          </HomeReveal>
        </section>

        <section className="grid gap-4 sm:grid-cols-2">
          {features.map((feature, i) => {
            const Icon = feature.icon;
            return (
              <HomeReveal key={feature.title} step={STEP.feature0 + i}>
                <article className="h-full rounded-2xl border border-slate-800 bg-slate-900/60 p-5 shadow-[0_8px_30px_rgba(0,0,0,0.25)] backdrop-blur-sm">
                  <div className="mb-3 inline-flex rounded-lg bg-indigo-500/15 p-2 text-indigo-300 ring-1 ring-indigo-400/25">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="text-base font-semibold text-white">{feature.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    {feature.description}
                  </p>
                </article>
              </HomeReveal>
            );
          })}
        </section>
      </main>
    </div>
  );
}
