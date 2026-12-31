import axiosInstance from "../../api/axios";

export const getChatMonitoringStats = async () => {
  const response = await axiosInstance.get("/admin/chat/stats");
  return response.data?.data?.stats || {};
};

export const getConversations = async (params = {}) => {
  const response = await axiosInstance.get("/admin/chat/conversations", { params });
  return response.data?.data || { conversations: [], pagination: {} };
};

export const getConversationMessages = async (chatId, params = {}) => {
  const response = await axiosInstance.get(`/admin/chat/${chatId}/messages`, { params });
  return response.data?.data || { messages: [], pagination: {} };
};

export const exportConversation = async (chatId) => {
  const response = await axiosInstance.get(`/admin/chat/${chatId}/export`, {
    responseType: "blob",
  });
  const disposition = response.headers["content-disposition"] || "";
  const encodedFilename = disposition.match(/filename\*=UTF-8''([^;]+)/i)?.[1];
  const filename = encodedFilename
    ? decodeURIComponent(encodedFilename)
    : disposition.match(/filename="?([^";]+)"?/i)?.[1] || `chat-${chatId}.pdf`;
  const blob = response.data instanceof Blob
    ? response.data
    : new Blob([response.data], { type: "application/pdf" });
  return { blob, filename };
};

