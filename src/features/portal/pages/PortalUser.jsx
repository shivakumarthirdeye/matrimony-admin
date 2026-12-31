import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BiEdit } from "react-icons/bi";
import { FiBarChart2, FiDownload, FiEye, FiKey, FiRefreshCw } from "react-icons/fi";
import toast from "react-hot-toast";
import { MdOutlineDeleteForever } from "react-icons/md";

import PageHeader from "../../../components/common/PageHeader";
import SearchInput from "../../../components/ui/SearchInput";
import Button from "../../../components/ui/Button";
import Table from "../../../components/ui/Table";
import Pagination from "../../../components/ui/Pagination";
import CreatePortalUserModal from "../components/CreatePortalUserModal";
import PortalUserExportModal from "../components/PortalUserExportModal";
import ResetPortalPasswordModal from "../components/ResetPortalPasswordModal";
import SourcingReportModal from "../components/SourcingReportModal";
import Modal from "../../../components/ui/Modal.jsx";

import {
  getAllPortalUsers,
  exportPortalUsers,
  createPortalUser,
  updatePortalUser,
  deletePortalUser,
  activatePortalUser,
  deactivatePortalUser,
  resetPortalUserPassword,
} from "../portalService.js";

// Super Admin can reset passwords for these roles only (admins change their
// own password from their profile).
const PASSWORD_RESET_ROLES = new Set(["RELATIONSHIP_MANAGER", "SALES_CONSULTANT", "BUSINESS_ASSOCIATE"]);

const roleLabel = {
  ADMIN: "Admin",
  RELATIONSHIP_MANAGER: "Relationship Manager",
  SALES_CONSULTANT: "Business Development Manager (BDM)",
  BUSINESS_ASSOCIATE: "Business Associate",
};
const roleOptions = [
  { label: "Admin", value: "ADMIN" },
  { label: "Relationship Manager", value: "RELATIONSHIP_MANAGER" },
  { label: "Business Development Manager (BDM)", value: "SALES_CONSULTANT" },
  { label: "Business Associate", value: "BUSINESS_ASSOCIATE" },
];
const QUICK_FILTER_INITIALS = { role: "", isActive: "" };
const cleanParams = (params = {}) =>
  Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== "" && value !== null && value !== undefined,
    ),
  );
const FilterSelect = ({ label, name, value, onChange, options = [] }) => (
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
      <option value="">All</option>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  </label>
);

