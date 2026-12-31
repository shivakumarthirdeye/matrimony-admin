import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import PageHeader from "../../components/common/PageHeader";
import Button from "../../components/ui/Button";
import { getMyPerformance } from "../portal/portalService";

const inputClass =
  "rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-red-500";

const STATUS_STYLES = {
  PENDING: "bg-amber-50 text-amber-700",
  ACTIVE: "bg-green-50 text-green-700",
  REJECTED: "bg-red-50 text-red-700",
};
const STATUS_LABELS = { PENDING: "Pending", ACTIVE: "Approved", REJECTED: "Rejected" };

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
    : "-";

const formatMoney = (amount) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(
    Number(amount || 0),
  );

const Stat = ({ label, value, tone = "text-gray-900" }) => (
  <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
    <p className="text-xs font-medium uppercase tracking-wide text-gray-500">{label}</p>
    <p className={`mt-2 text-2xl font-semibold ${tone}`}>{value}</p>
  </div>
);

// BDM / Business Associate: summary of the profiles they created (or are
// credited with), how many were approved and how many became paid members.
const MyPerformance = () => {
  const navigate = useNavigate();
  const [filters, setFilters] = useState({ from: "", to: "" });
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async (params) => {
    try {
      setLoading(true);
      setError("");
      setData(await getMyPerformance(params));
    } catch (requestError) {
      setError(requestError?.response?.data?.message || "Unable to load your performance.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load({});
  }, [load]);

  const apply = () => {
    if (filters.from && filters.to && filters.from > filters.to) {
      setError("'From' date must be on or before the 'To' date.");
      return;
    }
    load({ from: filters.from || undefined, to: filters.to || undefined });
  };

  const reset = () => {
    setFilters({ from: "", to: "" });
    load({});
  };

  const summary = data?.summary;

  return (
    <div className="pb-10">
      <PageHeader title="My Performance" description="Profiles you created and how they are doing" />

      <div className="mb-5 flex flex-wrap items-end gap-3 rounded-xl border border-gray-200 bg-white p-4">
        <label className="flex flex-col gap-1">
          <span className="text-xs font-medium text-gray-600">From</span>
          <input
            type="date"
            value={filters.from}
            onChange={(event) => setFilters((prev) => ({ ...prev, from: event.target.value }))}
            className={inputClass}
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-xs font-medium text-gray-600">To</span>
          <input
            type="date"
            value={filters.to}
            onChange={(event) => setFilters((prev) => ({ ...prev, to: event.target.value }))}
            className={inputClass}
          />
        </label>
        <Button type="button" onClick={apply} disabled={loading}>
          Apply
        </Button>
        <Button type="button" variant="secondary" onClick={reset} disabled={loading}>
          All time
        </Button>
      </div>

      {error ? <p className="mb-4 text-sm font-medium text-red-600">{error}</p> : null}

      {loading && !data ? (
        <p className="text-sm text-gray-400">Loading...</p>
      ) : summary ? (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
            <Stat label="Profiles created" value={summary.totalProfiles} />
            <Stat label="Pending" value={summary.pending} tone="text-amber-600" />
            <Stat label="Approved" value={summary.approved} tone="text-green-600" />
            <Stat label="Rejected" value={summary.rejected} tone="text-red-600" />
            <Stat label="Paid members" value={summary.paidMembers} tone="text-blue-600" />
            <Stat label="Total paid" value={formatMoney(summary.totalPaid)} />
          </div>

          <div className="mt-6 overflow-hidden rounded-xl border border-gray-200 bg-white">
            <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
              <h2 className="text-sm font-semibold text-gray-900">Recent profiles</h2>
              <Button type="button" size="sm" variant="secondary" onClick={() => navigate("/user-directory")}>
                View all
              </Button>
            </div>
            {data.profiles.length ? (
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead className="bg-gray-50 text-left text-xs uppercase text-gray-500">
                    <tr>
                      <th className="px-4 py-2">Profile ID</th>
                      <th className="px-4 py-2">Name</th>
                      <th className="px-4 py-2">Created</th>
                      <th className="px-4 py-2">Status</th>
                      <th className="px-4 py-2">Plan</th>
                      <th className="px-4 py-2 text-right">Paid</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.profiles.map((profile) => (
                      <tr
                        key={profile._id}
                        className="cursor-pointer border-t border-gray-100 hover:bg-gray-50"
                        onClick={() => navigate(`/user-directory/${profile._id}`)}
                      >
                        <td className="px-4 py-2 font-medium">{profile.profileCode || "-"}</td>
                        <td className="px-4 py-2">{profile.name || "-"}</td>
                        <td className="px-4 py-2">{formatDate(profile.createdAt)}</td>
                        <td className="px-4 py-2">
                          <span
                            className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                              STATUS_STYLES[profile.status] || "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {STATUS_LABELS[profile.status] || profile.status || "-"}
                          </span>
                        </td>
                        <td className="px-4 py-2">{profile.plan || "-"}</td>
                        <td className="px-4 py-2 text-right">{profile.paid ? formatMoney(profile.paid) : "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="px-4 py-6 text-sm text-gray-500">
                No profiles yet. Profiles you create will show here.
              </p>
            )}
          </div>
        </>
      ) : null}
    </div>
  );
};

export default MyPerformance;
