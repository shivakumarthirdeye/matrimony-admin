import { useCallback, useEffect, useState } from "react";

import axiosInstance from "../../../api/axios";
import PageHeader from "../../../components/common/PageHeader";
import Button from "../../../components/ui/Button";
import Pagination from "../../../components/ui/Pagination";
import SearchInput from "../../../components/ui/SearchInput";
import Table from "../../../components/ui/Table";
import { FiDownload, FiRefreshCw, FiX } from "react-icons/fi";
import Modal from "../../../components/ui/Modal.jsx";
import ContactExportModal from "../components/ContactExportModal";
import { exportContactsService } from "../contactService";

const QUICK_FILTER_INITIALS = {
  status: "",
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

const ContactManagement = () => {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [statusLoading, setStatusLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
    const [showExportModal, setShowExportModal] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [search, setSearch] = useState("");
  const [quickFilters, setQuickFilters] = useState(QUICK_FILTER_INITIALS);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 0 });
  const [sort, setSort] = useState({ sortBy: "createdAt", sortOrder: "desc" });

  const fetchContacts = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.get("/contact", {
        params: {
          page: pagination.page,
          limit: pagination.limit,
          search: search.trim(),
          ...sort,
          ...cleanParams(quickFilters),
        },
      });
      setContacts(response.data.success ? response.data.data : []);
      setPagination((current) => ({ ...current, ...(response.data.pagination || {}) }));
    } catch (error) {
      console.error("Error fetching contacts:", error);
      setContacts([]);
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.limit, search, sort, quickFilters]);

  useEffect(() => {
    const timer = window.setTimeout(fetchContacts, search ? 350 : 0);
    return () => window.clearTimeout(timer);
  }, [fetchContacts, search]);

  const handleSort = (sortBy) => {
    setSort((current) => ({
      sortBy,
      sortOrder: current.sortBy === sortBy && current.sortOrder === "asc" ? "desc" : "asc",
    }));
    setPagination((current) => ({ ...current, page: 1 }));
  };

  const handleStatusChange = async (id, status) => {
    try {
      setStatusLoading(true);
      await axiosInstance.patch(`/contact/${id}`, { status });
      setContacts((current) => current.map((contact) =>
        (contact._id || contact.id) === id ? { ...contact, status } : contact,
      ));
    } catch (error) {
      console.error("Error updating status:", error);
      alert("Failed to update status");
    } finally {
      setStatusLoading(false);
    }
  };

  const handleQuickFilterChange = (event) => {
    const { name, value } = event.target;
    setQuickFilters((current) => ({ ...current, [name]: value }));
    setPagination((current) => ({ ...current, page: 1 }));
  };

  const resetFilters = () => {
    setSearch("");
    setQuickFilters(QUICK_FILTER_INITIALS);
    setPagination((current) => ({ ...current, page: 1 }));
  };

  const handleExport = async (filters) => {
    try {
      setExporting(true);
      const { blob, filename } = await exportContactsService(cleanParams(filters));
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
      console.error("Error exporting contacts:", error);
      alert("Unable to export contact messages");
    } finally {
      setExporting(false);
    }
  };

  const getStatusColor = (status) => {
    if (status === "NEW") return "bg-blue-100 text-blue-700";
    if (status === "IN_PROGRESS") return "bg-yellow-100 text-yellow-700";
    if (status === "RESOLVED") return "bg-green-100 text-green-700";
    return "bg-gray-100 text-gray-700";
  };

  return (
    <div className="pb-24">
      <PageHeader
        title="Contact Messages"
        description="Manage customer contact enquiries"
      />

      <div className="mb-4 rounded-lg border border-slate-200 bg-white px-3 py-3 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
          <div className="min-w-0 lg:w-72 lg:flex-none">
            <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">Search</span>
            <SearchInput
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPagination((current) => ({ ...current, page: 1 }));
              }}
              placeholder="Name, phone, message"
              size="sm"
              className="text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
            />
          </div>
          <div className="grid min-w-0 flex-1 grid-cols-2 gap-2 md:grid-cols-3">
            <FilterSelect
              label="Status"
              name="status"
              value={quickFilters.status}
              onChange={handleQuickFilterChange}
              options={[
                { label: "New", value: "NEW" },
                { label: "In Progress", value: "IN_PROGRESS" },
                { label: "Resolved", value: "RESOLVED" },
              ]}
            />
          </div>
                          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-none">
            <Button type="button" variant="secondary" onClick={resetFilters} className="h-9 gap-1.5 rounded-md px-3 text-xs">
              <FiRefreshCw /> Reset
            </Button>
            <Button type="button" onClick={() => setShowExportModal(true)} className="h-9 gap-1.5 rounded-md px-3 text-xs">
              <FiDownload /> Export
            </Button>
          </div>
        </div>
      </div>

      <div className="rounded-xl bg-white p-6">
        <Table
          loading={loading}
          data={contacts}
          sortBy={sort.sortBy}
          sortOrder={sort.sortOrder}
          onSort={handleSort}
          rowOffset={(pagination.page - 1) * pagination.limit}
          columns={[
            { key: "name", label: "Name", sortable: true },
            { key: "phoneNumber", label: "Contact", sortable: true },
                        {
              key: "message",
              label: "Message",
              render: (row) => {
                const isLong = (row.message || "").length > 80;
                const preview = isLong ? `${row.message.slice(0, 80)}...` : row.message;
                return (
                  <div className="max-w-[400px] break-words">
                    {preview}
                    {isLong && (
                      <button
                        type="button"
                        onClick={() => setSelectedMessage(row)}
                        className="ml-1 font-medium text-red-600 hover:underline"
                      >
                        View full
                      </button>
                    )}
                  </div>
                );
              },
            },
            {
              key: "status",
              label: "Status",
              sortable: true,
              render: (row) => (
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusColor(row.status)}`}>
                  {row.status || "NEW"}
                </span>
              ),
            },
            {
              key: "date",
              label: "Date",
              sortable: true,
              render: (row) => new Date(row.createdAt).toLocaleString(),
            },
            {
              key: "actions",
              label: "Actions",
              render: (row) => (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleStatusChange(row._id || row.id, "IN_PROGRESS")}
                    disabled={statusLoading}
                    className="rounded-xl bg-yellow-100 px-4 py-2 font-medium text-yellow-700 disabled:opacity-50"
                  >
                    Pending
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStatusChange(row._id || row.id, "RESOLVED")}
                    disabled={statusLoading}
                    className="rounded-xl bg-green-100 px-4 py-2 font-medium text-green-700 disabled:opacity-50"
                  >
                    Resolved
                  </button>
                </div>
              ),
            },
          ]}
        />
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-gray-200 bg-white px-6 py-3 lg:left-64">
        <Pagination
          {...pagination}
          onPageChange={(page) => setPagination((current) => ({ ...current, page }))}
          onLimitChange={(limit) => setPagination((current) => ({ ...current, page: 1, limit }))}
        />
      </div>

      {selectedMessage && (
        <Modal open={!!selectedMessage} onClose={() => setSelectedMessage(null)}>
          <div className="space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-xl font-semibold">{selectedMessage.name}</h2>
                <p className="text-sm text-gray-500">{selectedMessage.phoneNumber}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMessage(null)}
                className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100"
                aria-label="Close"
              >
                <FiX size={20} />
              </button>
            </div>

            <p className="whitespace-pre-wrap break-words text-gray-700">
              {selectedMessage.message}
            </p>
          </div>
        </Modal>
      )}

      {showExportModal ? (
        <ContactExportModal
          open={showExportModal}
          onClose={() => setShowExportModal(false)}
          onExport={handleExport}
          exporting={exporting}
          quickFilters={quickFilters}
          search={search}
        />
      ) : null}
    </div>
  );
};

export default ContactManagement;
