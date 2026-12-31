import axiosInstance from "../../api/axios";

export const getComplaints = async (params = {}) => {
  const response = await axiosInstance.get("/complaints", { params });
  return response.data?.data?.complaints || [];
};

export const exportComplaints = async (params = {}) => {
  const response = await axiosInstance.get("/complaints/export", {
    params,
    responseType: "blob",
  });
  const disposition = response.headers["content-disposition"] || "";
  const filename = disposition.match(/filename="?([^";]+)"?/i)?.[1] || "complaints-export.csv";
  return { blob: response.data, filename };
};

export const updateComplaintStatus = async (complaintId, status, note) => {
  const response = await axiosInstance.patch(`/complaints/${complaintId}`, { status, note });
  return response.data;
};

export const getComplaintById = async (complaintId) => {
  const response = await axiosInstance.get(`/complaints/${complaintId}`);
  return response.data?.data?.complaint;
};

export const blockComplaintUser = async (complaintId) => {
  const response = await axiosInstance.post(`/complaints/${complaintId}/block`);
  return response.data?.data?.complaint;
};

export const unblockComplaintUser = async (complaintId) => {
  const response = await axiosInstance.post(`/complaints/${complaintId}/unblock`);
  return response.data?.data?.complaint;
};

export const getComplaintChatMessages = async (chatId) => {
  const response = await axiosInstance.get(`/admin/chat/${chatId}/messages`, {
    params: { page: 1, limit: 50 },
  });
  return response.data?.data?.messages || [];
};
