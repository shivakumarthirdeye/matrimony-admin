import { useMemo, useState } from "react";
import { FiDownload, FiX } from "react-icons/fi";
import Button from "../../components/ui/Button";

// Mirrors the fields the server searches on, so the counts shown here match
// what the export actually returns.
const matchesSearch = (row, query) => {
  if (!query) return true;
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return [row.name, row.profileCode, row.mobile, row.email].some((value) =>
    String(value || "").toLowerCase().includes(needle),
  );
};

const inputClass =
  "h-9 w-full rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100";

const Field = ({ label, children }) => (
  <label className="block min-w-0">
    <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
      {label}
    </span>
    {children}
  </label>
);

const ScopeOption = ({ value, active, onChange, title, hint, disabled }) => (
  <button
    type="button"
    onClick={() => onChange(value)}
    disabled={disabled}
    className={`rounded-lg border px-3 py-2.5 text-left transition disabled:cursor-not-allowed disabled:opacity-50 ${
      active
        ? "border-red-500 bg-red-50"
        : "border-slate-200 bg-white hover:border-slate-300"
    }`}
  >
    <span
      className={`block text-xs font-bold ${active ? "text-red-600" : "text-slate-800"}`}
    >
      {title}
    </span>
    <span className="mt-0.5 block text-[11px] font-medium text-slate-500">{hint}</span>
  </button>
);

const InactivityExportModal = ({
  open,
  onClose,
  onExport,
  exporting,
  search = "",
  items = [],
  selectedIds = [],
}) => {
  const [scope, setScope] = useState("all");
  const [exportSearch, setExportSearch] = useState(search);

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  // Counts follow the search box live, so the footer never promises rows the
  // export will not actually contain.
  const counts = useMemo(() => {
    const matching = items.filter((row) => matchesSearch(row, exportSearch));
    const selected = matching.filter((row) => selectedSet.has(String(row._id)));
    return {
      all: matching.length,
      selected: selected.length,
      unselected: matching.length - selected.length,
    };
  }, [items, exportSearch, selectedSet]);

  if (!open) return null;

  const rowsForScope = counts[scope] ?? counts.all;
  const hasSelection = selectedIds.length > 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3"
      onMouseDown={onClose}
    >
      <section
        className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="flex items-start justify-between gap-4 border-b border-slate-200 px-4 py-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Export Inactive Users</h2>
            <p className="mt-0.5 text-xs font-medium text-slate-500">
              Download the follow-up list as a CSV file.
            </p>
          </div>
          <button
            type="button"
            className="rounded-md p-2 text-slate-500 hover:bg-slate-100"
            onClick={onClose}
          >
            <FiX size={20} />
          </button>
        </header>

        <div className="space-y-4 overflow-y-auto p-4">
          <div>
            <span className="mb-2 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Which users
            </span>
            <div className="grid gap-2 sm:grid-cols-3">
              <ScopeOption
                value="all"
                active={scope === "all"}
                onChange={setScope}
                title="All users"
                hint={`${counts.all} matching`}
              />
              <ScopeOption
                value="selected"
                active={scope === "selected"}
                onChange={setScope}
                title="Only selected"
                hint={hasSelection ? `${counts.selected} ticked` : "Tick rows first"}
                disabled={!hasSelection}
              />
              <ScopeOption
                value="unselected"
                active={scope === "unselected"}
                onChange={setScope}
                title="Only unselected"
                hint={hasSelection ? `${counts.unselected} not ticked` : "Tick rows first"}
                disabled={!hasSelection}
              />
            </div>
          </div>

          <Field label="Narrow down (optional)">
            <input
              className={inputClass}
              value={exportSearch}
              onChange={(event) => setExportSearch(event.target.value)}
              placeholder="Name, profile ID, mobile or email"
            />
            <span className="mt-1 block text-[11px] font-medium text-slate-400">
              Exports only users matching this text. Leave empty to export everyone
              in the chosen group.
            </span>
          </Field>

          <p className="rounded-lg bg-slate-50 px-3 py-2 text-[11px] font-medium text-slate-600">
            The file includes name, profile ID, mobile, email, district, membership plan and
            status, last active date, days inactive and follow-up status.
          </p>
        </div>

        <footer className="flex flex-col-reverse gap-2 border-t border-slate-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <span
            className={`text-xs font-semibold ${
              rowsForScope ? "text-slate-500" : "text-red-500"
            }`}
          >
            {rowsForScope
              ? `${rowsForScope} ${rowsForScope === 1 ? "row" : "rows"} will be exported`
              : "No users match — nothing to export"}
          </span>
          <div className="grid grid-cols-2 gap-2 sm:flex">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              className="h-9 rounded-md px-3 text-xs"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={() => onExport({ scope, search: exportSearch })}
              disabled={exporting || !rowsForScope}
              className="h-9 gap-1.5 rounded-md px-3 text-xs"
            >
              <FiDownload /> {exporting ? "Exporting..." : "Export CSV"}
            </Button>
          </div>
        </footer>
      </section>
    </div>
  );
};

export default InactivityExportModal;
