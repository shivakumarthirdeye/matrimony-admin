import axiosInstance from "../../api/axios";

export const getVerificationTrackingOverview = (params = {}) =>
  axiosInstance.get("/subscription-verification/overview", { params });

export const getVerificationTrackingDetail = (userId) =>
  axiosInstance.get(`/subscription-verification/${userId}`);

export const getRecentActivity = (limit = 20) =>
  axiosInstance.get("/subscription-verification/recent-activity", { params: { limit } });

export const getRecentActivityCount = (since) =>
  axiosInstance.get("/subscription-verification/recent-activity/count", { params: { since } });
