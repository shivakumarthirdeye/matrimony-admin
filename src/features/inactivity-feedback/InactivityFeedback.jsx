import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { FiSearch } from "react-icons/fi";

import PageHeader from "../../components/common/PageHeader";
import Table from "../../components/ui/Table";
import InactivityExportModal from "./InactivityExportModal";
import {
  getInactiveUsers,
  setInactivityOutreach,
  exportInactiveUsers,
} from "./inactivityFeedbackService";

const formatDate = (value) => {
  if (!value) return "—";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

// Longer gaps get a stronger colour so an RM can triage the list at a glance.
const inactivityTone = (days) => {
  if (days >= 30) return "bg-red-50 text-red-700";
  if (days >= 20) return "bg-amber-50 text-amber-700";
  return "bg-slate-100 text-slate-700";
};

const MembershipCell = ({ row }) => {
  const isPaid = Boolean(row.planName);
  const status = row.membershipStatus || "";

  if (!isPaid) {
    return <span className="text-sm font-medium text-slate-500">Free user</span>;
  }

  return (
    <div className="min-w-0">
      <p className="truncate text-sm font-semibold text-slate-800">{row.planName}</p>
      <p className="mt-0.5 text-xs font-medium">
        <span
          className={
            status === "ACTIVE"
              ? "text-emerald-600"
              : status === "EXPIRED"
                ? "text-red-500"
                : "text-slate-500"
          }
        >
          {status || "—"}
        </span>
        {row.membershipEndDate ? (
          <span className="text-slate-400"> · till {formatDate(row.membershipEndDate)}</span>
        ) : null}
      </p>
    </div>
  );
};

const InactivityFeedback = () => {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [thresholdDays, setThresholdDays] = useState(10);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [savingId, setSavingId] = useState("");
  const [showExportModal, setShowExportModal] = useState(false);
  const [exporting, setExporting] = useState(false);

  const fetchItems = useCallback(async () => {
    try {
      setLoading(true);
      const result = await getInactiveUsers({ limit: 200, search: appliedSearch });
      setItems(result.items || []);
      setTotal(result.total || 0);
      setThresholdDays(result.thresholdDays || 10);
    } catch (error) {
      console.error("Error fetching inactive users:", error);
      setItems([]);
      toast.error(error.response?.data?.message || "Unable to load inactive users");
    } finally {
      setLoading(false);
    }
  }, [appliedSearch]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const visibleIds = useMemo(() => items.map((item) => String(item._id)), [items]);
  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const allSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedSet.has(id));
  const contactedCount = useMemo(
    () => items.filter((item) => item.contacted).length,
    [items],
  );

  const toggleRow = (id) =>
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((value) => value !== id) : [...current, id],
    );

  const toggleAll = () => setSelectedIds(allSelected ? [] : visibleIds);

  const toggleContacted = async (row) => {
    const next = !row.contacted;
    const id = String(row._id);

    // Optimistic: the checkbox should feel instant, and it is reverted below
    // if the request fails.
    setItems((current) =>
      current.map((item) =>
        String(item._id) === id ? { ...item, contacted: next } : item,
      ),
    );

    try {
      setSavingId(id);
      await setInactivityOutreach(id, next);
      toast.success(next ? "Marked as followed up" : "Follow-up cleared");
    } catch (error) {
      setItems((current) =>
        current.map((item) =>
          String(item._id) === id ? { ...item, contacted: !next } : item,
        ),
      );
      toast.error(error.response?.data?.message || "Could not update follow-up status");
    } finally {
      setSavingId("");
    }
  };

  const handleExport = async ({ scope, search: exportSearch }) => {
    try {
      setExporting(true);
      const { blob, filename } = await exportInactiveUsers({
        scope,
        search: exportSearch || undefined,
        userIds: scope === "all" ? undefined : selectedIds.join(","),
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setShowExportModal(false);
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to export inactive users");
    } finally {
      setExporting(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Inactive Users"
        description={`Users who have not opened the app for ${thresholdDays}+ days (${total} total${
          contactedCount ? `, ${contactedCount} followed up` : ""
        }) — newest first`}
        actions={[
          { label: "Export", icon: "download", onClick: () => setShowExportModal(true) },
          { label: "Refresh", icon: "refresh", variant: "secondary", onClick: fetchItems },
        ]}
      />

      <div className="min-w-0 space-y-4 rounded-xl bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <form
            className="relative w-full sm:max-w-xs"
            onSubmit={(event) => {
              event.preventDefault();
              setAppliedSearch(search.trim());
            }}
          >
            <FiSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, profile ID, mobile"
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-700 outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
            />
          </form>

          {selectedIds.length > 0 ? (
            <div className="flex items-center gap-3 text-sm">
              <span className="font-semibold text-slate-700">
                {selectedIds.length} selected
              </span>
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="font-semibold text-red-600 hover:underline"
              >
                Clear
              </button>
            </div>
          ) : null}
        </div>

        <Table
          loading={loading}
          data={items}
          columns={[
            {
              key: "select",
              label: (
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={toggleAll}
                  aria-label="Select all"
                  className="h-4 w-4 cursor-pointer accent-red-600"
                />
              ),
              render: (row) => (
                <input
                  type="checkbox"
                  checked={selectedSet.has(String(row._id))}
                  onChange={() => toggleRow(String(row._id))}
                  aria-label={`Select ${row.name}`}
                  className="h-4 w-4 cursor-pointer accent-red-600"
                />
              ),
            },
            {
              key: "name",
              label: "Name",
              render: (row) => (
                <div className="w-[150px] font-medium text-slate-800">
                  {row.name || "Unknown"}
                  {row.district ? (
                    <p className="mt-0.5 text-xs font-normal text-slate-400">{row.district}</p>
                  ) : null}
                </div>
              ),
            },
            {
              key: "profileCode",
              label: "Profile ID",
              render: (row) => (
                <div className="w-[110px] whitespace-nowrap">{row.profileCode || "—"}</div>
              ),
            },
            {
              key: "mobile",
              label: "Mobile",
              render: (row) => (
                <div className="w-[120px] whitespace-nowrap">{row.mobile || "—"}</div>
              ),
            },
            {
              key: "membership",
              label: "Membership",
              render: (row) => (
                <div className="w-[170px]">
                  <MembershipCell row={row} />
                </div>
              ),
            },
            {
              key: "lastLoginAt",
              label: "Last Active",
              render: (row) => (
                <div className="w-[110px] whitespace-nowrap text-sm text-slate-600">
                  {formatDate(row.lastLoginAt)}
                </div>
              ),
            },
            {
              key: "daysInactive",
              label: "Days Inactive",
              render: (row) => (
                <span
                  className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${inactivityTone(
                    row.daysInactive,
                  )}`}
                >
                  {row.daysInactive} days
                </span>
              ),
            },
            {
              key: "contacted",
              label: "Followed Up",
              render: (row) => (
                <label className="flex w-[130px] cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={Boolean(row.contacted)}
                    onChange={() => toggleContacted(row)}
                    disabled={savingId === String(row._id)}
                    className="h-4 w-4 cursor-pointer accent-emerald-600"
                  />
                  <span
                    className={`text-xs font-semibold ${
                      row.contacted ? "text-emerald-600" : "text-slate-400"
                    }`}
                  >
                    {row.contacted ? formatDate(row.contactedAt) : "Not yet"}
                  </span>
                </label>
              ),
            },
          ]}
        />
      </div>

      <InactivityExportModal
        open={showExportModal}
        onClose={() => setShowExportModal(false)}
        onExport={handleExport}
        exporting={exporting}
        search={appliedSearch}
        items={items}
        selectedIds={selectedIds}
      />
    </>
  );
};

export default InactivityFeedback;
