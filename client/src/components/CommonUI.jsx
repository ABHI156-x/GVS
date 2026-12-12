import { X, CheckCircle, AlertCircle, LoaderCircle, Inbox } from "lucide-react";

export const AlertBanner = ({ type = "error", message, onClose }) => {
  if (!message) return null;

  const isSuccess = type === "success";
  const boxClass = isSuccess
    ? "border-green-200 bg-green-50 text-green-800"
    : "border-red-200 bg-red-50 text-red-700";

  return (
    <div
      role="alert"
      className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${boxClass}`}
    >
      <div className="flex items-center gap-2.5">
        {isSuccess ? <CheckCircle size={17} /> : <AlertCircle size={17} />}
        <span>{message}</span>
      </div>
      {onClose && (
        <button type="button" onClick={onClose} aria-label="Dismiss message">
          <X size={16} />
        </button>
      )}
    </div>
  );
};

export const StatCard = ({ label, value, hint, icon: Icon, valueClass = "text-[#34332F]" }) => (
  <div className="rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-5 shadow-sm">
    <div className="flex items-center justify-between gap-2">
      <p className="text-sm text-[#82796F]">{label}</p>
      {Icon && <Icon size={20} className="text-[#B96F50]" />}
    </div>
    <p className={`mt-3 text-2xl font-bold sm:text-3xl ${valueClass}`}>{value}</p>
    {hint && <p className="mt-1 text-xs text-[#82796F]">{hint}</p>}
  </div>
);

export const PageHeader = ({ title, description, actions }) => (
  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
    <div>
      <h1 className="text-2xl font-bold text-[#34332F]">{title}</h1>
      {description && <p className="mt-1 text-sm text-[#82796F]">{description}</p>}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
  </div>
);

export const Pagination = ({ page, totalPages, total, onPageChange, loading }) => {
  if (!totalPages || totalPages <= 1) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5DBCE] px-5 py-4">
      <span className="text-xs text-[#82796F]">
        Page {page} of {totalPages}
        {typeof total === "number" ? ` (${total} total)` : ""}
      </span>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={page <= 1 || loading}
          onClick={() => onPageChange(page - 1)}
          className="rounded-lg border border-[#E5DBCE] px-3 py-1.5 text-sm text-[#76513F] hover:bg-[#F5F0E8] disabled:opacity-40"
        >
          Previous
        </button>
        <button
          type="button"
          disabled={page >= totalPages || loading}
          onClick={() => onPageChange(page + 1)}
          className="rounded-lg border border-[#E5DBCE] px-3 py-1.5 text-sm text-[#76513F] hover:bg-[#F5F0E8] disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </div>
  );
};

export const Spinner = ({ label = "Loading..." }) => (
  <div className="flex items-center justify-center gap-2 rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-12 text-sm text-[#82796F]">
    <LoaderCircle size={20} className="animate-spin text-[#B96F50]" />
    <span>{label}</span>
  </div>
);

export const EmptyState = ({ title = "No records found", description }) => (
  <div className="rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-12 text-center">
    <Inbox size={34} className="mx-auto mb-3 text-[#B9AA98]" />
    <p className="font-semibold text-[#34332F]">{title}</p>
    {description && <p className="mt-1 text-sm text-[#82796F]">{description}</p>}
  </div>
);

export const StatusBadge = ({ status }) => {
  const normalized = String(status || "").toLowerCase();
  const styles = {
    active: "bg-[#E6EEE3] text-[#526B4D]",
    paid: "bg-[#E6EEE3] text-[#526B4D]",
    completed: "bg-[#E6EEE3] text-[#526B4D]",
    scheduled: "bg-blue-50 text-blue-700",
    pending: "bg-amber-50 text-amber-700",
    inactive: "bg-gray-100 text-gray-600",
    expired: "bg-gray-100 text-gray-600",
    suspended: "bg-red-50 text-red-700",
    cancelled: "bg-red-50 text-red-700",
    failed: "bg-red-50 text-red-700",
    refunded: "bg-purple-50 text-purple-700",
  };

  return (
    <span
      className={`inline-block rounded-full px-3 py-1 text-xs font-semibold capitalize ${
        styles[normalized] || "bg-gray-100 text-gray-600"
      }`}
    >
      {status || "—"}
    </span>
  );
};
