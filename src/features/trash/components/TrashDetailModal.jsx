import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiAlertTriangle, FiRotateCcw, FiTrash2, FiUser, FiX } from "react-icons/fi";

import Button from "../../../components/ui/Button";
import Loader from "../../../components/ui/Loader";
import { resolveMediaUrl } from "../../../utils/resolveMediaUrl";
import {
  getTrashedUserDetails,
  permanentlyDeleteTrashedUser,
  restoreTrashedUser,
} from "../trashService";

const formatDateTime = (value) => {
  if (!value) return "-";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "-";
  return parsed.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatDate = (value) => {
  if (!value) return "-";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "-";
  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const Row = ({ label, value }) => (
  <div className="flex items-start justify-between gap-3 border-b border-slate-100 py-2 last:border-b-0">
    <span className="shrink-0 text-xs font-medium text-slate-500">{label}</span>
    <span className="text-right text-xs font-semibold text-slate-800">{value || "-"}</span>
  </div>
);

const TrashDetailModal = ({ open, userId, onClose, onChanged }) => {
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [working, setWorking] = useState("");
  const [confirmPurge, setConfirmPurge] = useState(false);

  useEffect(() => {
    if (!open || !userId) return undefined;

    let ignore = false;
    (async () => {
      try {
        setLoading(true);
        setConfirmPurge(false);
        const data = await getTrashedUserDetails(userId);
        if (!ignore) setDetails(data);
      } catch (error) {
        if (!ignore) {
          toast.error(error.response?.data?.message || "Could not load account details");
          onClose?.();
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    })();

    return () => {
      ignore = true;
    };
  }, [open, userId, onClose]);

  if (!open) return null;

  const handleRestore = async () => {
    try {
      setWorking("restore");
      await restoreTrashedUser(userId);
      toast.success("Account restored");
      onChanged?.();
      onClose?.();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not restore account");
    } finally {
      setWorking("");
    }
  };

  const handlePurge = async () => {
    try {
      setWorking("purge");
      await permanentlyDeleteTrashedUser(userId);
      toast.success("Account permanently deleted");
      onChanged?.();
      onClose?.();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not delete account");
    } finally {
      setWorking("");
    }
  };

  const busy = Boolean(working);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3"
      onMouseDown={busy ? undefined : onClose}
    >
      <section
        className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="flex items-start justify-between gap-4 border-b border-slate-200 px-4 py-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Deleted Account</h2>
            <p className="mt-0.5 text-xs font-medium text-slate-500">
              Details of an account currently in Trash
            </p>
          </div>
          <button
            type="button"
            className="rounded-md p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"
            onClick={onClose}
            disabled={busy}
          >
            <FiX size={20} />
          </button>
        </header>

        <div className="overflow-y-auto p-4">
          {loading ? <Loader /> : null}

          {!loading && details ? (
            <>
              <div className="flex items-center gap-3">
                {details.photo ? (
                  <img
                    src={resolveMediaUrl(details.photo)}
                    alt=""
                    className="h-16 w-16 shrink-0 rounded-full object-cover grayscale"
                  />
                ) : (
                  <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                    <FiUser size={26} />
                  </span>
                )}
                <div className="min-w-0">
                  <p className="truncate text-base font-bold text-slate-900">
                    {details.name || "-"}
                  </p>
                  <p className="truncate text-xs text-slate-500">{details.profileCode || "-"}</p>
                </div>
              </div>

              {typeof details.daysLeft === "number" ? (
                <div
                  className={`mt-4 flex items-start gap-2 rounded-lg px-3 py-2.5 text-xs font-semibold ${
                    details.daysLeft <= 5
                      ? "bg-red-50 text-red-700"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  <FiAlertTriangle className="mt-0.5 shrink-0" />
                  <span>
                    {details.daysLeft === 0
                      ? "Retention period is over — this account will be permanently deleted on the next daily cleanup."
                      : `Permanently deleted in ${details.daysLeft} day${
                          details.daysLeft === 1 ? "" : "s"
                        } (on ${formatDate(details.expiresAt)}).`}
                  </span>
                </div>
              ) : null}

              <div className="mt-4 grid gap-x-6 sm:grid-cols-2">
                <div>
                  <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    Account
                  </p>
                  <Row label="Mobile" value={details.mobile} />
                  <Row label="Email" value={details.email} />
                  <Row label="Gender" value={details.gender} />
                  <Row label="Location" value={[details.district, details.state].filter(Boolean).join(", ")} />
                  <Row label="Education" value={details.education} />
                  <Row label="Profession" value={details.designation} />
                </div>

                <div>
                  <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    Activity
                  </p>
                  <Row label="Plan" value={details.planName} />
                  <Row label="Membership" value={details.membershipStatus} />
                  <Row label="Payments" value={String(details.stats?.payments ?? 0)} />
                  <Row label="Connections" value={String(details.stats?.connections ?? 0)} />
                  <Row label="Interests" value={String(details.stats?.interests ?? 0)} />
                  <Row label="Joined" value={formatDate(details.createdAt)} />
                  <Row label="Last Login" value={formatDate(details.lastLoginAt)} />
                </div>
              </div>

              <div className="mt-4">
                <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Deletion
                </p>
                <Row
                  label="Deleted Via"
                  value={details.deletionSource === "SELF_REQUEST" ? "Self-Requested" : "Deleted by Admin"}
                />
                <Row label="Deleted On" value={formatDateTime(details.deletedAt)} />
                <Row label="Deleted By" value={details.deletedByName} />
              </div>

              {confirmPurge ? (
                <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-3">
                  <p className="text-xs font-bold text-red-700">
                    Permanently delete this account?
                  </p>
                  <p className="mt-1 text-xs font-medium text-red-600">
                    The account, profile, photos, chats, interests and connections are erased from
                    the database and cannot be recovered. Payment records are kept for reporting.
                    The mobile number becomes available for a new signup.
                  </p>
                </div>
              ) : null}
            </>
          ) : null}
        </div>

        {!loading && details ? (
          <footer className="flex flex-col-reverse gap-2 border-t border-slate-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <Button
              type="button"
              variant="secondary"
              onClick={handleRestore}
              disabled={busy}
              className="h-9 gap-1.5 rounded-md px-3 text-xs"
            >
              <FiRotateCcw />
              {working === "restore" ? "Restoring..." : "Restore Account"}
            </Button>

            <div className="grid grid-cols-2 gap-2 sm:flex">
              {confirmPurge ? (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setConfirmPurge(false)}
                  disabled={busy}
                  className="h-9 rounded-md px-3 text-xs"
                >
                  Cancel
                </Button>
              ) : null}

              <Button
                type="button"
                onClick={confirmPurge ? handlePurge : () => setConfirmPurge(true)}
                disabled={busy}
                className="h-9 gap-1.5 rounded-md px-3 text-xs"
              >
                <FiTrash2 />
                {working === "purge"
                  ? "Deleting..."
                  : confirmPurge
                    ? "Yes, Delete Forever"
                    : "Delete Permanently"}
              </Button>
            </div>
          </footer>
        ) : null}
      </section>
    </div>
  );
};

export default TrashDetailModal;
