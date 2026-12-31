import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import PageHeader from "../../components/common/PageHeader";
import Table from "../../components/ui/Table";
import Button from "../../components/ui/Button";
import SearchInput from "../../components/ui/SearchInput";
import toast from "react-hot-toast";
import { FiDownload, FiRefreshCw } from "react-icons/fi";
import { formatPhone } from "../../utils/formatPhone";
import ComplaintExportModal from "./ComplaintExportModal";
import { exportComplaints, getComplaintChatMessages, getComplaints, updateComplaintStatus } from "./complaintService";

const QUICK_FILTER_INITIALS = {
  status: "",
  source: "",
};

const cleanParams = (params = {}) =>
  Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== "" && value !== null && value !== undefined),
  );

const FilterSelect = ({ label, name, value, onChange, options = [] }) => (
  <label className="min-w-0">
    <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">{label}</span>
    <select
      name={name}
      value={value}
      onChange={onChange}
      className="h-9 w-full min-w-0 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
    >
      <option value="">All</option>
      {options.map((option) => (
        <option key={option.value} value={option.value}>{option.label}</option>
      ))}
    </select>
  </label>
);

const Complaints = () => {
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(false);
  const [statusLoading, setStatusLoading] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [evidenceLoading, setEvidenceLoading] = useState(false);
  const [evidenceError, setEvidenceError] = useState("");
  const [search, setSearch] = useState("");
  const [quickFilters, setQuickFilters] = useState(QUICK_FILTER_INITIALS);
  const [exporting, setExporting] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);

  const fetchComplaints = useCallback(async () => {
    try {
      setLoading(true);
      setComplaints(await getComplaints({
        search: search.trim(),
        ...cleanParams(quickFilters),
      }));
    } catch (error) {
      console.error("Error fetching complaints:", error);
      setComplaints([]);
      toast.error(error.response?.data?.message || "Unable to load complaints");
    } finally {
      setLoading(false);
    }
  }, [search, quickFilters]);

  useEffect(() => {
    const timer = window.setTimeout(fetchComplaints, search ? 350 : 0);
    return () => window.clearTimeout(timer);
  }, [fetchComplaints, search]);

  const handleStatusChange = async (id, newStatus) => {
    try {
      setStatusLoading(true);
      await updateComplaintStatus(id, newStatus);
      setComplaints((prev) =>
        prev.map((c) => (c._id || c.id) === id ? { ...c, status: newStatus } : c)
      );
    } catch (error) {
      console.error("Error updating status:", error);
      toast.error(error.response?.data?.message || "Failed to update status");
    } finally {
      setStatusLoading(false);
    }
  };

  const viewChatEvidence = async (complaint) => {
    const chatId = complaint.chatId?._id || complaint.chatId;
    if (!chatId) return;
    if (complaint.chatEvidence?.length) {
      setSelectedComplaint(complaint);
      setEvidenceError("");
      setChatMessages(complaint.chatEvidence.map((message) => ({
        _id: message.messageId,
        senderId: { firstName: message.senderName },
        text: message.text,
        messageType: message.messageType,
        createdAt: message.messageCreatedAt,
        isDeletedForEveryone: message.wasDeletedForEveryone,
      })));
      return;
    }
    try {
      setSelectedComplaint(complaint);
      setEvidenceLoading(true);
      setEvidenceError("");
      setChatMessages(await getComplaintChatMessages(chatId));
    } catch (error) {
      setEvidenceError(error.message || "Unable to load chat evidence");
      setChatMessages([]);
    } finally {
      setEvidenceLoading(false);
    }
  };

    const getStatusColor = (status) => {
    switch (status) {
      case "Pending":   return "bg-gray-100 text-gray-700";
      case "In Review": return "bg-yellow-100 text-yellow-700";
      case "Resolved":  return "bg-green-100 text-green-700";
      default:          return "bg-gray-100 text-gray-700";
    }
  };

  const getUserName = (user) => {
    if (!user) return "Unknown";
    const name = `${user.firstName || ""} ${user.lastName || ""}`.trim();
    return name || user.mobile || "Unknown";
  };

  const handleQuickFilterChange = (event) => {
    const { name, value } = event.target;
    setQuickFilters((current) => ({ ...current, [name]: value }));
  };

  const resetFilters = () => {
    setSearch("");
    setQuickFilters(QUICK_FILTER_INITIALS);
  };

  const handleExport = async (filters) => {
    try {
      setExporting(true);
      const { blob, filename } = await exportComplaints(cleanParams(filters));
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
      toast.error(error.response?.data?.message || "Unable to export complaints");
    } finally {
      setExporting(false);
    }
  };

  return (
    <>
            <div className="mb-4 flex items-start justify-between gap-4">
        <PageHeader
          title="Complaints & Support"
          description="Handle user complaints and support requests"
        />
        <Button type="button" variant="secondary" onClick={() => setShowExportModal(true)} className="h-9 gap-1.5 rounded-md px-3 text-xs">
          <FiDownload /> Export as CSV
        </Button>
      </div>

      <div className="mb-4 w-full max-w-md">
        <SearchInput
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by name, complaint type, or contact number..."
          size="sm"
          className="text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
        />
      </div>
            <div className="min-w-0 rounded-xl bg-white p-6 shadow-sm">
        <Table
          loading={loading}
          data={complaints}
          columns={[
            {
              key: "raisedBy",
              label: "Name",
              render: (row) => (
                <span className="font-medium">{getUserName(row.raisedBy)}</span>
              ),
            },
            {
              key: "type",
              label: "Complaint Type",
              render: (row) => <span>{row.type}</span>,
            },
            {
              key: "contact",
              label: "Contact Number",
                            render: (row) => <span>{formatPhone(row.raisedBy?.mobile)}</span>,
            },
            {
              key: "status",
              label: "Status",
              render: (row) => (
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(row.status)}`}>
                  {row.status || "Open"}
                </span>
              ),
            },
            {
              key: "date",
              label: "Date Raised",
              render: (row) => <span>{new Date(row.createdAt).toLocaleDateString()}</span>,
            },
                       {
              key: "actions",
              label: "Action",
              render: (row) => (
                <button
                  type="button"
                  onClick={() => navigate(`/complaints/${row._id || row.id}`)}
                  className="font-semibold text-red-600 hover:underline"
                >
                  View Details
                </button>
              ),
            },
          ]}
        />
      </div>
      {selectedComplaint ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-5" role="presentation">
          <div role="dialog" aria-modal="true" aria-labelledby="chat-evidence-title" className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-start justify-between border-b px-6 py-5">
              <div>
                <h2 id="chat-evidence-title" className="text-lg font-semibold">Chat report evidence</h2>
                <p className="mt-1 text-sm text-gray-500">{selectedComplaint.type} · reported by {getUserName(selectedComplaint.raisedBy)}</p>
              </div>
              <button type="button" onClick={() => setSelectedComplaint(null)} className="rounded-lg px-3 py-2 text-sm font-semibold hover:bg-gray-100">Close</button>
            </div>
            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-gray-50 p-6">
              {evidenceLoading ? <p className="text-center text-sm text-gray-500">Loading chat evidence...</p> : null}
              {evidenceError ? <p className="text-center text-sm font-medium text-red-600">{evidenceError}</p> : null}
              {!evidenceLoading && !evidenceError && !chatMessages.length ? <p className="text-center text-sm text-gray-500">No messages were found.</p> : null}
              {chatMessages.map((message) => (
                <div key={message._id} className="rounded-xl border bg-white px-4 py-3">
                  <div className="flex items-center justify-between gap-3 text-xs text-gray-500">
                    <span className="font-semibold text-gray-800">{getUserName(message.senderId)}</span>
                    <time>{new Date(message.createdAt).toLocaleString()}</time>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap break-words text-sm text-gray-700">{message.isDeletedForEveryone ? "This message was deleted" : message.text || `[${message.messageType}]`}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}
      {showExportModal ? (
        <ComplaintExportModal
          open={showExportModal}
          onClose={() => setShowExportModal(false)}
          onExport={handleExport}
          exporting={exporting}
          quickFilters={quickFilters}
          search={search}
        />
      ) : null}
    </>
  );
};

export default Complaints;