const PortalUsers = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [editUser, setEditUser] = useState(null);
    const [statusChangeUser, setStatusChangeUser] = useState(null);
  const [deleteUser, setDeleteUser] = useState(null);
  const [resetPasswordUser, setResetPasswordUser] = useState(null);
  const [resettingPassword, setResettingPassword] = useState(false);
  const [showSourcingReport, setShowSourcingReport] = useState(false);
  const [formError, setFormError] = useState("");
  const [portalUsers, setPortalUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [quickFilters, setQuickFilters] = useState(QUICK_FILTER_INITIALS);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });
  const [sort, setSort] = useState({ sortBy: "name", sortOrder: "asc" });

  const loadPortalUsers = useCallback(async () => {
    const res = await getAllPortalUsers({
      page: pagination.page,
      limit: pagination.limit,
      search: search.trim(),
      ...sort,
      ...cleanParams(quickFilters),
    });
    setPortalUsers(res?.data || []);
    setPagination((current) => ({ ...current, ...(res?.meta || {}) }));
  }, [pagination.page, pagination.limit, search, sort, quickFilters]);

  useEffect(() => {
    let ignore = false;

    const init = async () => {
      try {
        setLoading(true);

        await loadPortalUsers();
      } catch (error) {
        if (!ignore) {
          alert(
            error?.response?.data?.message || "Failed to fetch portal users",
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    const timer = window.setTimeout(init, search ? 350 : 0);

    return () => {
      ignore = true;
      window.clearTimeout(timer);
    };
  }, [loadPortalUsers, search]);

  const refreshPortalUsers = async ({ silent = false } = {}) => {
    try {
      if (!silent) setLoading(true);
      await loadPortalUsers();
    } catch (error) {
      alert(error?.response?.data?.message || "Failed to refresh portal users");
    } finally {
      if (!silent) setLoading(false);
    }
  };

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

    const handleCreateOpen = () => {
    setEditUser(null);
    setFormError("");
    setModalOpen(true);
  };

  const handleEdit = (row) => {
    setEditUser(row);
    setFormError("");
    setModalOpen(true);
  };

  const handleModalClose = () => {
    setModalOpen(false);
    setEditUser(null);
    setFormError("");
  };
    const handleModalSubmit = async (payload, id) => {
    try {
      setActionLoading(true);
      setFormError("");

      if (id) {
        await updatePortalUser(id, payload);
      } else {
        await createPortalUser(payload);
      }

      await refreshPortalUsers({ silent: true });
      handleModalClose();
    } catch (error) {
      setFormError(error?.response?.data?.message || "Failed to save portal user");
      throw error;
    } finally {
      setActionLoading(false);
    }
  };

  // Errors are shown inside the reset window, so rethrow them.
  const handleResetPassword = async (password) => {
    if (!resetPasswordUser) return;
    try {
      setResettingPassword(true);
      await resetPortalUserPassword(resetPasswordUser._id, { password });
      toast.success(`Password reset. The new password has been emailed to ${resetPasswordUser.email}.`);
      setResetPasswordUser(null);
    } finally {
      setResettingPassword(false);
    }
  };

  const handleDelete = (row) => {
    setDeleteUser(row);
  };

  const handleConfirmDelete = async () => {
    if (!deleteUser) return;

    try {
      setActionLoading(true);
      await deletePortalUser(deleteUser._id);
      await refreshPortalUsers({ silent: true });
      setDeleteUser(null);
    } catch (error) {
      alert(error?.response?.data?.message || "Failed to delete user");
    } finally {
      setActionLoading(false);
    }
  };

  const handleStatusChange = (row) => {
    setStatusChangeUser(row);
  };

  const handleConfirmStatusChange = async () => {
    const row = statusChangeUser;
    if (!row) return;

    try {
      setActionLoading(true);

      if (row.isActive) {
        await deactivatePortalUser(row._id);
      } else {
        await activatePortalUser(row._id);
      }

      await refreshPortalUsers({ silent: true });
      setStatusChangeUser(null);
    } catch (error) {
      alert(error?.response?.data?.message || "Failed to update status");
    } finally {
      setActionLoading(false);
    }
  };

  const resetFilters = () => {
    setSearch("");
    setQuickFilters(QUICK_FILTER_INITIALS);
    setPagination((current) => ({ ...current, page: 1 }));
  };

  const handleExport = async (filters) => {
    try {
      setExporting(true);
      const { blob, filename } = await exportPortalUsers(cleanParams(filters));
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

  return (
    <div className="pb-24">
      <PageHeader
        title="Portal Users"
        description="Manage admins, relationship managers, and sales consultants"
      />

      <div className="mb-4 rounded-lg border border-slate-200 bg-white px-3 py-3 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
          <div className="min-w-0 lg:w-72 lg:flex-none">
            <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Search
            </span>
            <SearchInput
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPagination((current) => ({ ...current, page: 1 }));
              }}
              placeholder="Name, email, phone"
              size="sm"
              className="text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
            />
          </div>
          <div className="grid min-w-0 flex-1 grid-cols-2 gap-2 md:grid-cols-3">
            <FilterSelect
              label="Role"
              name="role"
              value={quickFilters.role}
              onChange={(event) => {
                setQuickFilters((current) => ({
                  ...current,
                  role: event.target.value,
                }));
                setPagination((current) => ({ ...current, page: 1 }));
              }}
              options={roleOptions}
            />
            <FilterSelect
              label="Status"
              name="isActive"
              value={quickFilters.isActive}
              onChange={(event) => {
                setQuickFilters((current) => ({
                  ...current,
                  isActive: event.target.value,
                }));
                setPagination((current) => ({ ...current, page: 1 }));
              }}
              options={[
                { label: "Active", value: "true" },
                { label: "Inactive", value: "false" },
              ]}
            />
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
            <Button
              type="button"
              variant="secondary"
              onClick={() => setShowSourcingReport(true)}
              className="h-9 gap-1.5 rounded-md px-3 text-xs"
              title="Which user came from which source"
            >
              <FiBarChart2 /> Source Report
            </Button>
            <Button
              onClick={handleCreateOpen}
              className="h-9 rounded-md px-3 text-xs"
            >
              Add Portal User
            </Button>
          </div>
        </div>
      </div>

      <Table
        columns={[
          {
            key: "employeeCode",
            label: "Employee ID",
            render: (row) => row.employeeCode || "-",
          },
          {
            key: "name",
            label: "Name",
            sortable: true,
            render: (row) => row.name || "-",
          },
          {
            key: "email",
            label: "Email",
            sortable: true,
            render: (row) => row.email || "-",
          },
          {
            key: "phone",
            label: "Phone",
            sortable: true,
            render: (row) => row.phone || "-",
          },
          {
            key: "role",
            label: "Role",
            sortable: true,
            render: (row) => roleLabel[row.role] || row.role || "-",
          },
          {
            key: "status",
            label: "Status",
            sortable: true,
            render: (row) => (
              <span
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  row.isActive
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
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
              <div className="flex items-center gap-2">
                <Button size="sm" onClick={() => navigate(`/rm-management/${row._id}`)}>
                  <FiEye />
                </Button>

                <Button size="sm" onClick={() => handleEdit(row)}>
                  <BiEdit />
                </Button>

                {PASSWORD_RESET_ROLES.has(row.role) ? (
                  <Button size="sm" onClick={() => setResetPasswordUser(row)} title="Reset password" aria-label="Reset password">
                    <FiKey />
                  </Button>
                ) : null}

                <Button size="sm" onClick={() => handleStatusChange(row)}>
                  {row.isActive ? "Deactivate" : "Activate"}
                </Button>

                <Button size="sm" onClick={() => handleDelete(row)}>
                  <MdOutlineDeleteForever />
                </Button>
              </div>
            ),
          },
        ]}
        data={portalUsers}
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

            {modalOpen && (
        <CreatePortalUserModal
          key={editUser?._id || "create"}
          open={modalOpen}
          onClose={handleModalClose}
          editUser={editUser}
          loading={actionLoading}
          error={formError}
          onSubmit={handleModalSubmit}
        />
      )}
      {statusChangeUser && (
        <Modal
          open={!!statusChangeUser}
          onClose={() => {
            if (!actionLoading) setStatusChangeUser(null);
          }}
        >
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">
              {statusChangeUser.isActive ? "Deactivate" : "Activate"} Portal
              User
            </h2>

            <p className="text-gray-600">
              Are you sure you want to{" "}
              {statusChangeUser.isActive ? "deactivate" : "activate"}{" "}
              <span className="font-semibold">{statusChangeUser.name}</span>?
            </p>

            <div className="flex justify-end gap-3">
              <Button
                variant="secondary"
                onClick={() => setStatusChangeUser(null)}
                disabled={actionLoading}
              >
                Cancel
              </Button>

              <Button
                variant={statusChangeUser.isActive ? "danger" : "primary"}
                onClick={handleConfirmStatusChange}
                loading={actionLoading}
              >
                {statusChangeUser.isActive ? "Deactivate" : "Activate"}
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {deleteUser && (
        <Modal
          open={!!deleteUser}
          onClose={() => {
            if (!actionLoading) setDeleteUser(null);
          }}
        >
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Confirm Delete</h2>

            <p className="text-gray-600">
              Are you sure you want to delete{" "}
              <span className="font-semibold">{deleteUser.name}</span>?
            </p>

            <div className="flex justify-end gap-3">
              <Button
                variant="secondary"
                onClick={() => setDeleteUser(null)}
                disabled={actionLoading}
              >
                Cancel
              </Button>

              <Button
                variant="danger"
                onClick={handleConfirmDelete}
                loading={actionLoading}
              >
                Delete
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {showSourcingReport && (
        <SourcingReportModal open={showSourcingReport} onClose={() => setShowSourcingReport(false)} />
      )}

      {resetPasswordUser && (
        <ResetPortalPasswordModal
          user={resetPasswordUser}
          roleLabel={roleLabel[resetPasswordUser.role]}
          onClose={() => setResetPasswordUser(null)}
          onSubmit={handleResetPassword}
          loading={resettingPassword}
        />
      )}

      {showExportModal && (
        <PortalUserExportModal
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

export default PortalUsers;
