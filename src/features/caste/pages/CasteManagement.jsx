import { useCallback, useEffect, useState } from "react";
import PageHeader from "../../../components/common/PageHeader";
import { deleteCaste, exportCastes, getAllCastes } from "../casteService.js";
import CasteForm from "../component/CasteForm";
import CasteExportModal from "../component/CasteExportModal";
import Table from "../../../components/ui/Table";
import Pagination from "../../../components/ui/Pagination";
import SearchInput from "../../../components/ui/SearchInput";
import Button from "../../../components/ui/Button.jsx";
import Modal from "../../../components/ui/Modal.jsx";
import { BiEdit } from "react-icons/bi";
import { FiDownload, FiRefreshCw } from "react-icons/fi";
import { MdOutlineDeleteForever } from "react-icons/md";
import { RELIGIONS } from "../../../constants/religions.js";

const QUICK_FILTER_INITIALS = {
  religion: "",
  isActive: "",
};

const cleanParams = (params = {}) =>
  Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== "" && value !== null && value !== undefined,
    ),
  );

const toOptions = (values = []) =>
  values.map((value) => ({ label: value, value }));

const FilterSelect = ({
  label,
  name,
  value,
  onChange,
  options = [],
  placeholder = "All",
}) => (
  <label className="min-w-0">
    <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
      {label}
    </span>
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

const CasteManagement = () => {
  const [showCasteForm, setShowCasteForm] = useState(false);
  const [showSubCasteForm, setShowSubCasteForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [editData, setEditData] = useState(null);
  const [deleteData, setDeleteData] = useState(null);

  const [castes, setCastes] = useState([]);
  const [subCasteModalRow, setSubCasteModalRow] = useState(null);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [search, setSearch] = useState("");
  const [quickFilters, setQuickFilters] = useState(QUICK_FILTER_INITIALS);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });
  const [sort, setSort] = useState({ sortBy: "casteName", sortOrder: "asc" });

  const fetchCastes = useCallback(async () => {
    try {
      setLoading(true);
      const res = await getAllCastes({
        page: pagination.page,
        limit: pagination.limit,
        search: search.trim(),
        ...sort,
        ...cleanParams(quickFilters),
      });
      setCastes(res?.data?.castes || []);
      setPagination((current) => ({
        ...current,
        ...(res?.data?.pagination || {}),
      }));
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.limit, search, sort, quickFilters]);

  useEffect(() => {
    const timer = window.setTimeout(fetchCastes, search ? 350 : 0);
    return () => window.clearTimeout(timer);
  }, [fetchCastes, search]);

  const handleSort = (sortBy) => {
    setSort((current) => ({
      sortBy,
      sortOrder:
        current.sortBy === sortBy && current.sortOrder === "asc"
          ? "desc"
          : "asc",
    }));
    setPagination((current) => ({ ...current, page: 1 }));
  };

  const handleEdit = (row) => {
    if (row) {
      setEditData(row);
      setShowEditForm(true);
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
      const { blob, filename } = await exportCastes(cleanParams(filters));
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

  const handleConfirmDelete = async () => {
    try {
      await deleteCaste(deleteData._id);

      setShowDeleteModal(false);

      await fetchCastes();
    } catch (error) {
      console.log(error);
    }
  };

  const handleDelete = (id) => {
    const casteData = castes.find((caste) => caste._id === id);

    if (casteData) {
      setDeleteData(casteData);
      setShowDeleteModal(true);
    }
  };

  return (
    <div className="pb-24">
      <PageHeader
        title="Caste Management"
        description="Manage caste and sub caste"
        actions={[
          {
            label: "Add Caste",
            icon: "plus",
            onClick: () => setShowCasteForm(true),
          },
          {
            label: "Add Sub-Caste",
            icon: "plus",
            variant: "secondary",
            onClick: () => setShowSubCasteForm(true),
          },
        ]}
      />

      {false && (
        <div className="mb-4 rounded-lg border border-slate-200 bg-white px-3 py-3 shadow-sm">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
            <div className="min-w-0 lg:w-72 lg:flex-none">
              <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Search
              </span>
              <SearchInput
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPagination((current) => ({ ...current, page: 1 }));
                }}
                placeholder="Caste or sub-caste"
                size="sm"
                className="text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
              />
            </div>

            <div className="grid min-w-0 flex-1 grid-cols-2 gap-2 md:grid-cols-3">
              <FilterSelect
                label="Religion"
                name="religion"
                value={quickFilters.religion}
                onChange={handleQuickFilterChange}
                options={toOptions(RELIGIONS)}
              />
              {false && (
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
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-none">
              <Button
                type="button"
                variant="secondary"
                onClick={resetFilters}
                className="h-9 gap-1.5 rounded-md px-3 text-xs"
              >
                <FiRefreshCw /> Reset
              </Button>
              <Button
                type="button"
                onClick={() => setShowExportModal(true)}
                className="h-9 gap-1.5 rounded-md px-3 text-xs"
              >
                <FiDownload /> Export
              </Button>
            </div>
          </div>
        </div>
      )}

      {showCasteForm && (
        <CasteForm
          onClose={() => setShowCasteForm(false)}
          onSuccess={() => {
            setShowCasteForm(false);
            fetchCastes();
          }}
        />
      )}

      {showSubCasteForm && (
        <CasteForm
          castes={castes}
          onClose={() => setShowSubCasteForm(false)}
          onSuccess={() => {
            setShowSubCasteForm(false);
            fetchCastes();
          }}
        />
      )}

      {showEditForm && (
        <CasteForm
          data={editData}
          onClose={() => setShowEditForm(false)}
          onSuccess={() => {
            setShowEditForm(false);
            fetchCastes();
          }}
        />
      )}

      <Table
        columns={[
          {
            key: "casteName",
            label: "Caste Name",
            sortable: true,
          },
          {
            key: "subCastes",
            label: "Sub Castes",
            render: (row) => {
              const visible = row.subCastes.slice(0, 3);
              const remaining = row.subCastes.length - visible.length;
              return (
                <span>
                  {visible.join(", ")}
                  {remaining > 0 && (
                    <button
                      type="button"
                      onClick={() => setSubCasteModalRow(row)}
                      className="ml-1 font-medium text-red-600 hover:underline"
                    >
                      +{remaining} more
                    </button>
                  )}
                </span>
              );
                       },
          },
          {
            key: "isActive",
            label: "Status",
            render: (row) => (
              <span
                className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  row.isActive
                    ? "bg-green-100 text-green-700"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {row.isActive ? "Active" : "Inactive"}
              </span>
            ),
          },
          {
            key: "actions",
            label: "Actions",
            render: (row) => (
              <div className="flex gap-2">
                <Button size="sm" onClick={() => handleEdit(row)}>
                  <BiEdit />
                </Button>

                <Button onClick={() => handleDelete(row._id)}>
                  <MdOutlineDeleteForever />
                </Button>
              </div>
            ),
          },
        ]}
        data={castes}
        loading={loading}
        sortBy={sort.sortBy}
        sortOrder={sort.sortOrder}
        onSort={handleSort}
        rowOffset={(pagination.page - 1) * pagination.limit}
      />

      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-gray-200 bg-white px-6 py-3 lg:left-64">
        <Pagination
          {...pagination}
          onPageChange={(page) =>
            setPagination((current) => ({ ...current, page }))
          }
          onLimitChange={(limit) =>
            setPagination((current) => ({ ...current, page: 1, limit }))
          }
        />
      </div>

      {/* Delete Modal */}
      {showDeleteModal && (
        <Modal open={showDeleteModal} onClose={() => setShowDeleteModal(false)}>
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Confirm Delete</h2>

            <p className="text-gray-600">
              Are you sure you want to delete
              <span className="font-semibold"> {deleteData?.casteName}</span>?
            </p>

            <div className="flex justify-end gap-3">
              <Button
                variant="secondary"
                onClick={() => setShowDeleteModal(false)}
              >
                Cancel
              </Button>

              <Button variant="danger" onClick={handleConfirmDelete}>
                Delete
              </Button>
            </div>
          </div>
        </Modal>
      )}
      {subCasteModalRow && (
        <Modal
          open={!!subCasteModalRow}
          onClose={() => setSubCasteModalRow(null)}
        >
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">
              {subCasteModalRow.casteName} — Sub Castes
            </h2>
            <div className="flex flex-wrap gap-2">
              {subCasteModalRow.subCastes.map((sub) => (
                <span
                  key={sub}
                  className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700"
                >
                  {sub}
                </span>
              ))}
            </div>
            <div className="flex justify-end">
              <Button
                variant="secondary"
                onClick={() => setSubCasteModalRow(null)}
              >
                Close
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {showExportModal && (
        <CasteExportModal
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

export default CasteManagement;
