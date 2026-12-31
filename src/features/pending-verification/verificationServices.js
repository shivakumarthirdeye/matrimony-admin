import axiosInstance from "../../api/axios";

export const getPendingVerification = async (params = {}) => {
  const res = await axiosInstance.get("/verification/pending-verification", { params });
  return res.data.data;
};

export const getApprovedProfiles = async (params = {}) => {
  const res = await axiosInstance.get("/verification/all-user", {
    params: { ...params, verificationStatus: "VERIFIED" },
  });
  return res.data.data;
};

export const getUnverifiedUserById = async (id) => {
  const res = await axiosInstance.get(`/verification/unverified-user/${id}`);
  return res.data.data;
};

export const approveUnverifiedUser = async (id) => {
  const res = await axiosInstance.patch(`/verification/unverified-user/${id}/approve`);
  return res.data.data;
};

export const rejectUnverifiedUser = async (id, reason) => {
  const res = await axiosInstance.patch(`/verification/unverified-user/${id}/reject`, {
    reason,
  });
  return res.data.data;
};
