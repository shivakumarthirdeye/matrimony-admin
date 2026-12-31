import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import Modal from "../../../components/ui/Modal.jsx";
import Button from "../../../components/ui/Button";
import { downloadSourcingReport, getAllPortalUsers, getReportColumns } from "../portalService";

const COLUMN_STORAGE_KEY = "sourceReportColumns";

const inputClass =
  "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-red-500";

const SOURCE_OPTIONS = [
  { value: "", label: "All sources" },
  { value: "SELF", label: "Self (Website / App)" },
  { value: "WALK_IN", label: "Walk-in" },
  { value: "CUSTOMER_CARE", label: "Customer Care" },
  { value: "BDM", label: "BDM" },
  { value: "BUSINESS_ASSOCIATE", label: "Business Associate" },
];

// Onboarding source report (CSV): which user came from which source and who
// they are credited to, with plan and payments, for performance and
// salary / incentive decisions.
const SourcingReportModal = ({ open, onClose }) => {
  const [filters, setFilters] = useState({ from: "", to: "", source: "", portalUserId: "" });
  const [people, setPeople] = useState([]);
  const [downloading, setDownloading] = useState(false);
  const [columns, setColumns] = useState([]);
  const [selectedColumns, setSelectedColumns] = useState([]);
  const [error, setError] = useState("");

  // Columns to choose from; the last choice is remembered in this browser.
  useEffect(() => {
    if (!open) return undefined;
    let ignore = false;
    getReportColumns()
      .then((list) => {
        if (ignore) return;
        setColumns(list);
        let saved = [];
        try {
          saved = JSON.parse(window.localStorage.getItem(COLUMN_STORAGE_KEY) || "[]");
        } catch {
          saved = [];
        }
        const known = new Set(list.map((column) => column.key));
        const restored = Array.isArray(saved) ? saved.filter((key) => known.has(key)) : [];
        setSelectedColumns(
          restored.length ? restored : list.filter((column) => column.default).map((column) => column.key),
        );
      })
      .catch(() => !ignore && setColumns([]));
    return () => {
      ignore = true;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    let ignore = false;
    Promise.all([
      getAllPortalUsers({ role: "SALES_CONSULTANT", sortBy: "name", sortOrder: "asc", limit: 1000 }),
      getAllPortalUsers({ role: "BUSINESS_ASSOCIATE", sortBy: "name", sortOrder: "asc", limit: 1000 }),
    ])
      .then(([bdms, associates]) => {
        if (ignore) return;
        setPeople([
          ...(bdms?.data || []).map((person) => ({ ...person, group: "BDM" })),
          ...(associates?.data || []).map((person) => ({ ...person, group: "Business Associate" })),
        ]);
      })
      .catch(() => !ignore && setPeople([]));
    return () => {
      ignore = true;
    };
  }, [open]);

  if (!open) return null;

  // Picking a person only makes sense for the BDM / Associate sources.
  const personGroups =
    filters.source === "BDM"
      ? ["BDM"]
      : filters.source === "BUSINESS_ASSOCIATE"
        ? ["Business Associate"]
        : ["BDM", "Business Associate"];
  const canPickPerson = !filters.source || filters.source === "BDM" || filters.source === "BUSINESS_ASSOCIATE";

  const change = (event) => {
    const { name, value } = event.target;
    setFilters((prev) => {
      const next = { ...prev, [name]: value };
      if (name === "source") {
        const stillValid = people.some(
          (person) => person._id === prev.portalUserId && (
            !value ||
            (value === "BDM" && person.group === "BDM") ||
            (value === "BUSINESS_ASSOCIATE" && person.group === "Business Associate")
          ),
        );
        if (!stillValid) next.portalUserId = "";
      }
      return next;
    });
    setError("");
  };

  const toggleColumn = (key) => {
    setSelectedColumns((prev) => (prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]));
    setError("");
  };
  const setColumnSet = (kind) => {
    setSelectedColumns(
      kind === "all"
        ? columns.map((column) => column.key)
        : kind === "default"
          ? columns.filter((column) => column.default).map((column) => column.key)
          : [],
    );
    setError("");
  };
  const columnGroups = columns.reduce((groups, column) => {
    (groups[column.group] = groups[column.group] || []).push(column);
    return groups;
  }, {});

  const download = async () => {
    if (filters.from && filters.to && filters.from > filters.to) {
      setError("'From' date must be on or before the 'To' date.");
      return;
    }
    if (columns.length && !selectedColumns.length) {
      setError("Please select at least one column.");
      return;
    }
    try {
      setDownloading(true);
      await downloadSourcingReport({
        from: filters.from || undefined,
        to: filters.to || undefined,
        source: filters.source || undefined,
        portalUserId: canPickPerson ? filters.portalUserId || undefined : undefined,
        // Keep the catalogue's order.
        columns: columns.length
          ? columns.filter((column) => selectedColumns.includes(column.key)).map((column) => column.key).join(",")
          : undefined,
      });
      window.localStorage.setItem(COLUMN_STORAGE_KEY, JSON.stringify(selectedColumns));
      toast.success("Source report downloaded");
      onClose();
    } catch (requestError) {
      setError(requestError?.message || "Failed to download the report. Please try again.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <Modal open={open} onClose={() => !downloading && onClose()} closeOnBackdropClick={false}>
      <div className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold">Onboarding Source Report</h2>
          <p className="mt-1 text-sm text-gray-600">
            Which user came from which source (Self, Walk-in, Customer Care, BDM, Business Associate), which
            staff member created, edited, approved or rejected them, and their plan and payments. Choose the
            columns you need.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="block space-y-1">
            <span className="text-sm font-medium">Profile created from</span>
            <input type="date" name="from" value={filters.from} onChange={change} className={inputClass} />
          </label>
          <label className="block space-y-1">
            <span className="text-sm font-medium">To</span>
            <input type="date" name="to" value={filters.to} onChange={change} className={inputClass} />
          </label>
        </div>

        <label className="block space-y-1">
          <span className="text-sm font-medium">Source</span>
          <select name="source" value={filters.source} onChange={change} className={inputClass}>
            {SOURCE_OPTIONS.map((option) => (
              <option key={option.value || "all"} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        {canPickPerson ? (
          <label className="block space-y-1">
            <span className="text-sm font-medium">BDM / Associate</span>
            <select name="portalUserId" value={filters.portalUserId} onChange={change} className={inputClass}>
              <option value="">All</option>
              {personGroups.map((group) => (
                <optgroup key={group} label={group}>
                  {people
                    .filter((person) => person.group === group)
                    .map((person) => (
                      <option key={person._id} value={person._id}>
                        {person.name} ({person.employeeCode || "-"}){person.isActive ? "" : " - inactive"}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
          </label>
        ) : null}

        {columns.length ? (
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-medium">
                Columns ({selectedColumns.length} of {columns.length})
              </span>
              <div className="flex gap-3 text-xs font-medium text-red-600">
                <button type="button" onClick={() => setColumnSet("all")}>All</button>
                <button type="button" onClick={() => setColumnSet("default")}>Default</button>
                <button type="button" onClick={() => setColumnSet("none")}>None</button>
              </div>
            </div>
            <div className="max-h-64 space-y-3 overflow-y-auto rounded-lg border border-gray-200 p-3">
              {Object.entries(columnGroups).map(([group, groupColumns]) => (
                <div key={group}>
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">{group}</p>
                  <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                    {groupColumns.map((column) => (
                      <label key={column.key} className="flex items-center gap-2 text-sm">
                        <input
                          type="checkbox"
                          checked={selectedColumns.includes(column.key)}
                          onChange={() => toggleColumn(column.key)}
                        />
                        {column.label}
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {error ? <p className="text-sm font-medium text-red-600">{error}</p> : null}

        <div className="flex justify-end gap-3">
          <Button type="button" variant="secondary" onClick={onClose} disabled={downloading}>
            Cancel
          </Button>
          <Button type="button" onClick={download} loading={downloading}>
            Download CSV
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default SourcingReportModal;
