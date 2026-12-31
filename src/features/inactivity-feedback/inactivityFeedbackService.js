import axiosInstance from "../../api/axios";

export const getInactiveUsers = async (params = {}) => {
  const response = await axiosInstance.get("/inactivity-feedback", { params });
  return response.data?.data || { items: [], total: 0, thresholdDays: 10 };
};

export const setInactivityOutreach = async (userId, contacted) => {
  const response = await axiosInstance.patch(
    `/inactivity-feedback/${userId}/outreach`,
    { contacted },
  );
  return response.data?.data;
};

export const exportInactiveUsers = async (params = {}) => {
  const response = await axiosInstance.get("/inactivity-feedback/export", {
    params,
    responseType: "blob",
  });

  const disposition = response.headers["content-disposition"] || "";
  const match = disposition.match(/filename="?([^"]+)"?/);

  return {
    blob: response.data,
    filename: match?.[1] || `inactive-users-${new Date().toISOString().slice(0, 10)}.csv`,
  };
};
