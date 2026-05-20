import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { pageHeaderContainer, pageHeaderItem } from "../motion/config";

export default function PageHeader({ title, subtitle, action }) {
  const { isAdmin } = useAuth();

  return (
    <motion.div
      variants={pageHeaderContainer}
      initial="hidden"
      animate="show"
      className="flex flex-wrap items-start justify-between gap-4"
    >
      <div className="min-w-0 flex-1">
        <motion.div
          variants={pageHeaderItem}
          className={`mb-3 inline-flex items-center rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] ${
            isAdmin
              ? "bg-gradient-to-r from-amber-100 to-amber-50 text-amber-900 ring-1 ring-amber-200/80"
              : "bg-gradient-to-r from-cyan-100 to-teal-50 text-teal-900 ring-1 ring-cyan-200/80"
          }`}
        >
          <span className={`mr-1.5 h-1.5 w-1.5 rounded-full ${isAdmin ? "bg-amber-500" : "bg-cyan-500"} animate-pulse`} />
          {isAdmin ? "Administration" : "Member workspace"}
        </motion.div>
        <motion.h1
          variants={pageHeaderItem}
          className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl"
        >
          {title}
        </motion.h1>
        {subtitle && (
          <motion.p
            variants={pageHeaderItem}
            className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 md:text-base"
          >
            {subtitle}
          </motion.p>
        )}
      </div>
      {action && (
        <motion.div variants={pageHeaderItem} className="shrink-0">
          {action}
        </motion.div>
      )}
    </motion.div>
  );
}
