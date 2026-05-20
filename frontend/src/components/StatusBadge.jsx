const styles = {
  pending: "bg-amber-100/90 text-amber-900 ring-amber-200/60",
  in_progress: "bg-sky-100/90 text-sky-900 ring-sky-200/60",
  completed: "bg-emerald-100/90 text-emerald-900 ring-emerald-200/60",
};

const labels = {
  pending: "Pending",
  in_progress: "In progress",
  completed: "Completed",
};

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ${styles[status] || "bg-slate-100 text-slate-700 ring-slate-200"}`}
    >
      {labels[status] || status}
    </span>
  );
}
