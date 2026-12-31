import axiosInstance from "./axios";

export const getAdminNotifications = (limit = 20, page = 1) =>
  axiosInstance.get("/admin-notifications", { params: { limit, page } });


export const getAdminNotificationUnreadCount = () =>
  axiosInstance.get("/admin-notifications/unread-count");

export const markAdminNotificationRead = (id) =>
  axiosInstance.patch(`/admin-notifications/${id}/read`);

export const markAllAdminNotificationsRead = () =>
  axiosInstance.patch("/admin-notifications/mark-all-read");
