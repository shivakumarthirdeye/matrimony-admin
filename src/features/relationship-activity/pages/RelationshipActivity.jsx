import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  FiArrowRight,
  FiCheckCircle,
  FiClock,
  FiDownload,
  FiFilter,
  FiHeart,
  FiRefreshCw,
  FiSearch,
  FiUsers,
  FiXCircle,
} from "react-icons/fi";

import PageHeader from "../../../components/common/PageHeader";
import Badge from "../../../components/ui/Badge";
import EmptyState from "../../../components/ui/EmptyState";
import Pagination from "../../../components/ui/Pagination";
import {
  StatSkeletonGrid,
  TableSkeleton,
} from "../../../components/ui/Skeleton";
import {
  getRelationshipConnections,
  getRelationshipInterests,
  getRelationshipRequests,
  getRelationshipStats,
} from "../relationshipActivityService";

const initialStats = {
  activeInterests: 0,
  pendingRequests: 0,
  acceptedRequests: 0,
  rejectedRequests: 0,
  withdrawnRequests: 0,
  activeConnections: 0,
  disconnectedConnections: 0,
};

const tabs = [
  { key: "interests", label: "Interests" },
  { key: "requests", label: "Requests" },
  { key: "connections", label: "Connections" },
];

const statusVariant = (status) => {
  if (["ACTIVE", "ACCEPTED"].includes(status)) return "success";
  if (status === "PENDING") return "warning";
  return "danger";
};

