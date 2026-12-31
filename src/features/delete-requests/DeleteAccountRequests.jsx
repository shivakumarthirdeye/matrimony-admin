import { useCallback, useEffect, useState } from "react";
import PageHeader from "../../components/common/PageHeader";
import Table from "../../components/ui/Table";
import Button from "../../components/ui/Button";
import SearchInput from "../../components/ui/SearchInput";
import toast from "react-hot-toast";
import { FiDownload, FiRefreshCw } from "react-icons/fi";
import DeleteRequestExportModal from "./DeleteRequestExportModal";
import Modal from "../../components/ui/Modal";
import { actionDeletionRequest, exportDeletionRequests, getDeletionRequests } from "./deleteRequestService";

const QUICK_FILTER_INITIALS = { status: "" };
const cleanParams = (params = {}) => Object.fromEntries(Object.entries(params).filter(([, value]) => value !== "" && value !== null && value !== undefined));
const FilterSelect = ({ label, name, value, onChange, options = [] }) => (
  <label className="min-w-0">
    <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">{label}</span>
    <select name={name} value={value} onChange={onChange} className="h-9 w-full min-w-0 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100">
      <option value="">All</option>
      {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
    </select>
  </label>
);

const DeleteAccountRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [quickFilters, setQuickFilters] = useState(QUICK_FILTER_INITIALS);
  const [exporting, setExporting] = useState(false);
    const [showExportModal, setShowExportModal] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);

  const fetchRequests = useCallback(async () => {
    try {
      setLoading(true);
      setRequests(await getDeletionRequests({ search: search.trim(), ...cleanParams(quickFilters) }));
    } catch (error) {
      console.error("Error fetching deletion requests:", error);
      setRequests([]);
      toast.error(error.response?.data?.message || "Unable to load deletion requests");
    } finally {
      setLoading(false);
    }
  }, [search, quickFilters]);

  useEffect(() => {
    const timer = window.setTimeout(fetchRequests, search ? 350 : 0);
    return () => window.clearTimeout(timer);
  }, [fetchRequests, search]);

    const handleAction = (row, action) => {
    setConfirmAction({ row, action });
  };

  const handleConfirmAction = async () => {
    if (!confirmAction) return;
    const { row, action } = confirmAction;
    const label = action === "APPROVE" ? "approve" : "reject";

    try {
      setActionLoading(true);
      await actionDeletionRequest(row._id, action);
      setRequests((prev) =>
        prev.map((r) =>
          r._id === row._id ? { ...r, status: action === "APPROVE" ? "APPROVED" : "REJECTED" } : r
        )
      );
      setConfirmAction(null);
    } catch (error) {
      console.error(`Error performing ${label}:`, error);
      toast.error(error.response?.data?.message || `Failed to ${label} request.`);
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "PENDING":  return "bg-yellow-100 text-yellow-700";
      case "APPROVED": return "bg-green-100 text-green-700";
      case "REJECTED": return "bg-red-100 text-red-700";
      default:         return "bg-gray-100 text-gray-700";
    }
  };

  const resetFilters = () => {
    setSearch("");
    setQuickFilters(QUICK_FILTER_INITIALS);
  };

  const handleExport = async (filters) => {
    try {
      setExporting(true);
      const { blob, filename } = await exportDeletionRequests(cleanParams(filters));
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
      toast.error(error.response?.data?.message || "Unable to export deletion requests");
    } finally {
      setExporting(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Delete Account Requests"
        description="Review and action user account deletion requests"
        actions={[{ label: "Refresh", icon: "refresh", onClick: fetchRequests }]}
      />

      <div className="mb-4 rounded-lg border border-slate-200 bg-white px-3 py-3 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
          <div className="min-w-0 lg:w-72 lg:flex-none">
            <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">Search</span>
            <SearchInput value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Name, mobile, email" size="sm" className="text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100" />
          </div>
          <div className="grid min-w-0 flex-1 grid-cols-2 gap-2 md:grid-cols-3">
            <FilterSelect label="Status" name="status" value={quickFilters.status} onChange={(event) => setQuickFilters((current) => ({ ...current, status: event.target.value }))} options={[{ label: "Pending", value: "PENDING" }, { label: "Approved", value: "APPROVED" }, { label: "Rejected", value: "REJECTED" }]} />
          </div>
          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-none">
            <Button type="button" variant="secondary" onClick={resetFilters} className="h-9 gap-1.5 rounded-md px-3 text-xs"><FiRefreshCw /> Reset</Button>
            <Button type="button" onClick={() => setShowExportModal(true)} className="h-9 gap-1.5 rounded-md px-3 text-xs"><FiDownload /> Export</Button>
          </div>
        </div>
      </div>

      <div className="min-w-0 rounded-xl bg-white p-6 shadow-sm">
        <Table
          loading={loading}
          data={requests}
          columns={[
            {
              key: "name",
              label: "Name",
              render: (row) => (
                <div className="w-[140px] font-medium">
                  {row.name || "Unknown"}
                </div>
              ),
            },
            {
              key: "mobile",
              label: "Mobile",
              render: (row) => (
                <div className="w-[130px] whitespace-nowrap">
                  {row.mobile || "—"}
                </div>
              ),
            },
            {
              key: "email",
              label: "Email",
              render: (row) => (
                <div className="w-[180px] break-words text-sm text-gray-600">
                  {row.email || "—"}
                </div>
              ),
            },
            {
              key: "reasons",
              label: "Reasons",
              render: (row) => (
                <div className="max-w-[200px] text-sm text-gray-600">
                  {row.reasons?.join(", ") || "—"}
                </div>
              ),
            },
            {
              key: "status",
              label: "Status",
              className: "w-[110px] text-center",
              render: (row) => (
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusStyle(row.status)}`}
                >
                  {row.status}
                </span>
              ),
            },
            {
              key: "date",
              label: "Requested On",
              className: "w-[160px]",
              render: (row) => (
                <span>{new Date(row.createdAt).toLocaleString()}</span>
              ),
            },
            {
              key: "actions",
              label: "Actions",
              className: "w-[200px]",
              render: (row) =>
                row.status === "PENDING" ? (
                  <div className="flex items-center justify-center gap-2">
                                        <button
                      onClick={() => handleAction(row, "APPROVE")}
                      disabled={actionLoading}
                      className="px-4 py-2 rounded-xl font-medium transition-all bg-green-100 text-green-700 hover:bg-green-600 hover:text-white"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => handleAction(row, "REJECT")}
                      disabled={actionLoading}
                      className="px-4 py-2 rounded-xl font-medium transition-all bg-red-100 text-red-700 hover:bg-red-600 hover:text-white"
                    >
                      Reject
                    </button>
                  </div>
                ) : (
                  <span className="text-gray-400 text-sm">Reviewed</span>
                ),
            },
          ]}
        />
      </div>
            {confirmAction && (
        <Modal open={!!confirmAction} onClose={() => setConfirmAction(null)}>
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">
              {confirmAction.action === "APPROVE" ? "Approve" : "Reject"} Deletion Request
            </h2>

            <p className="text-gray-600">
              Are you sure you want to {confirmAction.action === "APPROVE" ? "approve" : "reject"}{" "}
              the deletion request from{" "}
              <span className="font-semibold">{confirmAction.row.name || "this user"}</span>?
            </p>

            <div className="flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setConfirmAction(null)} disabled={actionLoading}>
                Cancel
              </Button>

              <Button
                variant={confirmAction.action === "APPROVE" ? "primary" : "danger"}
                onClick={handleConfirmAction}
                disabled={actionLoading}
              >
                {actionLoading ? "Please wait..." : confirmAction.action === "APPROVE" ? "Approve" : "Reject"}
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {showExportModal ? (
        <DeleteRequestExportModal open={showExportModal} onClose={() => setShowExportModal(false)} onExport={handleExport} exporting={exporting} quickFilters={quickFilters} search={search} />
      ) : null}
    </>
  );
};

export default DeleteAccountRequests;
