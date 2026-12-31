import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BsEye } from "react-icons/bs";
import PageHeader from "../../../components/common/PageHeader";
import Loader from "../../../components/ui/Loader";
import EmptyState from "../../../components/ui/EmptyState";
import Pagination from "../../../components/ui/Pagination";
import SearchInput from "../../../components/ui/SearchInput";
import { getVerificationTrackingOverview } from "../subscriptionVerificationService";

const badgeClass = (tone) => {
  if (tone === "green") return "bg-green-100 text-green-700";
  if (tone === "amber") return "bg-amber-100 text-amber-700";
  if (tone === "red") return "bg-red-100 text-red-700";
  return "bg-slate-100 text-slate-600";
};

const Badge = ({ label, tone }) => (
  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${badgeClass(tone)}`}>
    {label}
  </span>
);

const aadhaarBadge = (status) => {
  if (status === "VERIFIED") return <Badge label="Verified" tone="green" />;
  if (status === "FAILED") return <Badge label="Failed" tone="red" />;
  if (status === "OTP_SENT" || status === "EXPIRED") return <Badge label="Pending" tone="amber" />;
  return <Badge label="Not started" tone="slate" />;
};

const photoBadge = (verified, totalAttempts) => {
  if (verified) return <Badge label="Verified" tone="green" />;
  if (!totalAttempts) return <Badge label="Not attempted" tone="slate" />;
  return <Badge label="Failed" tone="red" />;
};

const userName = (row) => [row.firstName, row.lastName].filter(Boolean).join(" ") || row.mobile || "-";

export default function SubscriptionVerificationList() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 0 });

  useEffect(() => {
    let ignore = false;
    setLoading(true);

    getVerificationTrackingOverview({ page, limit, search: search || undefined })
      .then((res) => {
        if (ignore) return;
        const data = res.data?.data || {};
        setItems(data.items || []);
        setPagination(data.pagination || { total: 0, totalPages: 0 });
      })
      .catch(() => {
        if (!ignore) {
          setItems([]);
          setPagination({ total: 0, totalPages: 0 });
        }
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [page, limit, search]);

  return (
    <div className="pb-24">
      <PageHeader
        title="Photo & Aadhaar Verification"
        description="Track how many times each user has attempted photo and Aadhaar verification, and the outcome of each attempt."
      />

      <div className="mb-4 max-w-sm">
        <SearchInput
          value={search}
          onChange={(e) => {
            setPage(1);
            setSearch(e.target.value);
          }}
          placeholder="Search by name, mobile, or profile code"
        />
      </div>

      {loading ? (
        <Loader />
      ) : items.length === 0 ? (
        <EmptyState
          title="No verification attempts yet"
          description="No user has attempted photo or Aadhaar verification yet."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-center font-semibold text-slate-700">SL</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700">Name</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700">Profile ID</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700">Mobile</th>
                  <th className="px-4 py-3 text-center font-semibold text-slate-700">Photo Verification</th>
                  <th className="px-4 py-3 text-center font-semibold text-slate-700">Aadhaar Verification</th>
                  <th className="px-4 py-3 text-center font-semibold text-slate-700">Action</th>
                </tr>
              </thead>

              <tbody>
                {items.map((row, rowIndex) => (
                  <tr key={row._id} className="border-t">
                    <td className="px-4 py-4 text-center text-slate-500">
                      {(page - 1) * limit + rowIndex + 1}
                    </td>
                    <td className="px-4 py-4 text-left font-medium text-slate-800">{userName(row)}</td>
                    <td className="px-4 py-4 text-left text-slate-600">{row.profileCode || "-"}</td>
                    <td className="px-4 py-4 text-left text-slate-600">{row.mobile || "-"}</td>
                    <td className="px-4 py-4 text-center">
                      <div className="flex flex-col items-center gap-1">
                        {photoBadge(row.photo?.isVerified, row.photo?.totalAttempts)}
                        <span className="text-[11px] text-slate-500">
                          {row.photo?.successCount || 0} success · {row.photo?.failedCount || 0} failed
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-center">
                      <div className="flex flex-col items-center gap-1">
                        {aadhaarBadge(row.aadhaar?.status)}
                        <span className="text-[11px] text-slate-500">
                          {row.aadhaar?.successCount || 0} success · {row.aadhaar?.failedCount || 0} failed
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-center">
                      <button
                        type="button"
                        onClick={() => navigate(`/subscriptions-verification/${row._id}`)}
                        className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <BsEye size={14} /> View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-gray-200 bg-white px-6 py-3 lg:left-64">
        <Pagination
          page={page}
          totalPages={pagination.totalPages}
          total={pagination.total}
          limit={limit}
          onPageChange={setPage}
          onLimitChange={(value) => {
            setPage(1);
            setLimit(value);
          }}
        />
      </div>
    </div>
  );
}
