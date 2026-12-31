import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import PageHeader from "../../components/common/PageHeader";
import Loader from "../../components/ui/Loader";
import EmptyState from "../../components/ui/EmptyState";
import Button from "../../components/ui/Button";
import {
  getAdminNotifications,
  markAdminNotificationRead,
  markAllAdminNotificationsRead,
} from "../../api/adminNotificationService";

const PAGE_SIZE = 25;

const formatDateTime = (value) => {
  if (!value) return "";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const AdminNotificationsPage = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 0 });
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const res = await getAdminNotifications(PAGE_SIZE, page);
      const data = res.data?.data || {};
      setItems(data.items || []);
      setPagination(data.pagination || { total: 0, totalPages: 0 });
    } catch (error) {
      console.error("Failed to load notifications:", error);
      setItems([]);
      toast.error(error.response?.data?.message || "Unable to load notifications");
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    load();
  }, [load]);

  const openNotification = async (notification) => {
    if (!notification.isRead) {
      setItems((current) =>
        current.map((item) =>
          item._id === notification._id ? { ...item, isRead: true } : item,
        ),
      );
      markAdminNotificationRead(notification._id).catch((error) => {
        console.error("Failed to mark notification as read:", error);
      });
    }

    if (notification.redirectPath) navigate(notification.redirectPath);
  };

  const markAllRead = async () => {
    try {
      await markAllAdminNotificationsRead();
      setItems((current) => current.map((item) => ({ ...item, isRead: true })));
      toast.success("All notifications marked as read");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not mark all as read");
    }
  };

  const unreadOnPage = items.filter((item) => !item.isRead).length;

  return (
    <>
      <PageHeader
        title="Notifications"
        description={`All activity for your role (${pagination.total || 0} total)`}
        actions={[
          { label: "Refresh", icon: "refresh", variant: "secondary", onClick: load },
        ]}
      />

      <div className="min-w-0 rounded-xl bg-white p-6 shadow-sm">
        {unreadOnPage > 0 ? (
          <div className="mb-4 flex justify-end">
            <button
              type="button"
              onClick={markAllRead}
              className="text-xs font-semibold text-red-500 hover:text-red-700"
            >
              Mark all as read
            </button>
          </div>
        ) : null}

        {loading ? <Loader /> : null}

        {!loading && items.length === 0 ? <EmptyState /> : null}

        {!loading && items.length > 0 ? (
          <div className="overflow-hidden rounded-xl border">
            {items.map((item) => (
              <button
                key={item._id}
                type="button"
                onClick={() => openNotification(item)}
                className={`relative block w-full border-b px-4 py-4 text-left last:border-b-0 transition hover:bg-slate-50 ${
                  item.isRead ? "" : "bg-red-50/40"
                }`}
              >
                {!item.isRead ? (
                  <span className="absolute left-1.5 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-red-500" />
                ) : null}

                <div className="flex items-start justify-between gap-3 pl-2">
                  <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                  <span className="shrink-0 text-[11px] text-slate-400">
                    {formatDateTime(item.createdAt)}
                  </span>
                </div>

                {item.message ? (
                  <p className="mt-1 pl-2 text-xs text-slate-500">{item.message}</p>
                ) : null}
              </button>
            ))}
          </div>
        ) : null}

        {pagination.totalPages > 1 ? (
          <div className="mt-4 flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-slate-500">
              Page {page} of {pagination.totalPages}
            </span>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page <= 1 || loading}
                className="h-9 rounded-md px-3 text-xs"
              >
                Previous
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() =>
                  setPage((current) => Math.min(pagination.totalPages, current + 1))
                }
                disabled={page >= pagination.totalPages || loading}
                className="h-9 rounded-md px-3 text-xs"
              >
                Next
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </>
  );
};

export default AdminNotificationsPage;