const formatDate = (date) => {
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

const nameOf = (user) =>
  [user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
  user?.profileCode ||
  user?.mobile ||
  "Unknown user";

const contactOf = (user) =>
  user?.mobile || user?.email || user?.profileCode || "-";

const UserCell = ({ user, profile }) => {
  const photo =
    profile?.photos?.find((item) => item.isProfilePhoto)?.url ||
    profile?.photos?.[0]?.url;
  const name = nameOf(user);

  return (
    <div className="flex min-w-56 items-center gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-100 text-sm font-bold text-slate-500">
        {photo ? (
          <img src={photo} alt={name} className="h-full w-full object-cover" />
        ) : (
          name.charAt(0).toUpperCase()
        )}
      </div>
      <div>
        <p className="font-semibold text-slate-900">{name}</p>
        <p className="mt-0.5 text-xs text-slate-500">{contactOf(user)}</p>
      </div>
    </div>
  );
};

const RelationshipActivity = () => {
  const [stats, setStats] = useState(initialStats);
  const [statsLoading, setStatsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("interests");
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [draftSearch, setDraftSearch] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  const loadStats = useCallback(async () => {
    try {
      setStatsLoading(true);
      setStats({ ...initialStats, ...(await getRelationshipStats()) });
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to load relationship stats",
      );
    } finally {
      setStatsLoading(false);
    }
  }, []);

  const loadRows = useCallback(async () => {
    try {
      setLoading(true);
      const params = { page: pagination.page, limit: pagination.limit, search };
      if (status) params.status = status;

      const data =
        activeTab === "requests"
          ? await getRelationshipRequests(params)
          : activeTab === "connections"
            ? await getRelationshipConnections(params)
            : await getRelationshipInterests(params);

      const nextItems =
        data.interests || data.requests || data.connections || [];
      setItems(nextItems);
      setPagination((current) => ({ ...current, ...(data.pagination || {}) }));
    } catch (error) {
      setItems([]);
      toast.error(
        error.response?.data?.message || "Unable to load relationship activity",
      );
    } finally {
      setLoading(false);
    }
  }, [activeTab, pagination.page, pagination.limit, search, status]);

  useEffect(() => {
    const timer = window.setTimeout(loadStats, 0);
    return () => window.clearTimeout(timer);
  }, [loadStats]);

  useEffect(() => {
    const timer = window.setTimeout(loadRows, 0);
    return () => window.clearTimeout(timer);
  }, [loadRows]);

  // Debounced search - triggers loadRows when draftSearch changes
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(draftSearch.trim());
    }, 400);
    return () => clearTimeout(timer);
  }, [draftSearch]);

  // Auto-load when search changes
  useEffect(() => {
    if (search !== undefined) {
      loadRows();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const cards = useMemo(
    () => [
      {
        label: "Total Interests Sent",
        value: stats.activeInterests,
        icon: FiHeart,
        tone: "bg-red-50 text-red-600",
      },
      {
        label: "Accepted Interests",
        value: stats.acceptedRequests,
        icon: FiCheckCircle,
        tone: "bg-emerald-50 text-emerald-700",
      },
      {
        label: "Active Conversations",
        value: stats.activeConnections,
        icon: FiUsers,
        tone: "bg-blue-50 text-blue-600",
      },
    ],
    [stats],
  );

  // const applyFilters = (event) => {
  //   event.preventDefault();
  //   setPagination((current) => ({ ...current, page: 1 }));
  //   setSearch(draftSearch.trim());
  // };

  const handleTab = (tab) => {
    setActiveTab(tab);
    setStatus("");
    setPagination((current) => ({ ...current, page: 1 }));
  };

  const statusOptions =
    activeTab === "requests"
      ? ["PENDING", "ACCEPTED", "REJECTED", "WITHDRAWN"]
      : activeTab === "connections"
        ? ["ACTIVE", "DISCONNECTED"]
        : [];

  const exportCsv = () => {
    const headers = [
      "From",
      "From Contact",
      "To",
      "To Contact",
      "Activity",
      "Status",
      "Date",
    ];
    const csvRows = items.map((item) => [
      nameOf(item.actor),
      contactOf(item.actor),
      nameOf(item.target),
      contactOf(item.target),
      item.type === "INTEREST"
        ? "Profile interest"
        : item.type === "CONNECTION"
          ? "Connected profile"
          : "Connection request",
      item.status || "-",
      formatDate(item.occurredAt),
    ]);

    const csvContent = [headers, ...csvRows]
      .map((line) =>
        line.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","),
      )
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `interest-activity-${activeTab}-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-[1600px]">
      <div className="mb-2 flex items-start justify-between gap-4">
        <PageHeader
          title="Interest & Activity Tracking"
          description="Track profile interests, connection requests, and active matches for portal follow-up."
        />
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex h-9 items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <FiDownload size={14} /> Export as CSV
        </button>
      </div>

      {statsLoading ? (
        <StatSkeletonGrid />
      ) : (
        <div className="grid gap-14 sm:grid-cols-3">
          {cards.map(({ label, value, icon: Icon, tone }) => (
            <article
              key={label}
              className="flex items-start justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div>
                <p className="text-xs font-medium text-slate-500">{label}</p>
                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {Number(value || 0).toLocaleString("en-IN")}
                </p>
              </div>
              <div className={`rounded-lg p-2.5 ${tone}`}>
                <Icon size={20} />
              </div>
            </article>
          ))}
        </div>
      )}

      <section className="mt-6 rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-wrap gap-2">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => handleTab(tab.key)}
                className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                  activeTab === tab.key
                    ? "bg-red-500 text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <form className="flex flex-col gap-3 sm:flex-row">
            <label className="relative min-w-72">
              <FiSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={draftSearch}
                onChange={(event) => {
                  setDraftSearch(event.target.value);
                  setPagination((current) => ({ ...current, page: 1 }));
                }}
                placeholder="Search name, mobile, email, profile ID"
                className="h-10 w-full rounded-lg border border-slate-200 pl-10 pr-3 text-sm outline-none focus:border-red-400"
              />
            </label>

            {statusOptions.length ? (
              <select
                value={status}
                onChange={(event) => {
                  setStatus(event.target.value);
                  setPagination((current) => ({ ...current, page: 1 }));
                }}
                className="h-10 rounded-lg border border-slate-200 px-3 text-sm text-slate-600 outline-none focus:border-red-400"
              >
                <option value="">All statuses</option>
                {statusOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            ) : null}

            <button
              type="button"
              onClick={() => {
                loadStats();
                loadRows();
              }}
              className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-200 px-3 text-slate-500 hover:bg-slate-50"
              title="Refresh"
            >
              <FiRefreshCw />
            </button>
          </form>
        </div>

        {loading ? (
          <div className="p-4">
            <TableSkeleton rows={pagination.limit || 20} columns={5} />
          </div>
        ) : items.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left">
              <thead className="border-b border-slate-100 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">From</th>
                  <th className="px-5 py-4">To</th>
                  <th className="px-5 py-4">Activity</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((item) => (
                  <tr key={item._id} className="text-sm hover:bg-slate-50/80">
                    <td className="px-5 py-4">
                      <UserCell user={item.actor} profile={item.actorProfile} />
                    </td>
                    <td className="px-5 py-4">
                      <UserCell
                        user={item.target}
                        profile={item.targetProfile}
                      />
                    </td>
                    <td className="px-5 py-4">
                      <div className="inline-flex items-center gap-2 font-semibold text-slate-700">
                        {item.type === "INTEREST" ? (
                          <FiHeart className="text-red-500" />
                        ) : item.type === "CONNECTION" ? (
                          <FiUsers className="text-blue-600" />
                        ) : (
                          <FiArrowRight className="text-amber-600" />
                        )}
                        {item.type === "INTEREST"
                          ? "Profile interest"
                          : item.type === "CONNECTION"
                            ? "Connected profile"
                            : "Connection request"}
                      </div>
                      {item.message ? (
                        <p className="mt-1 max-w-md truncate text-xs text-slate-500">
                          {item.message}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-5 py-4">
                      <Badge variant={statusVariant(item.status)}>
                        {item.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {formatDate(item.occurredAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-8">
            <EmptyState
              title="No activity found"
              message="Try changing the tab, status, or search term."
            />
          </div>
        )}
      </section>

      <div className="mt-6">
        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          total={pagination.total}
          limit={pagination.limit}
          onPageChange={(page) =>
            setPagination((current) => ({ ...current, page }))
          }
          onLimitChange={(limit) =>
            setPagination((current) => ({ ...current, page: 1, limit }))
          }
        />
      </div>

      {false && (
        <div className="mt-4 flex flex-wrap gap-3 text-xs font-medium text-slate-500">
          <span className="inline-flex items-center gap-1">
            <FiXCircle className="text-red-500" /> Rejected:{" "}
            {stats.rejectedRequests}
          </span>
          <span>Withdrawn: {stats.withdrawnRequests}</span>
          <span>Disconnected: {stats.disconnectedConnections}</span>
        </div>
      )}
    </div>
  );
};

export default RelationshipActivity;
