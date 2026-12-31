import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";
import PageHeader from "../../../components/common/PageHeader";
import Loader from "../../../components/ui/Loader";
import { getVerificationTrackingDetail } from "../subscriptionVerificationService";

const formatDateTime = (value) => (value ? new Date(value).toLocaleString() : "-");

const StatusPill = ({ tone, children }) => {
  const toneClass =
    tone === "green"
      ? "bg-green-100 text-green-700"
      : tone === "red"
        ? "bg-red-100 text-red-700"
        : tone === "amber"
          ? "bg-amber-100 text-amber-700"
          : "bg-slate-100 text-slate-600";
  return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${toneClass}`}>{children}</span>;
};

const AttemptHistoryTable = ({ attempts, showSimilarity }) => {
  if (!attempts.length) {
    return <p className="text-sm text-slate-500">No attempts recorded yet.</p>;
  }

  return (
    <div className="overflow-hidden rounded-lg border">
      <table className="w-full text-sm">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-3 py-2 text-left font-semibold text-slate-700">#</th>
            <th className="px-3 py-2 text-left font-semibold text-slate-700">Date &amp; Time</th>
            <th className="px-3 py-2 text-left font-semibold text-slate-700">Status</th>
            {showSimilarity && (
              <th className="px-3 py-2 text-left font-semibold text-slate-700">Similarity</th>
            )}
            <th className="px-3 py-2 text-left font-semibold text-slate-700">Source</th>
            <th className="px-3 py-2 text-left font-semibold text-slate-700">Details</th>
          </tr>
        </thead>
        <tbody>
          {attempts.map((attempt, index) => (
            <tr key={attempt._id} className="border-t">
              <td className="px-3 py-2 text-slate-500">{attempts.length - index}</td>
              <td className="px-3 py-2 text-slate-700">{formatDateTime(attempt.createdAt)}</td>
              <td className="px-3 py-2">
                <StatusPill tone={attempt.status === "SUCCESS" ? "green" : "red"}>
                  {attempt.status === "SUCCESS" ? "Success" : "Failed"}
                </StatusPill>
              </td>
              {showSimilarity && (
                <td className="px-3 py-2 text-slate-700">
                  {typeof attempt.similarity === "number" ? `${attempt.similarity}%` : "-"}
                </td>
              )}
              <td className="px-3 py-2 text-slate-600">{attempt.source || "-"}</td>
              <td className="px-3 py-2 text-slate-500">{attempt.failureReason || "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default function SubscriptionVerificationDetail() {
  const { userId } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [data, setData] = useState(null);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError("");

    getVerificationTrackingDetail(userId)
      .then((res) => {
        if (ignore) return;
        setData(res.data?.data || null);
      })
      .catch((err) => {
        if (!ignore) setError(err?.response?.data?.message || err?.message || "Failed to load user detail");
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [userId]);

  if (loading) return <Loader />;

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        {error}
      </div>
    );
  }

  const { user, photo, aadhaar } = data || {};
  const name = [user?.firstName, user?.lastName].filter(Boolean).join(" ") || user?.mobile || "User";

  return (
    <div>
      <button
        type="button"
        onClick={() => navigate("/subscriptions-verification")}
        className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700"
      >
        <FiArrowLeft size={16} /> Back to list
      </button>

      <PageHeader
        title={name}
        description={`${user?.mobile || ""}${user?.email ? " · " + user.email : ""}${user?.profileCode ? " · " + user.profileCode : ""}`}
      />

      <section className="mb-6 rounded-xl border bg-white p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">Photo Verification</h2>
          <StatusPill tone={photo?.isVerified ? "green" : "slate"}>
            {photo?.isVerified ? "Currently Verified" : "Not Verified"}
          </StatusPill>
        </div>
        <p className="mb-4 text-sm text-slate-600">
          {photo?.successCount || 0} successful attempt{photo?.successCount === 1 ? "" : "s"} ·{" "}
          {photo?.failedCount || 0} failed attempt{photo?.failedCount === 1 ? "" : "s"}
          {photo?.verifiedAt ? ` · last verified ${formatDateTime(photo.verifiedAt)}` : ""}
        </p>
        <AttemptHistoryTable attempts={photo?.attempts || []} showSimilarity />
      </section>

      <section className="rounded-xl border bg-white p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">Aadhaar Verification</h2>
          <StatusPill
            tone={
              aadhaar?.status === "VERIFIED" ? "green" : aadhaar?.status === "FAILED" ? "red" : "slate"
            }
          >
            {aadhaar?.status === "VERIFIED"
              ? "Verified"
              : aadhaar?.status === "FAILED"
                ? "Failed"
                : "Not Started"}
          </StatusPill>
        </div>
        <p className="mb-4 text-sm text-slate-600">
          {aadhaar?.successCount || 0} successful attempt{aadhaar?.successCount === 1 ? "" : "s"} ·{" "}
          {aadhaar?.failedCount || 0} failed attempt{aadhaar?.failedCount === 1 ? "" : "s"}
          {aadhaar?.verifiedAt ? ` · verified ${formatDateTime(aadhaar.verifiedAt)}` : ""}
        </p>
        <AttemptHistoryTable attempts={aadhaar?.attempts || []} />
      </section>
    </div>
  );
}
