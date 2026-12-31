import { MdClose } from "react-icons/md";

export const StatusBadge = ({ value }) => {
  const danger = ["FAILED", "FULFILLMENT_FAILED", "REFUND_PENDING"].includes(value);
  const success = ["ACTIVE", "PAID", "SUCCESS"].includes(value);
  const warning = ["CREATED", "EXPIRED"].includes(value);
  const colors = danger
    ? "bg-red-100 text-red-700"
    : success
      ? "bg-emerald-100 text-emerald-700"
      : warning
        ? "bg-amber-100 text-amber-700"
        : "bg-slate-100 text-slate-600";
  return <span className={`inline-flex rounded-md px-2.5 py-1 text-xs font-bold ${colors}`}>{value || "UNKNOWN"}</span>;
};

const detailValue = (value) => {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "object") return JSON.stringify(value, null, 2);
  return String(value);
};

export const RevenueDetailModal = ({ title, fields, onClose }) => {
  if (!fields) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4" onClick={onClose}>
      <section className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl" onClick={(event) => event.stopPropagation()}>
        <div className="flex items-start justify-between gap-4 border-b pb-4">
          <div><p className="text-xs font-bold uppercase tracking-wider text-red-500">Revenue detail</p><h2 className="mt-1 text-xl font-bold text-slate-900">{title}</h2></div>
          <button type="button" onClick={onClose} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label="Close details"><MdClose size={22} /></button>
        </div>
        <dl className="mt-5 grid gap-4 sm:grid-cols-2">
          {fields.map(([label, value]) => (
            <div key={label} className="rounded-xl bg-slate-50 p-4">
              <dt className="text-xs font-bold uppercase tracking-wide text-slate-500">{label}</dt>
              <dd className="mt-1 whitespace-pre-wrap break-words text-sm font-semibold text-slate-800">{detailValue(value)}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
};
