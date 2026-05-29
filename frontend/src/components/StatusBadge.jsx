const statusStyles = {
  PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
  APPROVED: 'bg-blue-50 text-blue-700 border-blue-200',
  REJECTED: 'bg-rose-50 text-rose-700 border-rose-200',
  CANCELLED: 'bg-slate-50 text-slate-600 border-slate-200',
  COMPLETED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  AVAILABLE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  ARCHIVED: 'bg-slate-50 text-slate-600 border-slate-200',
  SENT: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  FAILED: 'bg-rose-50 text-rose-700 border-rose-200'
};

export const StatusBadge = ({ status }) => (
  <span
    className={`inline-flex min-w-24 items-center justify-center rounded-md border px-2 py-1 text-xs font-semibold ${
      statusStyles[status] || 'border-slate-200 bg-slate-50 text-slate-600'
    }`}
  >
    {status}
  </span>
);