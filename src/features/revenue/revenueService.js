import axiosInstance from "../../api/axios";

export const getRevenueStats = () => axiosInstance.get("/dashboard/stats");

export const getRevenueOrders = (params = {}) =>
  axiosInstance.get("/payments/admin/orders", { params });

export const getRevenueTransactions = (params = {}) =>
  axiosInstance.get("/payments/admin/transactions", { params });

export const getRevenueSubscriptions = (params = {}) =>
  axiosInstance.get("/membership/admin/subscriptions", { params });

export const getExpiredSubscriptions = (params = {}) =>
  axiosInstance.get("/membership/admin/subscriptions", { params: { ...params, status: "EXPIRED" } });

export const getRevenueGrants = (params = {}) =>
  axiosInstance.get("/membership/admin/profile-grants", { params });

export const reconcileRevenueOrder = (orderId) =>
  axiosInstance.post(`/membership/admin/payments/${orderId}/reconcile`);

export const refundRevenueOrder = (orderId) =>
  axiosInstance.post(`/payments/admin/orders/${orderId}/refund`);

const revenueExportEndpoints = {
  orders: "/payments/admin/orders-export",
  transactions: "/payments/admin/transactions-export",
  subscriptions: "/membership/admin/subscriptions/export",
  expired: "/membership/admin/subscriptions/export",
  grants: "/membership/admin/profile-grants/export",
};
export const downloadRevenueCsv = async (section = "orders", params = {}) => {
  const endpoint = revenueExportEndpoints[section] || revenueExportEndpoints.orders;
  const response = await axiosInstance.get(endpoint, {
    params,
    responseType: "blob",
  });
  const disposition = response.headers["content-disposition"] || "";
  const filename = disposition.match(/filename="?([^";]+)"?/i)?.[1] || `revenue-${section}.csv`;
  const url = URL.createObjectURL(response.data);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};
