import { useState } from "react";
import { Outlet, NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import { useAuth } from "../context/AuthContext";
import { getNavLinks } from "../config/navLinks";
import { X } from "lucide-react";
import { DURATION, easeSmooth, outletVariants, springDrawer } from "../motion/config";

export default function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAdmin } = useAuth();
  const mobileLinks = getNavLinks(isAdmin);
  const location = useLocation();
  const shell = isAdmin ? "admin" : "member";
  const reduceMotion = useReducedMotion();

  return (
    <div data-app-shell={shell} className={`app-shell app-shell--${shell} min-h-screen`}>
      <div className="flex min-h-screen">
        <Sidebar />

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              key="mobile-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: DURATION.micro, ease: easeSmooth }}
              className="fixed inset-0 z-40 bg-zinc-900/60 backdrop-blur-sm lg:hidden"
              onClick={() => setMobileOpen(false)}
              aria-hidden
            />
          )}
          {mobileOpen && (
            <motion.aside
              key="mobile-drawer"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={reduceMotion ? { duration: 0 } : springDrawer}
              className={`fixed left-0 top-0 z-50 h-full w-72 max-w-[85vw] overflow-y-auto shadow-2xl lg:hidden ${
                isAdmin
                  ? "border-r border-zinc-800 bg-zinc-900 text-zinc-100"
                  : "border-r border-cyan-100/50 bg-white"
              }`}
            >
              <div
                className={`flex h-16 items-center justify-between border-b px-4 ${
                  isAdmin ? "border-zinc-800" : "border-slate-100"
                }`}
              >
                <span
                  className={`bg-gradient-to-r bg-clip-text text-lg font-bold text-transparent ${
                    isAdmin ? "from-amber-200 to-amber-400" : "from-cyan-600 to-teal-600"
                  }`}
                >
                  TaskFlow
                </span>
                <button type="button" onClick={() => setMobileOpen(false)} className="rounded-lg p-2 opacity-70 hover:opacity-100">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="space-y-1 p-4">
                {mobileLinks.map(({ to, label, icon: Icon, adminOnly }) => (
                  <NavLink
                    key={to}
                    to={to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                        adminOnly
                          ? isActive
                            ? "bg-amber-500/20 text-amber-200"
                            : isAdmin
                              ? "text-zinc-400 hover:bg-white/5 hover:text-amber-200"
                              : "text-amber-800 hover:bg-amber-50"
                          : isActive
                            ? isAdmin
                              ? "bg-white/10 text-white"
                              : "bg-cyan-50 text-cyan-900"
                            : isAdmin
                              ? "text-zinc-400 hover:bg-white/5 hover:text-zinc-200"
                              : "text-slate-600 hover:bg-slate-50"
                      }`
                    }
                  >
                    <Icon className="h-5 w-5 shrink-0 opacity-90" />
                    {label}
                  </NavLink>
                ))}
              </nav>
            </motion.aside>
          )}
        </AnimatePresence>

        <div className="relative flex min-h-screen flex-1 flex-col">
          <Navbar onMenuClick={() => setMobileOpen(true)} />

          <main className="app-main-bg relative flex-1 px-4 py-6 lg:px-8 lg:py-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={location.pathname}
                variants={outletVariants}
                initial={reduceMotion ? false : "initial"}
                animate="animate"
                exit="exit"
              >
                <Outlet />
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>
    </div>
  );
}
