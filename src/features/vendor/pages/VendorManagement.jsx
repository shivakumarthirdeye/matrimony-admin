import { useCallback, useEffect, useState } from "react";
import { BiEdit } from "react-icons/bi";
import { FiEye } from "react-icons/fi";
import { FiDownload, FiRefreshCw } from "react-icons/fi";
import { MdOutlineDeleteForever } from "react-icons/md";
import { useNavigate } from "react-router-dom";

import PageHeader from "../../../components/common/PageHeader";
import Table from "../../../components/ui/Table";
import Pagination from "../../../components/ui/Pagination";
import SearchInput from "../../../components/ui/SearchInput";
import Button from "../../../components/ui/Button.jsx";
import Modal from "../../../components/ui/Modal.jsx";
import VendorExportModal from "../components/VendorExportModal.jsx";
import { formatPhone } from "../../../utils/formatPhone";
import { resolveMediaUrl } from "../../../utils/resolveMediaUrl";
import { deleteVendor, exportVendors, getAllVendors } from "../vendorServices.js";

const VENDOR_CATEGORY_OPTIONS = [
  "Photography",
  "Beautician",
  "Wedding Services",
  "Catering",
  "Wedding Planner",
  "Marriage Hall",
];

const QUICK_FILTER_INITIALS = {
  serviceCategory: "",
  isActive: "",
};

const cleanParams = (params = {}) =>
  Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== "" && value !== null && value !== undefined),
  );

const toOptions = (values = []) => values.map((value) => ({ label: value, value }));

const FilterSelect = ({ label, name, value, onChange, options = [], placeholder = "All" }) => (
  <label className="min-w-0">
    <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">{label}</span>
    <select
      name={name}
      value={value}
      onChange={onChange}
      className="h-9 w-full min-w-0 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
    >
      <option value="">{placeholder}</option>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  </label>
);

