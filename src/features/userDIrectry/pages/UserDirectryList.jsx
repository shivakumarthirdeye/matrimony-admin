import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { BiEdit } from "react-icons/bi";
import { BsEye } from "react-icons/bs";
import {
  FiCalendar,
  FiDownload,
  FiRefreshCw,
  FiX,
} from "react-icons/fi";
import { useNavigate } from "react-router-dom";

import { getAllPortalUsers } from "../../portal/portalService";
import { canEditMemberProfile, LEAD_SOURCE_LABELS } from "../../../utils/portalAccess";
import SourcingReportModal from "../../portal/components/SourcingReportModal";

import Button from "../../../components/ui/Button";
import Pagination from "../../../components/ui/Pagination";
import SearchInput from "../../../components/ui/SearchInput";
import Table from "../../../components/ui/Table";
import PageHeader from "../../../components/common/PageHeader";

import { DESIGNATIONS } from "../../../constants/designations";
import { QUALIFICATIONS } from "../../../constants/qualifications";
import { RELIGIONS } from "../../../constants/religions";

import UserDirectoryExportModal from "../components/UserDirectoryExportModal";
import Modal from "../../../components/ui/Modal";

import {
  clearRecentlyUpdatedFlag,
  exportUsers,
  getAllUsers,
  getCastes,
  getRecentlyUpdatedCount,
} from "../userDirectryService";

/* =========================================================
   INITIAL FILTERS
========================================================= */

const QUICK_FILTER_INITIALS = {
  status: "",
  gender: "",
  religion: "",
  caste: "",
  verificationStatus: "",
  membershipType: "",
  recentlyUpdated: "",
  listedBySalesPersonId: "",
};

const STATUS_OPTIONS = ["PENDING", "ACTIVE", "REJECTED", "BLOCKED"];

const GENDER_OPTIONS = ["MALE", "FEMALE", "OTHER"];

const VERIFICATION_OPTIONS = [
  "NOT_SUBMITTED",
  "PENDING",
  "VERIFIED",
  "REJECTED",
];

const MEMBERSHIP_TYPE_OPTIONS = [
  "Free",
  "5 STAR Plan",
  "Silver",
  "Gold",
  "Diamond",
];

/* =========================================================
   HELPERS
========================================================= */

const toOptions = (values = []) =>
  values.map((value) => ({
    label: value,
    value,
  }));

const cleanParams = (params = {}) =>
  Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) =>
        value !== "" &&
        value !== null &&
        value !== undefined,
    ),
  );

/* =========================================================
   FILTER SELECT
========================================================= */

