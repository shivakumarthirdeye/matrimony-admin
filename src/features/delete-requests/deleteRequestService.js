import axiosInstance from "../../api/axios";

export const getDeletionRequests = async (params = {}) => {
  const response = await axiosInstance.get("/deletion-requests", { params });
  return response.data?.data?.requests || [];
};

export const exportDeletionRequests = async (params = {}) => {
  const response = await axiosInstance.get("/deletion-requests/export", {
    params,
    responseType: "blob",
  });
  const disposition = response.headers["content-disposition"] || "";
  const filename = disposition.match(/filename="?([^";]+)"?/i)?.[1] || "delete-account-requests.csv";
  return { blob: response.data, filename };
};

export const actionDeletionRequest = async (requestId, action) => {
  const response = await axiosInstance.patch(`/deletion-requests/${requestId}`, { action });
  return response.data;
};