const exportCsv = (vendors) => {
  const headers = ["Vendor Name", "Service Category", "Location", "Contact Number"];
  const rows = vendors.map((row) => [
    row.vendorName || "-",
    row.serviceCategory || "-",
    row.location || "-",
    row.contactNumber || "-",
  ]);

  const csvContent = [headers, ...rows]
    .map((line) => line.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","))
    .join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `vendors-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};

const VendorManagement = () => {
  const navigate = useNavigate();

  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [deleteData, setDeleteData] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [search, setSearch] = useState("");
  const [quickFilters, setQuickFilters] = useState(QUICK_FILTER_INITIALS);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 0 });
  const [sort, setSort] = useState({ sortBy: "vendorName", sortOrder: "asc" });

  const fetchVendors = useCallback(async () => {
    try {
      setLoading(true);

      const res = await getAllVendors({
        page: pagination.page,
        limit: pagination.limit,
        search: search.trim(),
        ...sort,
        ...cleanParams(quickFilters),
      });

      setVendors(res?.data?.vendors || []);
      setPagination((current) => ({ ...current, ...(res?.data?.meta || {}) }));
    } catch (error) {
      console.log(error);
      setVendors([]);
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.limit, search, sort, quickFilters]);

  useEffect(() => {
    const timer = window.setTimeout(fetchVendors, search ? 350 : 0);
    return () => window.clearTimeout(timer);
  }, [fetchVendors, search]);

  const handleSort = (sortBy) => {
    setSort((current) => ({
      sortBy,
      sortOrder: current.sortBy === sortBy && current.sortOrder === "asc" ? "desc" : "asc",
    }));
    setPagination((current) => ({ ...current, page: 1 }));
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
      const { blob, filename } = await exportVendors(cleanParams(filters));
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setShowExportModal(false);
    } finally {
      setExporting(false);
    }
  };

  const handleDelete = (id) => {
    const selectedVendor = vendors.find((vendor) => vendor._id === id);

    if (selectedVendor) {
      setDeleteData(selectedVendor);
      setShowDeleteModal(true);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteData?._id) return;

    try {
      setDeleteLoading(true);

      await deleteVendor(deleteData._id);

      setShowDeleteModal(false);
      setDeleteData(null);

      await fetchVendors();
    } catch (error) {
      console.log(error);
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="pb-24">
      <PageHeader
        title="Vendor Management"
        description="Manage vendors and their details"
        actions={[
          {
            label: "Export as CSV",
            icon: "download",
            variant: "secondary",
            onClick: () => exportCsv(vendors),
          },
          {
            label: "Add Vendor",
            icon: "plus",
            onClick: () => navigate("/vendors/add"),
          },
        ]}
      />

        {/* <div className="mb-4 rounded-lg border border-slate-200 bg-white px-3 py-3 shadow-sm">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
            <div className="min-w-0 lg:w-72 lg:flex-none">
              <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">Search</span>
              <SearchInput
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPagination((current) => ({ ...current, page: 1 }));
                }}
                placeholder="Name, location, contact"
                size="sm"
                className="text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
              />
            </div>

            <div className="grid min-w-0 flex-1 grid-cols-2 gap-2 md:grid-cols-3">
              <FilterSelect
                label="Category"
                name="serviceCategory"
                value={quickFilters.serviceCategory}
                onChange={handleQuickFilterChange}
                options={toOptions(VENDOR_CATEGORY_OPTIONS)}
              />
              <FilterSelect
                label="Status"
                name="isActive"
                value={quickFilters.isActive}
                onChange={handleQuickFilterChange}
                options={[
                  { label: "Active", value: "true" },
                  { label: "Inactive", value: "false" },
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
        </div> */}

        <Table
          loading={loading}
          columns={[
            {
              key: "image",
              label: "Image",
              render: (row) => (
                row?.image?.url ? (
                  <img
                    src={resolveMediaUrl(row.image.url)}
                    alt={row.vendorName}
                    className="h-12 w-12 rounded-lg object-cover border"
                  />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg border bg-gray-50 text-xs text-gray-400">
                    No Img
                  </div>
                )
              ),
            },
            {
              key: "vendorName",
              label: "Vendor Name",
              render: (row) => (
                <span className="font-medium text-gray-900">
                  {row.vendorName || "-"}
                </span>
              ),
            },
            {
              key: "serviceCategory",
              label: "Service Category",
              render: (row) => row.serviceCategory || "-",
            },
            {
              key: "location",
              label: "Location",
              render: (row) => row.location || "-",
            },
            {
              key: "contactNumber",
              label: "Contact Number",
              render: (row) => formatPhone(row.contactNumber),
            },
                        {
              key: "actions",
              label: "Actions",
              render: (row) => (
                <div className="flex items-center gap-2">
                                    <Button
                    size="sm"
                    onClick={() => navigate(`/vendors/edit/${row._id}`)}
                  >
                    <FiEye />
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => navigate(`/vendors/edit/${row._id}`)}
                  >
                    <BiEdit />
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => handleDelete(row._id)}
                  >
                    <MdOutlineDeleteForever />
                  </Button>
                </div>
              ),
            },
          ]}
          data={vendors}
          rowOffset={(pagination.page - 1) * pagination.limit}
        />

      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-gray-200 bg-white px-6 py-3 lg:left-64">
        <Pagination
          {...pagination}
          onPageChange={(page) => setPagination((current) => ({ ...current, page }))}
          onLimitChange={(limit) => setPagination((current) => ({ ...current, page: 1, limit }))}
        />
      </div>

      {showDeleteModal && (
        <Modal
          open={showDeleteModal}
          onClose={() => {
            setShowDeleteModal(false);
            setDeleteData(null);
          }}
        >
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-gray-900">
              Confirm Delete
            </h2>

            <p className="text-gray-600">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-gray-900">
                {deleteData?.vendorName}
              </span>
              ?
            </p>

            <div className="flex justify-end gap-3">
              <Button
                variant="secondary"
                onClick={() => {
                  setShowDeleteModal(false);
                  setDeleteData(null);
                }}
                disabled={deleteLoading}
              >
                Cancel
              </Button>

              <Button
                variant="danger"
                onClick={handleConfirmDelete}
                disabled={deleteLoading}
              >
                {deleteLoading ? "Deleting..." : "Delete"}
              </Button>
            </div>
          </div>
        </Modal>
      )}
      {showExportModal && (
        <VendorExportModal
          open={showExportModal}
          onClose={() => setShowExportModal(false)}
          onExport={handleExport}
          exporting={exporting}
          quickFilters={quickFilters}
          search={search}
        />
      )}
    </div>
  );
};

export default VendorManagement;
