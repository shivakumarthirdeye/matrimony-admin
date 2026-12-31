import { useState } from "react";
import { FiDownload, FiX } from "react-icons/fi";
import Button from "../../components/ui/Button";

const reasons = ["Found a Match", "Privacy Concerns", "Not Using the Platform", "Too Many Notifications", "Other"];
const initialFilters = { search: "", status: "", reason: "", createdFrom: "", createdTo: "", actionedFrom: "", actionedTo: "" };
const inputClass = "h-9 w-full rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100";
const Field = ({ label, children }) => <label className="block min-w-0"><span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">{label}</span>{children}</label>;

const DeleteRequestExportModal = ({ open, onClose, onExport, exporting, quickFilters = {}, search = "" }) => {
  const [filters, setFilters] = useState({ ...initialFilters, ...quickFilters, search });
  if (!open) return null;
  const change = (event) => setFilters((current) => ({ ...current, [event.target.name]: event.target.value }));
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3" onMouseDown={onClose}>
      <section className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl" onMouseDown={(event) => event.stopPropagation()}>
        <header className="flex items-start justify-between gap-4 border-b border-slate-200 px-4 py-3">
          <div><h2 className="text-lg font-bold text-slate-900">Export Delete Requests</h2><p className="mt-0.5 text-xs font-medium text-slate-500">Export account deletion queue data.</p></div>
          <button type="button" className="rounded-md p-2 text-slate-500 hover:bg-slate-100" onClick={onClose}><FiX size={20} /></button>
        </header>
        <div className="grid gap-3 overflow-y-auto p-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Search"><input className={inputClass} name="search" value={filters.search} onChange={change} placeholder="Name, mobile, email" /></Field>
          <Field label="Status"><select className={inputClass} name="status" value={filters.status} onChange={change}><option value="">All</option><option value="PENDING">Pending</option><option value="APPROVED">Approved</option><option value="REJECTED">Rejected</option></select></Field>
          <Field label="Reason"><select className={inputClass} name="reason" value={filters.reason} onChange={change}><option value="">All</option>{reasons.map((reason) => <option key={reason} value={reason}>{reason}</option>)}</select></Field>
          <Field label="Requested From"><input className={inputClass} name="createdFrom" value={filters.createdFrom} onChange={change} type="date" /></Field>
          <Field label="Requested To"><input className={inputClass} name="createdTo" value={filters.createdTo} onChange={change} type="date" /></Field>
          <Field label="Actioned From"><input className={inputClass} name="actionedFrom" value={filters.actionedFrom} onChange={change} type="date" /></Field>
          <Field label="Actioned To"><input className={inputClass} name="actionedTo" value={filters.actionedTo} onChange={change} type="date" /></Field>
        </div>
        <footer className="flex flex-col-reverse gap-2 border-t border-slate-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <Button type="button" variant="secondary" onClick={() => setFilters(initialFilters)} className="h-9 rounded-md px-3 text-xs">Reset Export Filters</Button>
          <div className="grid grid-cols-2 gap-2 sm:flex"><Button type="button" variant="secondary" onClick={onClose} className="h-9 rounded-md px-3 text-xs">Cancel</Button><Button type="button" onClick={() => onExport(filters)} disabled={exporting} className="h-9 gap-1.5 rounded-md px-3 text-xs"><FiDownload /> {exporting ? "Exporting..." : "Export CSV"}</Button></div>
        </footer>
      </section>
    </div>
  );
};

export default DeleteRequestExportModal;
