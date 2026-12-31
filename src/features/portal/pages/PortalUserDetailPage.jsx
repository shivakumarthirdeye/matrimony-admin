import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FiArrowLeft, FiExternalLink, FiKey } from "react-icons/fi";
import toast from "react-hot-toast";

import Badge from "../../../components/ui/Badge";
import Button from "../../../components/ui/Button";
import DetailCard from "../../../components/ui/DetailCard";
import DetailRow from "../../../components/ui/DetailRow";
import { getPortalUserById, resetPortalUserPassword } from "../portalService";
import ResetPortalPasswordModal from "../components/ResetPortalPasswordModal";

// Super Admin can reset passwords for these roles only.
const PASSWORD_RESET_ROLES = new Set(["RELATIONSHIP_MANAGER", "SALES_CONSULTANT", "BUSINESS_ASSOCIATE"]);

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

const roleLabel = {
  ADMIN: "Admin",
  RELATIONSHIP_MANAGER: "Relationship Manager",
  SALES_CONSULTANT: "Business Development Manager (BDM)",
  BUSINESS_ASSOCIATE: "Business Associate",
};

const documentFields = [
  { key: "aadhaarCard", label: "Aadhaar Card" },
  { key: "panCard", label: "PAN Card" },
  { key: "salarySlip", label: "Salary Slip" },
  { key: "educationCertificate", label: "Education Certificate" },
  { key: "relievingLetter", label: "Last Company Relieving Letter" },
];

const DocumentCard = ({ label, url }) => {
  const src = resolveMediaUrl(url);

  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3">
      <p className="text-sm font-medium text-gray-800">{label}</p>
      {src ? (
        <a
          href={src}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
        >
          View <FiExternalLink size={13} />
        </a>
      ) : (
        <span className="shrink-0 text-xs font-medium text-gray-400">Not uploaded</span>
      )}
    </div>
  );
};

const PortalUserDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [resettingPassword, setResettingPassword] = useState(false);

  // Errors are shown inside the reset window, so rethrow them.
  const handleResetPassword = async (password) => {
    try {
      setResettingPassword(true);
      await resetPortalUserPassword(user._id, { password });
      toast.success(`Password reset. The new password has been emailed to ${user.email}.`);
      setShowResetPassword(false);
    } finally {
      setResettingPassword(false);
    }
  };

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await getPortalUserById(id);
        if (!ignore) setUser(response?.data || null);
      } catch (err) {
        if (!ignore) {
          setError(err?.response?.data?.message || "Failed to load portal user");
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    load();
    return () => {
      ignore = true;
    };
  }, [id]);

  if (loading) {
    return <p className="p-5 text-sm text-gray-400">Loading portal user...</p>;
  }

  if (error || !user) {
    return (
      <div className="p-5">
        <p className="text-sm text-red-600">{error || "Portal user not found"}</p>
        <Button className="mt-4" variant="secondary" onClick={() => navigate("/rm-management")}>
          <FiArrowLeft className="mr-1.5 inline" /> Back to Portal Users
        </Button>
      </div>
    );
  }

  return (
    <div className="pb-10">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate("/rm-management")}
            className="grid h-9 w-9 place-items-center rounded-md border border-gray-200 text-gray-600 hover:bg-gray-50"
            aria-label="Back"
          >
            <FiArrowLeft />
          </button>
          <div>
            <h1 className="text-xl font-semibold text-gray-900">{user.name}</h1>
            <p className="text-sm text-gray-500">{user.employeeCode || "No employee ID"}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {PASSWORD_RESET_ROLES.has(user.role) ? (
            <Button size="sm" variant="secondary" onClick={() => setShowResetPassword(true)}>
              <FiKey /> Reset Password
            </Button>
          ) : null}
          <Badge active={user.isActive}>{user.isActive ? "Active" : "Inactive"}</Badge>
        </div>
      </div>

      {showResetPassword && (
        <ResetPortalPasswordModal
          user={user}
          roleLabel={roleLabel[user.role]}
          onClose={() => setShowResetPassword(false)}
          onSubmit={handleResetPassword}
          loading={resettingPassword}
        />
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        <DetailCard title="Account Details">
          <DetailRow label="Employee ID" value={user.employeeCode} />
          <DetailRow label="Name" value={user.name} />
          <DetailRow label="Email" value={user.email} />
          <DetailRow label="Phone" value={user.phone} />
          <DetailRow label="Role" value={roleLabel[user.role] || user.role} />
          <DetailRow label="Status" value={user.isActive ? "Active" : "Inactive"} />
          <DetailRow label="Last Login" value={formatDateTime(user.lastLoginAt)} />
          <DetailRow
            label="Created By"
            value={user.createdBy?.name || user.createdBy?.email || "-"}
          />
          <DetailRow label="Created At" value={formatDateTime(user.createdAt)} />
        </DetailCard>

        <DetailCard title="Documents">
          <div className="space-y-3">
            {documentFields.map(({ key, label }) => (
              <DocumentCard key={key} label={label} url={user.documents?.[key]?.url} />
            ))}
          </div>
        </DetailCard>
      </div>
    </div>
  );
};

export default PortalUserDetailPage;
