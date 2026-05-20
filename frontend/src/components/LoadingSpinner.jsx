import { useAuth } from "../context/AuthContext";
import { motion } from "framer-motion";
import { DURATION, easeSmooth } from "../motion/config";

export default function LoadingSpinner({ message = "Loading..." }) {
  const { isAdmin } = useAuth();
  const ring = isAdmin
    ? "border-amber-200 border-t-amber-600"
    : "border-cyan-200 border-t-cyan-600";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: DURATION.micro, ease: easeSmooth }}
      className="flex flex-col items-center justify-center gap-4 py-20 text-slate-500"
    >
      <div className={`h-11 w-11 rounded-full border-2 ${ring} border-t-transparent animate-spin`} />
      <p className="text-sm font-medium tracking-wide text-slate-600">{message}</p>
    </motion.div>
  );
}
