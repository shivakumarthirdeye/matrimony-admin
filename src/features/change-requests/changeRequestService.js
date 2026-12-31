import axiosInstance from "../../api/axios";

export const getChangeRequests = async (params = {}) => {
  const response = await axiosInstance.get("/change-requests", { params });
  return response.data?.data?.requests || [];
};

export const actionChangeRequest = async (profileId, requestId, action) => {
  const response = await axiosInstance.patch(`/change-requests/${profileId}/${requestId}`, {
    action,
  });
  return response.data;
};