import { useState } from "react";
import { FiDownload, FiX } from "react-icons/fi";
import Button from "../../components/ui/Button";

const initialFilters = { search: "", isActive: "", durationUnit: "", minPrice: "", maxPrice: "", minAccessLimit: "", maxAccessLimit: "", createdFrom: "", createdTo: "" };
const inputClass = "h-9 w-full rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100";
const Field = ({ label, children }) => <label className="block min-w-0"><span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">{label}</span>{children}</label>;

const MembershipPlanExportModal = ({ open, onClose, onExport, exporting, quickFilters = {}, search = "" }) => {
  const [filters, setFilters] = useState({ ...initialFilters, ...quickFilters, search });
  if (!open) return null;
  const change = (event) => setFilters((current) => ({ ...current, [event.target.name]: event.target.value }));
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3" onMouseDown={onClose}>
      <section className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl" onMouseDown={(event) => event.stopPropagation()}>
        <header className="flex items-start justify-between gap-4 border-b border-slate-200 px-4 py-3">
          <div><h2 className="text-lg font-bold text-slate-900">Export Membership Plans</h2><p className="mt-0.5 text-xs font-medium text-slate-500">Export plan pricing, duration, unlock limits, and benefits.</p></div>
          <button type="button" className="rounded-md p-2 text-slate-500 hover:bg-slate-100" onClick={onClose}><FiX size={20} /></button>
        </header>
        <div className="grid gap-3 overflow-y-auto p-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Search"><input className={inputClass} name="search" value={filters.search} onChange={change} placeholder="Plan or label" /></Field>
          <Field label="Status"><select className={inputClass} name="isActive" value={filters.isActive} onChange={change}><option value="">All</option><option value="true">Active</option><option value="false">Inactive</option></select></Field>
          <Field label="Duration Unit"><select className={inputClass} name="durationUnit" value={filters.durationUnit} onChange={change}><option value="">All</option><option value="DAYS">Days</option><option value="MONTHS">Months</option><option value="YEARS">Years</option></select></Field>
          <Field label="Min Price"><input className={inputClass} name="minPrice" value={filters.minPrice} onChange={change} type="number" /></Field>
          <Field label="Max Price"><input className={inputClass} name="maxPrice" value={filters.maxPrice} onChange={change} type="number" /></Field>
          <Field label="Min Unlocks"><input className={inputClass} name="minAccessLimit" value={filters.minAccessLimit} onChange={change} type="number" /></Field>
          <Field label="Max Unlocks"><input className={inputClass} name="maxAccessLimit" value={filters.maxAccessLimit} onChange={change} type="number" /></Field>
          <Field label="Created From"><input className={inputClass} name="createdFrom" value={filters.createdFrom} onChange={change} type="date" /></Field>
          <Field label="Created To"><input className={inputClass} name="createdTo" value={filters.createdTo} onChange={change} type="date" /></Field>
        </div>
        <footer className="flex flex-col-reverse gap-2 border-t border-slate-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <Button type="button" variant="secondary" onClick={() => setFilters(initialFilters)} className="h-9 rounded-md px-3 text-xs">Reset Export Filters</Button>
          <div className="grid grid-cols-2 gap-2 sm:flex"><Button type="button" variant="secondary" onClick={onClose} className="h-9 rounded-md px-3 text-xs">Cancel</Button><Button type="button" onClick={() => onExport(filters)} disabled={exporting} className="h-9 gap-1.5 rounded-md px-3 text-xs"><FiDownload /> {exporting ? "Exporting..." : "Export CSV"}</Button></div>
        </footer>
      </section>
    </div>
  );
};

export default MembershipPlanExportModal;
