import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import { FiBell, FiUser, FiChevronDown, FiMenu } from "react-icons/fi";
import { logout } from "../../features/auth/authSlice";
import { SIDEBAR_ITEMS } from "../../constants/sidebar";
import {
  getChatMonitoringStats,
  getConversations,
} from "../../features/chat-monitoring/chatMonitoringService";
import {
  getRecentActivity,
  getRecentActivityCount,
} from "../../features/subscriptionVerification/subscriptionVerificationService";
import {
  getAdminNotifications,
  getAdminNotificationUnreadCount,
  markAdminNotificationRead,
  markAllAdminNotificationsRead,
} from "../../api/adminNotificationService";

const SUBSCRIPTION_BELL_LAST_SEEN_KEY = "subscriptionVerificationBellLastSeenAt";

const activityTypeLabel = {
  PAYMENT_SUCCESS: { text: "Payment success", className: "text-green-600" },
  PAYMENT_FAILED: { text: "Payment failed", className: "text-red-600" },
  VERIFICATION_SUCCESS: { text: "Verification success", className: "text-green-600" },
  VERIFICATION_FAILED: { text: "Verification failed", className: "text-red-600" },
};

const roleLabel = {
  ADMIN: "Admin",
  RELATIONSHIP_MANAGER: "Relationship Manager",
  SALES_CONSULTANT: "Business Development Manager (BDM)",
  BUSINESS_ASSOCIATE: "Business Associate",
};

const userName = (user) =>
  `${user?.firstName || ""} ${user?.lastName || ""}`.trim() ||
  user?.profileCode ||
  user?.mobile ||
  "Unknown user";

const POLL_INTERVAL_MS = 30000;

