import { useCallback, useEffect, useState } from "react";
import PageHeader from "../../components/common/PageHeader";
import Table from "../../components/ui/Table";
import Button from "../../components/ui/Button";
import SearchInput from "../../components/ui/SearchInput";
import toast from "react-hot-toast";
import { FiRefreshCw } from "react-icons/fi";
import Modal from "../../components/ui/Modal";
import { actionChangeRequest, getChangeRequests } from "./changeRequestService";

const QUICK_FILTER_INITIALS = { status: "" };
const cleanParams = (params = {}) =>
  Object.fromEntries(Object.entries(params).filter(([, value]) => value !== "" && value !== null && value !== undefined));

const FIELD_LABELS = {
  firstName: "First Name",
  lastName: "Last Name",
  gender: "Gender",
  dob: "Date of Birth",
  maritalStatus: "Marital Status",
  height: "Height",
  religion: "Religion",
  subCaste: "Sub-Caste",
  caste: "Caste",
  weight: "Weight",
  rashi: "Rashi",
  nakshatra: "Nakshatra",
  address: "Address",
  employment: "Employment",
  lifestyle: "Lifestyle",
  hobbiesAndInterests: "Hobbies & Interests",
};

const formatAddressPart = (address) => {
  if (!address) return "";
  return [address.addressLine1, address.district, address.state || address.stateOrProvince, address.country]
    .filter(Boolean)
    .join(", ");
};

const formatEmployment = (employment) => {
  if (!employment) return "—";
  const parts = [
    employment.designation,
    employment.companyName || employment.typeOfBusiness,
    employment.employedType,
  ].filter(Boolean);
  return parts.length ? parts.join(" · ") : "—";
};

const formatLifestyle = (value) => {
  if (!value) return "—";
  const lifestyle = value.lifestyle || {};
  const health = value.healthDisclosure;
  const parts = [
    lifestyle.diet && `Diet: ${lifestyle.diet}`,
    lifestyle.smoking && `Smoking: ${lifestyle.smoking}`,
    lifestyle.drinking && `Drinking: ${lifestyle.drinking}`,
    health && `Health: ${health.hasCondition ? health.details || "Yes" : "None"}`,
  ].filter(Boolean);
  return parts.length ? parts.join(", ") : "—";
};

const formatFieldValue = (field, value) => {
  if (value === null || value === undefined || value === "") return "—";

  if (field === "height" && typeof value === "object") {
    const feet = value.feet ?? "-";
    const inches = value.inches ?? "-";
    return `${feet} ft ${inches} in`;
  }

  if (field === "weight" && typeof value === "object") {
    return value.value !== undefined ? `${value.value} ${value.units || "KG"}` : "—";
  }

  if (field === "dob") {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleDateString("en-IN");
  }

  if (field === "caste" && typeof value === "object") {
    return value.casteName || value._id || "—";
  }

  if (field === "address" && typeof value === "object") {
    const current = formatAddressPart(value.current);
    const permanent = formatAddressPart(value.permanent);
    if (current && permanent && current !== permanent) return `Current: ${current} | Permanent: ${permanent}`;
    return current || permanent || "—";
  }

  if (field === "employment" && typeof value === "object") {
    return formatEmployment(value);
  }

  if (field === "lifestyle" && typeof value === "object") {
    return formatLifestyle(value);
  }

  if (field === "hobbiesAndInterests" && Array.isArray(value)) {
    return value.length ? value.join(", ") : "—";
  }

  return String(value);
};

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
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  </label>
);

const ChangeRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [quickFilters, setQuickFilters] = useState(QUICK_FILTER_INITIALS);
  const [confirmAction, setConfirmAction] = useState(null);

  const fetchRequests = useCallback(async () => {
    try {
      setLoading(true);
      setRequests(await getChangeRequests({ search: search.trim(), ...cleanParams(quickFilters) }));
    } catch (error) {
      console.error("Error fetching change requests:", error);
      setRequests([]);
      toast.error(error.response?.data?.message || "Unable to load change requests");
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
      await actionChangeRequest(row.profileId, row.requestId, action);
      setRequests((prev) =>
        prev.map((r) =>
          r.requestId === row.requestId ? { ...r, status: action === "APPROVE" ? "APPROVED" : "REJECTED" } : r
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
      case "PENDING":
        return "bg-yellow-100 text-yellow-700";
      case "APPROVED":
        return "bg-green-100 text-green-700";
      case "REJECTED":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const resetFilters = () => {
    setSearch("");
    setQuickFilters(QUICK_FILTER_INITIALS);
  };

  return (
    <>
      <PageHeader
        title="Change Requests"
        description="Review and action profile field change requests"
        actions={[{ label: "Refresh", icon: "refresh", onClick: fetchRequests }]}
      />

      <div className="mb-4 rounded-lg border border-slate-200 bg-white px-3 py-3 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
          <div className="min-w-0 lg:w-72 lg:flex-none">
            <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">Search</span>
            <SearchInput
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Name, mobile, email"
              size="sm"
              className="text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
            />
          </div>
          <div className="grid min-w-0 flex-1 grid-cols-2 gap-2 md:grid-cols-3">
            <FilterSelect
              label="Status"
              name="status"
              value={quickFilters.status}
              onChange={(event) => setQuickFilters((current) => ({ ...current, status: event.target.value }))}
              options={[
                { label: "Pending", value: "PENDING" },
                { label: "Approved", value: "APPROVED" },
                { label: "Rejected", value: "REJECTED" },
              ]}
            />
          </div>
          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-none">
            <Button type="button" variant="secondary" onClick={resetFilters} className="h-9 gap-1.5 rounded-md px-3 text-xs">
              <FiRefreshCw /> Reset
            </Button>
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
              render: (row) => <div className="w-[140px] font-medium">{row.name || "Unknown"}</div>,
            },
            {
              key: "contact",
              label: "Contact",
              render: (row) => (
                <div className="w-[160px] text-sm text-gray-600">
                  <div>{row.mobile || "—"}</div>
                  <div className="break-words">{row.email || "—"}</div>
                </div>
              ),
            },
            {
              key: "field",
              label: "Field",
              render: (row) => <div className="w-[110px] font-medium">{FIELD_LABELS[row.field] || row.field}</div>,
            },
            {
              key: "currentValue",
              label: "Current Value",
              render: (row) => (
                <div className="max-w-[160px] text-sm text-gray-600">{formatFieldValue(row.field, row.currentValue)}</div>
              ),
            },
            {
              key: "requestedValue",
              label: "Requested Value",
              render: (row) => (
                <div className="max-w-[160px] text-sm font-medium text-slate-800">
                  {formatFieldValue(row.field, row.requestedValue)}
                </div>
              ),
            },
            {
              key: "status",
              label: "Status",
              className: "w-[110px] text-center",
              render: (row) => (
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusStyle(row.status)}`}>
                  {row.status}
                </span>
              ),
            },
            {
              key: "date",
              label: "Requested On",
              className: "w-[160px]",
              render: (row) => <span>{new Date(row.requestedAt).toLocaleString()}</span>,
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
              {confirmAction.action === "APPROVE" ? "Approve" : "Reject"} Change Request
            </h2>

            <p className="text-gray-600">
              Are you sure you want to {confirmAction.action === "APPROVE" ? "approve" : "reject"} the{" "}
              <span className="font-semibold">{FIELD_LABELS[confirmAction.row.field] || confirmAction.row.field}</span>{" "}
              change request from <span className="font-semibold">{confirmAction.row.name || "this user"}</span>?
            </p>

            {confirmAction.action === "APPROVE" ? (
              <div className="rounded-md bg-slate-50 p-3 text-sm">
                <div className="text-gray-500">
                  Current: <span className="text-gray-700">{formatFieldValue(confirmAction.row.field, confirmAction.row.currentValue)}</span>
                </div>
                <div className="text-gray-500">
                  New: <span className="font-semibold text-gray-800">{formatFieldValue(confirmAction.row.field, confirmAction.row.requestedValue)}</span>
                </div>
              </div>
            ) : null}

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
    </>
  );
};

export default ChangeRequests;