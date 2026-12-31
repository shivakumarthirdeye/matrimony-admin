import axiosInstance from "../../api/axios";

export const getRelationshipStats = async () => {
  const response = await axiosInstance.get("/relationship/admin/stats");
  return response.data?.data?.stats || {};
};

export const getRelationshipInterests = async (params = {}) => {
  const response = await axiosInstance.get("/relationship/admin/interests", { params });
  return response.data?.data || { interests: [], pagination: {} };
};

export const getRelationshipRequests = async (params = {}) => {
  const response = await axiosInstance.get("/relationship/admin/requests", { params });
  return response.data?.data || { requests: [], pagination: {} };
};

export const getRelationshipConnections = async (params = {}) => {
  const response = await axiosInstance.get("/relationship/admin/connections", { params });
  return response.data?.data || { connections: [], pagination: {} };
};
