import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import toast from "react-hot-toast";
import { FiUser, FiAlertCircle } from "react-icons/fi";
import Button from "../../../components/ui/Button";
import Modal from "../../../components/ui/Modal";
import PageHeader from "../../../components/common/PageHeader";
import {
  getComplaintById,
  updateComplaintStatus,
  blockComplaintUser,
  unblockComplaintUser,
} from "../complaintService";

const getUserName = (user) => {
  if (!user) return "Unknown";
  const name = `${user.firstName || ""} ${user.lastName || ""}`.trim();
  return name || user.mobile || "Unknown";
};

const getStatusColor = (status) => {
  if (status === "Pending") return "bg-gray-100 text-gray-700";
  if (status === "In Review") return "bg-yellow-100 text-yellow-700";
  if (status === "Resolved") return "bg-green-100 text-green-700";
  return "bg-gray-100 text-gray-700";
};

const ComplaintDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [pendingStatus, setPendingStatus] = useState("");
  const [showBlockModal, setShowBlockModal] = useState(false);

  const loadComplaint = async () => {
    try {
      setLoading(true);
      const data = await getComplaintById(id);
      setComplaint(data);
      setPendingStatus(data?.status || "");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Unable to load complaint");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComplaint();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const applyStatusChange = async (status) => {
    try {
      setActionLoading(true);
      const updated = await updateComplaintStatus(id, status);
      setComplaint(updated?.complaint || updated);
      setPendingStatus(status);
      toast.success(`Complaint marked as ${status}`);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Unable to update status");
    } finally {
      setActionLoading(false);
    }
  };

  const isUserBlocked = complaint?.againstUser?.status === "BLOCKED";

  const handleConfirmBlockToggle = async () => {
    try {
      setActionLoading(true);
      const updated = isUserBlocked
        ? await unblockComplaintUser(id)
        : await blockComplaintUser(id);
      setComplaint(updated);
      toast.success(isUserBlocked ? "User unblocked successfully" : "User blocked successfully");
      setShowBlockModal(false);
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
          `Unable to ${isUserBlocked ? "unblock" : "block"} user`,
      );
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return <p className="p-5 text-sm text-gray-400">Loading complaint...</p>;
  }

  if (!complaint) {
    return <p className="p-5 text-sm text-gray-400">Complaint not found.</p>;
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="mb-1 text-xs text-gray-400">
          <Link to="/complaints" className="hover:text-red-500">Complaints & Support</Link>
          {" > "}
          {getUserName(complaint.raisedBy)}
        </p>
        <PageHeader title="Complaint Overview" description="" />
      </div>

      <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-sm font-semibold text-gray-900">Complaint Overview</h2>
        <div className="grid gap-5 sm:grid-cols-3">
          <div>
            <p className="text-xs font-medium text-gray-500">Complaint Type</p>
            <p className="mt-1 text-sm font-semibold text-gray-900">{complaint.type}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500">Status</p>
            <span className={`mt-1 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusColor(complaint.status)}`}>
              {complaint.status}
            </span>
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500">Date Raised</p>
            <p className="mt-1 text-sm font-semibold text-gray-900">
              {new Date(complaint.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>
      </section>

      <div className="grid gap-5 md:grid-cols-2">
        <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-sm font-semibold text-gray-900">Reported By</h2>
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-400">
              <FiUser size={20} />
            </span>
            <div>
              <p className="font-semibold text-gray-900">{getUserName(complaint.raisedBy)}</p>
              <p className="text-xs text-gray-500">ID: {complaint.raisedBy?._id}</p>
            </div>
          </div>
          <p className="mt-4 text-xs font-medium text-gray-500">Contact Number</p>
          <p className="text-sm text-gray-900">{complaint.raisedBy?.mobile || "-"}</p>
        </section>

        {complaint.againstUser ? (
          <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-sm font-semibold text-gray-900">Reported Against</h2>
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-500">
                <FiAlertCircle size={20} />
              </span>
              <div>
                <p className="font-semibold text-gray-900">{getUserName(complaint.againstUser)}</p>
                <p className="text-xs text-gray-500">ID: {complaint.againstUser?._id}</p>
              </div>
            </div>
            <p className="mt-4 text-xs font-medium text-gray-500">Contact Number</p>
            <p className="text-sm text-gray-900">{complaint.againstUser?.mobile || "-"}</p>
          </section>
        ) : null}
      </div>

      <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-sm font-semibold text-gray-900">Complaint Description</h2>
        <div className="rounded-lg bg-gray-50 px-4 py-3 text-sm text-gray-700">
          {complaint.description || "No description provided."}
        </div>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-sm font-semibold text-gray-900">Actions</h2>

        <p className="mb-2 text-xs font-medium text-gray-500">Change Status</p>
                <select
          value={pendingStatus}
          onChange={(event) => applyStatusChange(event.target.value)}
          disabled={actionLoading}
          className="mb-4 h-11 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100 sm:max-w-xs"
        >
          <option value="Pending">Pending</option>
          <option value="In Review">In Review</option>
          <option value="Resolved">Resolved</option>
        </select>

                <div className="flex flex-col gap-3 sm:flex-row">
          <Button
            type="button"
            variant="secondary"
            disabled={actionLoading || complaint.status === "Resolved"}
            onClick={() => applyStatusChange("Resolved")}
            className="justify-center px-6"
          >
            Mark as Resolved
          </Button>
          {complaint.againstUser ? (
            <Button
              type="button"
              disabled={actionLoading}
              onClick={() => setShowBlockModal(true)}
              className={
                isUserBlocked
                  ? "justify-center bg-green-600 px-6 hover:bg-green-700"
                  : "justify-center bg-red-600 px-6 hover:bg-red-700"
              }
            >
              {isUserBlocked ? "Unblock User" : "Block User"}
            </Button>
          ) : null}
        </div>
      </section>

      <Modal open={showBlockModal} onClose={() => (actionLoading ? null : setShowBlockModal(false))}>
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">
            {isUserBlocked ? "Unblock this user?" : "Block this user?"}
          </h2>
          <p className="text-sm text-gray-600">
            {isUserBlocked
              ? `${getUserName(complaint.againstUser)} will be able to log in and use the platform again.`
              : `${getUserName(complaint.againstUser)} will no longer be able to use the platform.`}
          </p>
          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="secondary"
              disabled={actionLoading}
              onClick={() => setShowBlockModal(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={actionLoading}
              onClick={handleConfirmBlockToggle}
              className={
                isUserBlocked
                  ? "bg-green-600 hover:bg-green-700"
                  : "bg-red-600 hover:bg-red-700"
              }
            >
              {actionLoading
                ? "Please wait..."
                : isUserBlocked
                  ? "Yes, Unblock"
                  : "Yes, Block"}
            </Button>
          </div>
        </div>
      </Modal>

      <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-sm font-semibold text-gray-900">Action History</h2>
        <div className="space-y-3">
          <div className="rounded-lg bg-gray-50 px-4 py-3">
            <p className="text-sm font-medium text-gray-900">Complaint submitted</p>
            <p className="text-xs text-gray-500">
              {new Date(complaint.createdAt).toLocaleString()}
            </p>
          </div>
          {(complaint.statusHistory || []).map((entry, index) => (
            <div key={index} className="rounded-lg bg-gray-50 px-4 py-3">
              <p className="text-sm font-medium text-gray-900">
                Status changed to {entry.status}
                {entry.changedBy?.name ? ` by ${entry.changedBy.name}` : ""}
              </p>
              {entry.note ? <p className="mt-1 text-sm text-gray-600">{entry.note}</p> : null}
              <p className="text-xs text-gray-500">
                {new Date(entry.changedAt).toLocaleString()}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default ComplaintDetail;