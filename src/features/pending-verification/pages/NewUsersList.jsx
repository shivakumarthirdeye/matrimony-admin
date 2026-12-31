import { useEffect, useState } from "react";
import PageHeader from "../../../components/common/PageHeader";
import Table from "../../../components/ui/Table";
import Pagination from "../../../components/ui/Pagination";
import SearchInput from "../../../components/ui/SearchInput";
import Button from "../../../components/ui/Button";
import Badge from "../../../components/ui/Badge";
import { BsEye } from "react-icons/bs";
import { FiDownload, FiUser } from "react-icons/fi";
import { getPendingVerification } from "../verificationServices";
import { useNavigate } from "react-router-dom";

const apiOrigin = (() => {
  const apiUrl =
    import.meta.env.VITE_API_URL ||
    (import.meta.env.PROD ? "https://api.shubhakalyana.com/api/v1" : "");
  return apiUrl.replace(/\/api\/v1\/?$/, "").replace(/\/$/, "");
})();

const resolveMediaUrl = (url) => {
  if (!url) return "";
  if (/^https?:\/\//i.test(url)) return url;
  const normalized = url.replace(/\\/g, "/").replace(/^\/?/, "/");
  return `${apiOrigin}${normalized}`;
};

const NewUserList = () => {
  const [newUser, setNewUser] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
    const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });
  const [sort, setSort] = useState({ sortBy: "createdAt", sortOrder: "desc" });
  const navigator = useNavigate();

  useEffect(() => {
    const fetchNewUser = async () => {
      try {
        setLoading(true);
        setError("");
        const result = await getPendingVerification({
          page: pagination.page,
          limit: pagination.limit,
          search: search.trim(),
          ...sort,
        });

        console.log("Pending user row sample:", result?.users?.[0]);
        setNewUser(result?.users || []);
        setPagination((current) => ({
          ...current,
          ...(result?.pagination || {}),
        }));
      } catch (err) {
        console.log(err);
        setError(
          err?.response?.data?.message || "Unable to load pending users.",
        );
        setNewUser([]);
      } finally {
        setLoading(false);
      }
    };

    const timer = window.setTimeout(fetchNewUser, search ? 350 : 0);
    return () => window.clearTimeout(timer);
  }, [pagination.page, pagination.limit, search, sort]);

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

  const exportCsv = () => {
    const headers = [
      "#",
      "Name",
      "Email",
      "Age",
      "Caste",
      "Profession",
      "Submitted",
      "Status",
    ];
    const rows = newUser.map((row, index) => [
      index + 1,
      row.fullName ||
        `${row.firstName || ""} ${row.lastName || ""}`.trim() ||
        "-",
      row.email || row.mobile || "-",
      row.age || "-",
      row.caste || "-",
      row.profession || "-",
      row.submitted || "-",
      row.status || "PENDING",
    ]);

    const csvContent = [headers, ...rows]
      .map((line) =>
        line.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","),
      )
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `pending-verification-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="pb-24 max-sm:pb-28">
      <div className="mb-5 flex items-start justify-between gap-4 max-sm:mb-0 max-sm:gap-3">
        <PageHeader
          title="Pending Verification"
          description="Review profile and verify authenticity"
        />

        <Button
          type="button"
          variant="secondary"
          onClick={exportCsv}
          className="h-9 shrink-0 gap-1.5 rounded-md px-3 text-xs"
        >
          <FiDownload /> Export as CSV
        </Button>
      </div>
            <div className="mb-5 w-80 max-sm:mb-4 max-sm:w-full">
        <SearchInput
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPagination((current) => ({ ...current, page: 1 }));
          }}
          placeholder="Search pending users..."
        />
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
          {error}
        </div>
      )}

            <div className="rounded-xl bg-white p-6 pb-4 max-md:bg-transparent max-md:p-0">
      <Table
        loading={loading}
        columns={[
           {
            key: "profile",
            label: <span className="ml-10">Profile</span>,
            sortable: true,
            render: (row) => (
              <div className="flex items-center gap-3">
                {row.photos?.find((p) => p.isProfilePhoto)?.url ? (
                  <img
                    src={resolveMediaUrl(
                      row.photos.find((p) => p.isProfilePhoto).url,
                    )}
                    alt=""
                    className="h-9 w-9 shrink-0 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-400">
                    <FiUser size={18} />
                  </span>
                )}
                <div>
                  <p className="font-semibold text-gray-900">
                    {row.fullName ||
                      `${row.firstName || ""} ${row.lastName || ""}`.trim() ||
                      "-"}
                  </p>
                  <p className="text-xs text-gray-500">
                    {row.email || row.mobile || ""}
                  </p>
                </div>
              </div>
            ),
          },
                   {
            key: "age",
            label: "Age",
            sortable: true,
            className: "w-[80px]",
            render: (row) => row.age || "-",
          },
          {
            key: "caste",
            label: "Caste",
            sortable: true,
            className: "w-[180px]",
            render: (row) => row.caste || "-",
          },
          {
            key: "profession",
            label: "Profession",
            sortable: true,
            className: "w-[160px]",
            render: (row) => row.profession || "-",
          },
          {
            key: "submitted",
            label: "Submitted",
            sortable: true,
            className: "w-[140px]",
            render: (row) => row.submitted || "-",
          },
          {
            key: "status",
            label: "Status",
            sortable: true,
            render: (row) => (
              <Badge variant="warning">{row.status || "PENDING"}</Badge>
            ),
          },
                    {
            key: "actions",
            label: "Actions",
            className: "w-[80px] text-center",
            render: (row) => (
              <div className="flex justify-center">
                <Button
                  size="sm"
                  onClick={() => navigator(`/pending-verification/${row._id}`)}
                >
                  <BsEye size={18} />
                </Button>
              </div>
            ),
          },
        ]}
        data={newUser}
        sortBy={sort.sortBy}
        sortOrder={sort.sortOrder}
        onSort={handleSort}
        rowOffset={(pagination.page - 1) * pagination.limit}
      />
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-gray-200 bg-white px-6 py-3 max-sm:px-3 max-sm:py-2 lg:left-64">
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
    </div>
  );
};
export default NewUserList;