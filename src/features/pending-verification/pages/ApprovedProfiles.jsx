import { useEffect, useState } from "react";
import { BsEye } from "react-icons/bs";
import { useNavigate } from "react-router-dom";

import PageHeader from "../../../components/common/PageHeader";
import Badge from "../../../components/ui/Badge";
import Button from "../../../components/ui/Button";
import Pagination from "../../../components/ui/Pagination";
import SearchInput from "../../../components/ui/SearchInput";
import Table from "../../../components/ui/Table";
import { getApprovedProfiles } from "../verificationServices";

const roleLabel = {
  ADMIN: "Admin",
  RELATIONSHIP_MANAGER: "Relationship Manager",
  SALES_CONSULTANT: "Business Development Manager (BDM)",
  BUSINESS_ASSOCIATE: "Business Associate",
};

const approvedByRoleOptions = [
  { label: "Admin", value: "ADMIN" },
  { label: "Relationship Manager", value: "RELATIONSHIP_MANAGER" },
];

const FilterSelect = ({ label, name, value, onChange, options = [] }) => (
  <label className="min-w-0">
    <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500 max-sm:text-[10px]">{label}</span>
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
const formatDateTime = (date) => {
  if (!date) return "-";

  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "-";

  return parsed.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const ApprovedProfiles = () => {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
    const [search, setSearch] = useState("");
  const [approvedByRole, setApprovedByRole] = useState("");
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });
  const [sort, setSort] = useState({
    sortBy: "approvedAt",
    sortOrder: "desc",
  });

  const navigate = useNavigate();

  useEffect(() => {
    let ignore = false;

    const fetchApprovedProfiles = async () => {
      try {
        setLoading(true);
        setError("");

                const result = await getApprovedProfiles({
          page: pagination.page,
          limit: pagination.limit,
          search: search.trim(),
          approvedByRole,
          ...sort,
        });

        if (!ignore) {
          setProfiles(result?.users || []);
          setPagination((current) => ({
            ...current,
            ...(result?.pagination || {}),
          }));
        }
      } catch (err) {
        if (!ignore) {
          setError(err?.response?.data?.message || "Unable to load approved profiles.");
          setProfiles([]);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    const timer = window.setTimeout(fetchApprovedProfiles, search ? 350 : 0);

    return () => {
      ignore = true;
      window.clearTimeout(timer);
    };
    }, [pagination.page, pagination.limit, search, sort, approvedByRole]);

  const handleSort = (sortBy) => {
    setSort((current) => ({
      sortBy,
      sortOrder:
        current.sortBy === sortBy && current.sortOrder === "asc" ? "desc" : "asc",
    }));
    setPagination((current) => ({ ...current, page: 1 }));
  };

  return (
    <div className="pb-24 max-sm:pb-28">
      <PageHeader
        title="Approved Profiles"
        description="View verified profiles and the portal user who approved them"
      />

            <div className="mb-4 rounded-lg border border-slate-200 bg-white px-3 py-3 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
          <div className="min-w-0 lg:w-72 lg:flex-none">
            <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500 max-sm:text-[10px]">Search</span>
            <SearchInput
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPagination((current) => ({ ...current, page: 1 }));
              }}
              placeholder="Search approved profiles..."
              size="sm"
              className="text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
            />
          </div>
          <div className="grid min-w-0 flex-1 grid-cols-2 gap-2 max-sm:grid-cols-1 md:grid-cols-3">
            <FilterSelect
              label="Approved By"
              name="approvedByRole"
              value={approvedByRole}
              onChange={(event) => {
                setApprovedByRole(event.target.value);
                setPagination((current) => ({ ...current, page: 1 }));
              }}
              options={approvedByRoleOptions}
            />
          </div>
        </div>
      </div>

      {error ? (
        <div className="mb-4 rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
          {error}
        </div>
      ) : null}

            <div className="rounded-xl bg-white p-6 max-md:bg-transparent max-md:p-0">
      <Table
        loading={loading}
        columns={[
          {
            key: "profile",
            label: "Profile",
            sortable: true,
                        render: (row) => (
              <div>
                <p className="font-semibold text-gray-900">
                  {row.fullName ||
                    `${row.firstName || ""} ${row.lastName || ""}`.trim() ||
                    "-"}
                </p>
                <p className="text-xs text-gray-500">
                  {row.profileCode || row.email || row.mobile || ""}
                </p>
              </div>
            ),
          },
          {
            key: "profession",
            label: "Profession",
            sortable: true,
            render: (row) => row.profession || "-",
          },
          {
            key: "approvedAt",
            label: "Approved On",
            sortable: true,
            render: (row) => formatDateTime(row.approvedAt),
          },
          {
            key: "approvedBy",
            label: "Approved By",
            sortable: true,
                        render: (row) => (
              <div>
                <p className="font-semibold text-gray-900">
                  {row.approvedBy?.name || row.approvedByName || "-"}
                </p>
                <p className="text-xs text-gray-500">
                  {roleLabel[row.approvedBy?.role || row.approvedByRole] ||
                    row.approvedBy?.role ||
                    row.approvedByRole ||
                    ""}
                </p>
              </div>
            ),
          },
          {
            key: "status",
            label: "Status",
            sortable: true,
            render: (row) => <Badge variant="success">{row.verificationStatus || "VERIFIED"}</Badge>,
          },
                    {
            key: "actions",
            label: "Actions",
            render: (row) => (
              <Button
                size="sm"
                onClick={() => navigate(`/user-directory/${row._id}`)}
              >
                <BsEye size={18} />
              </Button>
            ),
          },
        ]}
        data={profiles}
        sortBy={sort.sortBy}
        sortOrder={sort.sortOrder}
        onSort={handleSort}
        rowOffset={(pagination.page - 1) * pagination.limit}
      />
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-gray-200 bg-white px-6 py-3 max-sm:px-3 max-sm:py-2 lg:left-64">
        <Pagination
          {...pagination}
          onPageChange={(page) => setPagination((current) => ({ ...current, page }))}
          onLimitChange={(limit) =>
            setPagination((current) => ({ ...current, page: 1, limit }))
          }
        />
      </div>
    </div>
  );
};

export default ApprovedProfiles;