const FilterSelect = ({
  label,
  name,
  value,
  onChange,
  options = [],
  placeholder = "All",
  showDot = false,
}) => (
  <label className="min-w-0">
    <span className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500 max-sm:text-[10px]">
      {label}

      {showDot ? (
        <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
      ) : null}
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

/* =========================================================
   LAST ACTIVE DATE FILTER
========================================================= */

const LastActiveFilter = ({
  fromDate,
  toDate,
  onFromDateChange,
  onToDateChange,
  onApply,
  onClear,
}) => {
  const [open, setOpen] = useState(false);

  const hasDateRange = Boolean(fromDate || toDate);

  const displayValue = useMemo(() => {
    if (fromDate && toDate) {
      return `${fromDate} → ${toDate}`;
    }

    if (fromDate) {
      return `From ${fromDate}`;
    }

    if (toDate) {
      return `Until ${toDate}`;
    }

    return "All";
  }, [fromDate, toDate]);

  const handleApply = () => {
    if (!fromDate && !toDate) {
      onClear();
      setOpen(false);
      return;
    }

    if (fromDate && toDate && fromDate > toDate) {
      alert("From Date cannot be after To Date.");
      return;
    }

    onApply();
    setOpen(false);
  };

  const handleClear = () => {
    onClear();
    setOpen(false);
  };

  return (
    <div className="relative min-w-0">
      <span className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500 max-sm:text-[10px]">
        Last Active

        {hasDateRange ? (
          <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
        ) : null}
      </span>

      {/* Trigger */}
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className={`flex h-9 w-full min-w-0 items-center justify-between gap-2 rounded-md border bg-white px-2.5 text-xs font-medium outline-none transition ${
          hasDateRange
            ? "border-red-300 text-slate-800"
            : "border-slate-200 text-slate-700"
        } hover:border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-100`}
      >
        <span className="flex min-w-0 items-center gap-2">
          <FiCalendar className="shrink-0 text-slate-500" />

          <span className="truncate">{displayValue}</span>
        </span>

        <span className="shrink-0 text-slate-400">
          {open ? "▲" : "▼"}
        </span>
      </button>

      {/* Date Range Popup */}
      {open ? (
        <div
          className="fixed inset-0 z-40 bg-slate-950/30 sm:hidden"
          onClick={() => setOpen(false)}
          aria-hidden="true"
        />
      ) : null}

      {open ? (
        <div className="absolute left-0 top-[calc(100%+8px)] z-50 w-[320px] rounded-lg border border-slate-200 bg-white p-4 shadow-xl max-sm:fixed max-sm:inset-x-3 max-sm:top-1/2 max-sm:w-auto max-sm:-translate-y-1/2 max-sm:shadow-2xl">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-800">
                Last Active
              </h3>

              <p className="mt-0.5 text-[11px] text-slate-500">
                Select the activity date range
              </p>
            </div>

            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-md p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
              <FiX size={16} />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* From Date */}
            <label>
              <span className="mb-1.5 block text-xs font-semibold text-slate-600">
                From Date
              </span>

              <input
                type="date"
                value={fromDate}
                onChange={(event) =>
                  onFromDateChange(event.target.value)
                }
                className="h-9 w-full rounded-md border border-slate-200 bg-white px-2 text-xs text-slate-700 outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
              />
            </label>

            {/* To Date */}
            <label>
              <span className="mb-1.5 block text-xs font-semibold text-slate-600">
                To Date
              </span>

              <input
                type="date"
                value={toDate}
                min={fromDate || undefined}
                onChange={(event) =>
                  onToDateChange(event.target.value)
                }
                className="h-9 w-full rounded-md border border-slate-200 bg-white px-2 text-xs text-slate-700 outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
              />
            </label>
          </div>

          {/* Selected range */}
          {hasDateRange ? (
            <div className="mt-3 rounded-md bg-slate-50 px-3 py-2">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                Selected Range
              </p>

              <p className="mt-1 text-xs font-medium text-slate-700">
                {fromDate || "Any"}{" "}
                <span className="mx-1 text-slate-400">→</span>{" "}
                {toDate || "Any"}
              </p>
            </div>
          ) : null}

          {/* Actions */}
          <div className="mt-4 flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={handleClear}
              className="h-8 rounded-md px-3 text-xs"
            >
              Clear
            </Button>

            <Button
              type="button"
              onClick={handleApply}
              className="h-8 rounded-md px-3 text-xs"
            >
              Apply
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
};

/* =========================================================
   STATUS BADGE
========================================================= */

const statusBadgeClass = (status) => {
  if (status === "ACTIVE") {
    return "bg-green-100 text-green-700";
  }

  if (status === "PENDING") {
    return "bg-amber-100 text-amber-700";
  }

  return "bg-red-100 text-red-700";
};

/* =========================================================
   MAIN COMPONENT
========================================================= */

const UserDirectryList = () => {
  const { user: portalUser } = useSelector((state) => state.auth);

  const portalRole =
    portalUser?.role || localStorage.getItem("role");

  const isAdmin = portalRole === "ADMIN";

  const [search, setSearch] = useState("");
  const [showSourceReport, setShowSourceReport] = useState(false);

  const [quickFilters, setQuickFilters] = useState(
    QUICK_FILTER_INITIALS,
  );

  const [salesPersons, setSalesPersons] = useState([]);

  const [castes, setCastes] = useState([]);

  const [users, setUsers] = useState([]);

  const [loading, setLoading] = useState(false);

  const [exportOpen, setExportOpen] = useState(false);

  const [exporting, setExporting] = useState(false);

  /* =======================================================
     LAST ACTIVE STATE
  ======================================================= */

  const [lastActiveFrom, setLastActiveFrom] = useState("");

  const [lastActiveTo, setLastActiveTo] = useState("");

  /* =======================================================
     PAGINATION
  ======================================================= */

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });

  /* =======================================================
     SORT
  ======================================================= */

  const [sort, setSort] = useState({
    sortBy: "name",
    sortOrder: "asc",
  });

  const navigator = useNavigate();

  /* =======================================================
     VISIBLE CASTES
  ======================================================= */

  const visibleCastes = useMemo(() => {
    const items = quickFilters.religion
      ? castes.filter(
          (caste) =>
            caste.religion === quickFilters.religion,
        )
      : castes;

    return items.map((caste) => ({
      label: caste.casteName,
      value: caste._id,
    }));
  }, [castes, quickFilters.religion]);

  /* =======================================================
     LOAD CASTES
  ======================================================= */

  useEffect(() => {
    let ignore = false;

    getCastes()
      .then((data) => {
        if (!ignore) {
          setCastes(data?.castes || []);
        }
      })
      .catch(() => {
        if (!ignore) {
          setCastes([]);
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  /* =======================================================
     LOAD SALES PERSONS (Admin only)
  ======================================================= */

  useEffect(() => {
    if (!isAdmin) {
      return undefined;
    }

    let ignore = false;

    // BDMs and Business Associates (both can list profiles).
    Promise.all([
      getAllPortalUsers({ role: "SALES_CONSULTANT", sortBy: "name", sortOrder: "asc", limit: 1000 }),
      getAllPortalUsers({ role: "BUSINESS_ASSOCIATE", sortBy: "name", sortOrder: "asc", limit: 1000 }),
    ])
      .then(([bdms, associates]) => {
        if (!ignore) {
          setSalesPersons([...(bdms?.data || []), ...(associates?.data || [])]);
        }
      })
      .catch(() => {
        if (!ignore) {
          setSalesPersons([]);
        }
      });

    return () => {
      ignore = true;
    };
  }, [isAdmin]);

  const salesPersonOptions = useMemo(
    () =>
      salesPersons.map((person) => ({
        label: person.employeeCode ? `${person.name} (${person.employeeCode})` : person.name,
        value: person._id,
      })),
    [salesPersons],
  );

  /* =======================================================
     FETCH USERS
  ======================================================= */

  useEffect(() => {
    let ignore = false;

    const init = async () => {
      try {
        setLoading(true);

        const params = cleanParams({
          page: pagination.page,
          limit: pagination.limit,

          search: search.trim(),

          ...sort,

          ...cleanParams(quickFilters),

          /*
           * Last Active date range.
           *
           * These are sent to the backend as:
           * lastActiveFrom
           * lastActiveTo
           */
          lastActiveFrom,
          lastActiveTo,
        });

        const res = await getAllUsers(params);

        if (!ignore) {
          setUsers(res?.data?.users || []);

          setPagination((current) => ({
            ...current,
            ...(res?.data?.pagination || {}),
          }));
        }
      } catch (error) {
        if (!ignore) {
          alert(
            error?.response?.data?.message ||
              "Failed to fetch users",
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    const timer = window.setTimeout(
      init,
      search ? 350 : 0,
    );

    return () => {
      ignore = true;
      window.clearTimeout(timer);
    };
  }, [
    pagination.page,
    pagination.limit,
    search,
    sort,
    quickFilters,
    lastActiveFrom,
    lastActiveTo,
  ]);

  /* =======================================================
     SORT
  ======================================================= */

  const handleSort = (sortBy) => {
    setSort((current) => ({
      sortBy,
      sortOrder:
        current.sortBy === sortBy &&
        current.sortOrder === "asc"
          ? "desc"
          : "asc",
    }));

    setPagination((current) => ({
      ...current,
      page: 1,
    }));
  };

  /* =======================================================
     QUICK FILTER CHANGE
  ======================================================= */

  const handleQuickFilterChange = (event) => {
    const { name, value } = event.target;

    setQuickFilters((current) => ({
      ...current,
      [name]: value,

      ...(name === "religion"
        ? {
            caste: "",
          }
        : {}),
    }));

    setPagination((current) => ({
      ...current,
      page: 1,
    }));
  };

  /* =======================================================
     LAST ACTIVE APPLY
  ======================================================= */

  const handleApplyLastActive = () => {
    setPagination((current) => ({
      ...current,
      page: 1,
    }));
  };

  /* =======================================================
     LAST ACTIVE CLEAR
  ======================================================= */

  const handleClearLastActive = () => {
    setLastActiveFrom("");
    setLastActiveTo("");

    setPagination((current) => ({
      ...current,
      page: 1,
    }));
  };

  /* =======================================================
     RESET ALL FILTERS
  ======================================================= */

  const resetQuickFilters = () => {
    setQuickFilters(QUICK_FILTER_INITIALS);

    setLastActiveFrom("");

    setLastActiveTo("");

    setSearch("");

    setPagination((current) => ({
      ...current,
      page: 1,
    }));
  };

  /* =======================================================
     RECENTLY UPDATED
  ======================================================= */

  const [clearingFlagId, setClearingFlagId] =
    useState(null);

  const [confirmClearFlag, setConfirmClearFlag] =
    useState(null);

  const [recentlyUpdatedCount, setRecentlyUpdatedCount] =
    useState(0);

  const refreshRecentlyUpdatedCount = () => {
    getRecentlyUpdatedCount()
      .then(setRecentlyUpdatedCount)
      .catch(() => setRecentlyUpdatedCount(0));
  };

  useEffect(() => {
    refreshRecentlyUpdatedCount();
  }, []);

  /* =======================================================
     CLEAR RECENTLY UPDATED FLAG
  ======================================================= */

  const handleClearFlag = (row) => {
    setConfirmClearFlag(row);
  };

  const handleConfirmClearFlag = async () => {
    if (!confirmClearFlag) {
      return;
    }

    const row = confirmClearFlag;

    try {
      setClearingFlagId(row._id);

      await clearRecentlyUpdatedFlag(row.profileId);

      setUsers((prev) =>
        prev.map((u) =>
          u._id === row._id
            ? {
                ...u,
                recentlyUpdated: false,
              }
            : u,
        ),
      );

      refreshRecentlyUpdatedCount();

      setConfirmClearFlag(null);
    } catch (error) {
      alert(
        error?.response?.data?.message ||
          "Unable to clear flag",
      );
    } finally {
      setClearingFlagId(null);
    }
  };

  /* =======================================================
     EXPORT
  ======================================================= */

  const handleExport = async (filters) => {
    try {
      setExporting(true);

      /*
       * Keep all filters coming from the existing export modal
       * and additionally send the Last Active date range.
       */
      const exportFilters = cleanParams({
        ...filters,

        lastActiveFrom,
        lastActiveTo,
      });

      const { blob, filename } =
        await exportUsers(exportFilters);

      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");

      link.href = url;

      link.download = filename;

      document.body.appendChild(link);

      link.click();

      link.remove();

      URL.revokeObjectURL(url);

      setExportOpen(false);
    } catch (error) {
      alert(
        error?.response?.data?.message ||
          "Unable to export users",
      );
    } finally {
      setExporting(false);
    }
  };

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className="flex min-h-[calc(100vh-120px)] flex-col">
      {/* ===================================================
          PAGE HEADER
      =================================================== */}

      <PageHeader
        title="User Management"
        description="Manage users and export filtered profile data"
        actions={[
          // Admin / RM: which user came from which source.
          ...(isAdmin || portalRole === "RELATIONSHIP_MANAGER"
            ? [
                {
                  label: "Source Report",
                  variant: "secondary",
                  onClick: () => setShowSourceReport(true),
                },
              ]
            : []),
          {
            label: "Add Profile",
            icon: "plus",
            onClick: () =>
              navigator("/user-directory/add"),
          },
        ]}
      />

      {/* ===================================================
          SEARCH
      =================================================== */}

      <div className="mb-4 w-full max-w-md max-sm:mb-3 max-sm:max-w-none">
        <SearchInput
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);

            setPagination((current) => ({
              ...current,
              page: 1,
            }));
          }}
          placeholder="Search by name, profile ID, mobile number, Aadhaar number..."
          size="sm"
          className="text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
        />
      </div>

      {/* ===================================================
          FILTER BAR
      =================================================== */}

      <div className="mb-4 rounded-lg border border-slate-200 bg-white px-3 py-3 shadow-sm max-sm:rounded-xl max-sm:px-2.5 max-sm:py-2.5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-4">
          {/* =================================================
              FILTERS

              Four across, so the 7 filters an Admin sees (6 for
              everyone else) land on two tidy rows instead of being
              squeezed into one. Squeezing them made the longer
              labels wrap onto a second line, which pushed those
              dropdowns out of line with their neighbours on smaller
              laptops. items-end keeps every dropdown on the same
              line even when a label does wrap.
          ================================================= */}

          <div className="grid min-w-0 flex-1 grid-cols-2 items-end gap-x-4 gap-y-3 max-sm:gap-x-2 max-sm:gap-y-2 sm:grid-cols-3 lg:grid-cols-4">
            {/* RELIGION */}
            <FilterSelect
              label="Religion"
              name="religion"
              value={quickFilters.religion}
              onChange={handleQuickFilterChange}
              options={toOptions(RELIGIONS)}
            />

            {/* CASTE */}
            <FilterSelect
              label="Caste"
              name="caste"
              value={quickFilters.caste}
              onChange={handleQuickFilterChange}
              options={visibleCastes}
            />

            {/* PROFILE STATUS */}
            <FilterSelect
              label="Profile Status"
              name="status"
              value={quickFilters.status}
              onChange={handleQuickFilterChange}
              options={toOptions(STATUS_OPTIONS)}
            />

            {/* MEMBERSHIP */}
            <FilterSelect
              label="Membership Type"
              name="membershipType"
              value={quickFilters.membershipType}
              onChange={handleQuickFilterChange}
              options={toOptions(
                MEMBERSHIP_TYPE_OPTIONS,
              )}
            />

            {/* =================================================
                LISTED BY (SALES) — ADMIN ONLY
            ================================================= */}

            {isAdmin ? (
              <FilterSelect
                label="Listed By (BDM / Associate)"
                name="listedBySalesPersonId"
                value={quickFilters.listedBySalesPersonId}
                onChange={handleQuickFilterChange}
                options={salesPersonOptions}
                placeholder="All BDMs and Associates"
              />
            ) : null}

            {/* RECENTLY UPDATED */}
            <FilterSelect
              label="Recently Updated"
              name="recentlyUpdated"
              value={quickFilters.recentlyUpdated}
              onChange={handleQuickFilterChange}
              options={[
                {
                  label: "Yes",
                  value: "true",
                },
                {
                  label: "No",
                  value: "false",
                },
              ]}
              showDot={recentlyUpdatedCount > 0}
            />

            {/* =================================================
                LAST ACTIVE FILTER (kept last)
            ================================================= */}

            <LastActiveFilter
              fromDate={lastActiveFrom}
              toDate={lastActiveTo}
              onFromDateChange={setLastActiveFrom}
              onToDateChange={setLastActiveTo}
              onApply={handleApplyLastActive}
              onClear={handleClearLastActive}
            />
          </div>

          {/* =================================================
              RESET + EXPORT
          ================================================= */}

          <div className="grid grid-cols-2 gap-2 max-sm:border-t max-sm:border-slate-100 max-sm:pt-2.5 max-sm:[&>button]:h-8 sm:flex sm:w-[150px] sm:flex-none sm:flex-col sm:gap-8 sm:pt-5">
            <Button
              type="button"
              variant="secondary"
              onClick={resetQuickFilters}
              className="h-9 w-full gap-1.5 rounded-md px-3 text-xs"
            >
              <FiRefreshCw />
              Reset
            </Button>

            <Button
              type="button"
              onClick={() => setExportOpen(true)}
              className="h-9 w-full gap-1.5 rounded-md px-3 text-xs"
            >
              <FiDownload />
              Export as CSV
            </Button>
          </div>
        </div>

        {/* =================================================
            LISTED BY (SALES) COUNT
            Rendered below the filter row (not inside the
            items-end flex row) so it never pushes Reset/Export
            out of place.
        ================================================= */}

        {isAdmin && quickFilters.listedBySalesPersonId ? (
          <p className="mt-2 text-[11px] font-semibold text-slate-600">
            {pagination.total} user
            {pagination.total === 1 ? "" : "s"} listed &amp; approved by the
            selected sales person.
          </p>
        ) : null}
      </div>

      {/* ===================================================
          TABLE
      =================================================== */}

      <div className="flex flex-1 flex-col">
        <Table
          columns={[
            {
              key: "profileCode",
              label: "Profile ID",
              sortable: true,
              render: (row) => (
                <span className="font-mono text-xs font-semibold text-gray-700">
                  {row.profileCode || "-"}
                </span>
              ),
            },

            {
              key: "name",
              label: "Name",
              sortable: true,
              render: (row) => (
                <div className="flex items-center gap-2">
                  <span>
                    {row.name || "-"}
                  </span>

                  {row.recentlyUpdated ? (
                    <span
                      title={
                        row.recentlyUpdatedFields
                          ?.length
                          ? `Changed: ${row.recentlyUpdatedFields.join(
                              ", ",
                            )}`
                          : "Recently Updated"
                      }
                      className="cursor-help rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-semibold text-blue-700"
                    >
                      Recently Updated
                    </span>
                  ) : null}
                </div>
              ),
            },

            {
              key: "mobile",
              label: "Mobile",
              sortable: true,
            },

            {
              key: "caste",
              label: "Caste",
              sortable: true,
            },

            {
              key: "status",
              label: "Status",
              sortable: true,
              render: (row) => (
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${statusBadgeClass(
                    row.status,
                  )}`}
                >
                  {row.status}
                </span>
              ),
            },

            {
              key: "membership",
              label: "Membership",
              render: (row) =>
                row.membership || "-",
            },

            // Where the profile came from, and the BDM / Associate credited.
            {
              key: "leadSource",
              label: "Source",
              render: (row) => (
                <div>
                  <div>{LEAD_SOURCE_LABELS[row.leadSource] || "-"}</div>
                  {row.creditedToName ? (
                    <div className="text-xs text-gray-500">
                      {row.creditedToName} ({row.creditedToCode || "-"})
                    </div>
                  ) : null}
                </div>
              ),
            },

            {
              key: "lastLoginAt",
              label: "Last Active",
              sortable: true,
            },

            {
              key: "actions",
              label: "Actions",
              render: (row) => (
                <div className="flex items-center gap-2">
                  {canEditMemberProfile(portalUser) ? (
                    <Button
                      size="sm"
                      onClick={() =>
                        navigator(
                          `/user-directory/edit/${row._id}`,
                        )
                      }
                    >
                      <BiEdit />
                    </Button>
                  ) : null}

                  <Button
                    size="sm"
                    onClick={() =>
                      navigator(
                        `/user-directory/${row._id}`,
                      )
                    }
                  >
                    <BsEye />
                  </Button>

                  {row.recentlyUpdated ? (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() =>
                        handleClearFlag(row)
                      }
                      disabled={
                        clearingFlagId === row._id
                      }
                    >
                      {clearingFlagId === row._id
                        ? "..."
                        : "Clear Flag"}
                    </Button>
                  ) : null}
                </div>
              ),
            },
          ]}
          data={users}
          loading={loading}
          sortBy={sort.sortBy}
          sortOrder={sort.sortOrder}
          onSort={handleSort}
          rowOffset={
            (pagination.page - 1) *
            pagination.limit
          }
        />

        {/* =================================================
            PAGINATION
        ================================================= */}

        <div className="mt-auto">
          <Pagination
            {...pagination}
            onPageChange={(page) =>
              setPagination((current) => ({
                ...current,
                page,
              }))
            }
            onLimitChange={(limit) =>
              setPagination((current) => ({
                ...current,
                page: 1,
                limit,
              }))
            }
          />
        </div>
      </div>

      {/* ===================================================
          EXPORT MODAL
      =================================================== */}

      {exportOpen && (
        <UserDirectoryExportModal
          open={exportOpen}
          onClose={() => setExportOpen(false)}
          onExport={handleExport}
          exporting={exporting}
          quickFilters={quickFilters}
          search={search}
          religions={RELIGIONS}
          castes={castes}
          educationOptions={QUALIFICATIONS}
          professionOptions={DESIGNATIONS}
        />
      )}

      {/* ===================================================
          CLEAR RECENTLY UPDATED CONFIRMATION
      =================================================== */}

      {confirmClearFlag ? (
        <Modal
          open={!!confirmClearFlag}
          onClose={() =>
            setConfirmClearFlag(null)
          }
        >
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">
              Clear Recently Updated Flag
            </h2>

            <p className="text-gray-600">
              Are you sure you want to clear the
              "Recently Updated" flag for{" "}
              <span className="font-semibold">
                {confirmClearFlag.name ||
                  "this user"}
              </span>
              ?

              {confirmClearFlag
                .recentlyUpdatedFields?.length ? (
                <>
                  {" "}
                  This profile changed:{" "}
                  <span className="font-semibold">
                    {confirmClearFlag.recentlyUpdatedFields.join(
                      ", ",
                    )}
                  </span>
                  .
                </>
              ) : null}
            </p>

            <div className="flex justify-end gap-3">
              <Button
                variant="secondary"
                onClick={() =>
                  setConfirmClearFlag(null)
                }
                disabled={
                  clearingFlagId ===
                  confirmClearFlag._id
                }
              >
                Cancel
              </Button>

              <Button
                onClick={handleConfirmClearFlag}
                disabled={
                  clearingFlagId ===
                  confirmClearFlag._id
                }
              >
                {clearingFlagId ===
                confirmClearFlag._id
                  ? "Please wait..."
                  : "Clear Flag"}
              </Button>
            </div>
          </div>
        </Modal>
      ) : null}

      {showSourceReport ? (
        <SourcingReportModal open={showSourceReport} onClose={() => setShowSourceReport(false)} />
      ) : null}
    </div>
  );
};

export default UserDirectryList;