const Header = ({ onMenuClick }) => {
  const [open, setOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  // Chat-monitoring reported conversations — fetch logic unchanged from before,
  // just no longer gated to the Chat Monitoring page so it feeds the shared bell.
  const [reportedCount, setReportedCount] = useState(0);
  const [chatNotifications, setChatNotifications] = useState([]);
  const [chatLoading, setChatLoading] = useState(false);
  const [chatHasUnread, setChatHasUnread] = useState(false);

  // Subscriptions & Verification recent activity — fetch logic unchanged from before.
  const [subscriptionActivity, setSubscriptionActivity] = useState([]);
  const [subscriptionActivityLoading, setSubscriptionActivityLoading] = useState(false);
  const [subscriptionUnreadCount, setSubscriptionUnreadCount] = useState(0);
  const [subscriptionLastSeenAt, setSubscriptionLastSeenAt] = useState(
    () => localStorage.getItem(SUBSCRIPTION_BELL_LAST_SEEN_KEY) || new Date().toISOString(),
  );

  // New: cross-tab admin notifications (complaints, contact messages, deletion
  // requests, change requests, pending verification, portal self-updates).
  const [adminNotifications, setAdminNotifications] = useState([]);
  const [adminNotifLoading, setAdminNotifLoading] = useState(false);
  const [adminUnreadCount, setAdminUnreadCount] = useState(0);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const dropdownRef = useRef(null);
  const notifRef = useRef(null);

  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await dispatch(logout()).unwrap();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const name = user?.name || "Portal User";
  const email = user?.email || "";
  const role = roleLabel[user?.role] || user?.role || "";

  const activeSidebarItem = [...SIDEBAR_ITEMS]
    .sort((a, b) => b.path.length - a.path.length)
    .find((item) =>
      item.path === "/"
        ? location.pathname === "/"
        : location.pathname.startsWith(item.path),
    );
  const pageTitle = activeSidebarItem?.label || "Dashboard";

  const loadReportedNotifications = useCallback(async () => {
    try {
      setChatLoading(true);
      const [stats, data] = await Promise.all([
        getChatMonitoringStats(),
        getConversations({ page: 1, limit: 50 }),
      ]);
      const reported = stats?.reportedConversations || 0;
      setReportedCount(reported);

      const reportedConvos = (data?.conversations || [])
        .filter((conversation) => conversation.isReported)
        .slice(0, 5);
      setChatNotifications(reportedConvos);
    } catch (error) {
      console.error("Failed to load chat notifications:", error);
    } finally {
      setChatLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReportedNotifications();
    setChatHasUnread(true);

    const interval = window.setInterval(loadReportedNotifications, POLL_INTERVAL_MS);
    return () => window.clearInterval(interval);
  }, [loadReportedNotifications]);

  const loadSubscriptionUnreadCount = useCallback(async (since) => {
    try {
      const res = await getRecentActivityCount(since);
      setSubscriptionUnreadCount(res.data?.data?.count || 0);
    } catch (error) {
      console.error("Failed to load subscription/verification notification count:", error);
    }
  }, []);

  useEffect(() => {
    if (!localStorage.getItem(SUBSCRIPTION_BELL_LAST_SEEN_KEY)) {
      localStorage.setItem(SUBSCRIPTION_BELL_LAST_SEEN_KEY, subscriptionLastSeenAt);
    }

    loadSubscriptionUnreadCount(subscriptionLastSeenAt);
    const interval = window.setInterval(
      () => loadSubscriptionUnreadCount(subscriptionLastSeenAt),
      POLL_INTERVAL_MS,
    );
    return () => window.clearInterval(interval);
  }, [subscriptionLastSeenAt, loadSubscriptionUnreadCount]);

  const loadSubscriptionActivity = useCallback(async () => {
    try {
      setSubscriptionActivityLoading(true);
      const res = await getRecentActivity(20);
      setSubscriptionActivity(res.data?.data?.items || []);
    } catch (error) {
      console.error("Failed to load subscription/verification activity:", error);
    } finally {
      setSubscriptionActivityLoading(false);
    }
  }, []);

  const loadAdminUnreadCount = useCallback(async () => {
    try {
      const res = await getAdminNotificationUnreadCount();
      setAdminUnreadCount(res.data?.data?.count || 0);
    } catch (error) {
      console.error("Failed to load admin notification count:", error);
    }
  }, []);

  useEffect(() => {
    loadAdminUnreadCount();
    const interval = window.setInterval(loadAdminUnreadCount, POLL_INTERVAL_MS);
    return () => window.clearInterval(interval);
  }, [loadAdminUnreadCount]);

  const loadAdminNotifications = useCallback(async () => {
    try {
      setAdminNotifLoading(true);
      const res = await getAdminNotifications(20);
      setAdminNotifications(res.data?.data?.items || []);

      if (res.data?.data?.items?.some((item) => !item.isRead)) {
        await markAllAdminNotificationsRead();
        setAdminUnreadCount(0);
      }
    } catch (error) {
      console.error("Failed to load admin notifications:", error);
    } finally {
      setAdminNotifLoading(false);
    }
  }, []);

  const toggleNotifications = () => {
    setNotifOpen((prev) => {
      const next = !prev;
      if (next) {
        loadReportedNotifications();
        loadSubscriptionActivity();
        loadAdminNotifications();

        setChatHasUnread(false);

        const now = new Date().toISOString();
        localStorage.setItem(SUBSCRIPTION_BELL_LAST_SEEN_KEY, now);
        setSubscriptionLastSeenAt(now);
        setSubscriptionUnreadCount(0);
      }
      return next;
    });
  };

  const handleAdminNotificationClick = (notification) => {
    setNotifOpen(false);

    if (!notification.isRead) {
      setAdminNotifications((prev) =>
        prev.map((item) => (item._id === notification._id ? { ...item, isRead: true } : item)),
      );
      setAdminUnreadCount((prev) => Math.max(0, prev - 1));
      markAdminNotificationRead(notification._id).catch((error) => {
        console.error("Failed to mark notification as read:", error);
      });
    }

    if (notification.redirectPath) navigate(notification.redirectPath);
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllAdminNotificationsRead();
      setAdminNotifications((prev) => prev.map((item) => ({ ...item, isRead: true })));
      setAdminUnreadCount(0);
    } catch (error) {
      console.error("Failed to mark all notifications as read:", error);
    }
  };

  const mergedNotifications = useMemo(() => {
    const chatItems = chatNotifications.map((conversation) => ({
      key: `chat-${conversation._id}`,
      title: "Reported conversation",
      titleClassName: "text-red-500",
      subtitle: `${userName(conversation.user1)} & ${userName(conversation.user2)}`,
      createdAt: conversation.updatedAt || conversation.createdAt || null,
      isRead: !chatHasUnread,
      onClick: () => {
        setNotifOpen(false);
        navigate("/chat-monitoring");
      },
    }));

    const subscriptionItems = subscriptionActivity.map((item) => {
      const label = activityTypeLabel[item.type] || { text: item.type, className: "text-slate-600" };
      return {
        key: `subver-${item.id}`,
        title: item.userName,
        subtitle: item.message,
        tag: label.text,
        titleClassName: label.className,
        createdAt: item.createdAt,
        isRead: true,
        onClick: () => {
          setNotifOpen(false);
          // Payment events aren't photo/Aadhaar verification attempts — that tab
          // has no data for them, so send those to Revenue Summary instead.
          if (item.type === "PAYMENT_SUCCESS" || item.type === "PAYMENT_FAILED") {
            navigate("/revenue");
          } else if (item.userId) {
            navigate(`/subscriptions-verification/${item.userId}`);
          }
        },
      };
    });

    const adminItems = adminNotifications.map((notification) => ({
      key: `admin-${notification._id}`,
      title: notification.title,
      subtitle: notification.message,
      createdAt: notification.createdAt,
      isRead: notification.isRead,
      onClick: () => handleAdminNotificationClick(notification),
    }));

    return [...chatItems, ...subscriptionItems, ...adminItems].sort((a, b) => {
      const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return timeB - timeA;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chatNotifications, chatHasUnread, subscriptionActivity, adminNotifications, navigate]);

  const totalUnreadCount =
    (chatHasUnread && reportedCount > 0 ? reportedCount : 0) +
    subscriptionUnreadCount +
    adminUnreadCount;

  const isNotificationsLoading = chatLoading || subscriptionActivityLoading || adminNotifLoading;

  return (
    <header className="flex h-16 items-center justify-between border-b bg-white px-6 max-lg:gap-2 max-sm:h-14 max-sm:px-3 max-lg:sm:px-5">
      <div className="flex min-w-0 items-center gap-1">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open menu"
          className="-ml-1 shrink-0 rounded-lg p-2 text-gray-700 hover:bg-gray-100 lg:hidden"
        >
          <FiMenu size={22} />
        </button>

        <h1 className="text-lg font-semibold max-lg:truncate max-sm:text-base">{pageTitle}</h1>
      </div>

      <div className="flex items-center gap-4 max-sm:shrink-0 max-sm:gap-1">
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={toggleNotifications}
            aria-label="Notifications"
            className="relative rounded-lg p-2.5 text-gray-600 hover:bg-gray-100"
          >
            <FiBell size={20} />
            {totalUnreadCount > 0 && (
              <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white ring-2 ring-white">
                {totalUnreadCount > 99 ? "99+" : totalUnreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 z-50 mt-2 w-96 rounded-lg border bg-white shadow-lg max-sm:fixed max-sm:inset-x-3 max-sm:top-14 max-sm:w-auto">
              <div className="flex items-center justify-between border-b px-4 py-3">
                <p className="font-semibold text-slate-900">Notifications</p>
                {adminUnreadCount > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    className="text-xs font-medium text-red-500 hover:text-red-700"
                  >
                    Mark all as read
                  </button>
                )}
              </div>

              <div className="max-h-96 overflow-y-auto max-sm:max-h-[60dvh]">
                {isNotificationsLoading && (
                  <p className="px-4 py-6 text-center text-sm text-slate-500">Loading...</p>
                )}

                {!isNotificationsLoading && mergedNotifications.length === 0 && (
                  <p className="px-4 py-6 text-center text-sm text-slate-500">
                    No recent activity right now.
                  </p>
                )}

                {!isNotificationsLoading &&
                  mergedNotifications.map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      onClick={item.onClick}
                      className={`relative block w-full border-b px-4 py-3 text-left last:border-b-0 hover:bg-slate-50 ${
                        item.isRead ? "" : "bg-red-50/40"
                      }`}
                    >
                      {!item.isRead && (
                        <span className="absolute left-1.5 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-red-500" />
                      )}
                      <div className="flex items-center justify-between gap-3 pl-2 max-sm:flex-col max-sm:items-start max-sm:gap-0.5">
                        <p
                          className={`min-w-0 text-sm font-medium text-slate-900 ${item.titleClassName || ""}`}
                        >
                          {item.title}
                        </p>
                        {item.createdAt && (
                          <span className="shrink-0 text-[11px] text-slate-400">
                            {new Date(item.createdAt).toLocaleString()}
                          </span>
                        )}
                      </div>
                      {item.tag && (
                        <p className={`mt-1 pl-2 text-xs font-semibold ${item.titleClassName || ""}`}>
                          {item.tag}
                        </p>
                      )}
                      {item.subtitle && (
                        <p className="mt-0.5 pl-2 text-xs text-slate-500">{item.subtitle}</p>
                      )}
                    </button>
                  ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  setNotifOpen(false);
                  navigate("/notifications");
                }}
                className="block w-full border-t px-4 py-3 text-center text-xs font-semibold text-red-500 transition hover:bg-slate-50 hover:text-red-700"
              >
                View all notifications
              </button>
            </div>
          )}
        </div>

        <div className="relative" ref={dropdownRef}>
    <button
  type="button"
  onClick={() => setOpen((prev) => !prev)}
  className="flex items-center gap-6 rounded-lg p-2 hover:bg-gray-100 max-sm:gap-1 max-sm:p-1.5"
>
  <div className="-ml-2 flex h-10 w-10 items-center justify-center rounded-full bg-gray-200 text-gray-500 max-sm:ml-0 max-sm:h-9 max-sm:w-9">
    <FiUser size={20} />
  </div>

  <div className="text-left max-sm:hidden">
    <p className="text-sm font-semibold text-gray-900">{role}</p>
    <p className="text-xs text-gray-500">{name}</p>
  </div>

  <FiChevronDown
    size={16}
    className={`ml-1 text-gray-400 transition-transform max-sm:ml-0 ${
      open ? "rotate-180" : ""
    }`}
  />
</button>

          {open && (
            <div className="absolute right-0 z-50 mt-2 w-56 rounded-lg border bg-white shadow-lg">
              <div className="border-b px-4 py-3">
                <p className="font-medium">{name}</p>
                <p className="text-xs text-gray-500">{role}</p>
              </div>

              <button
                onClick={() => {
                  setOpen(false);
                  navigate("/profile");
                }}
                className="block w-full px-4 py-2 text-left text-sm hover:bg-gray-100"
              >
                Profile
              </button>

              {false && (
                <button
                  onClick={handleLogout}
                  className="block w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                >
                  Logout
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
