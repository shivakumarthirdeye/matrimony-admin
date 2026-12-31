import axiosInstance from "../../api/axios";

// TEMPORARY testing tool: mark a member's photo / Aadhaar verified or pending.
export const getTestVerificationUsers = (params = {}) =>
  axiosInstance.get("/test-verification/users", { params });

// body: { photoVerified: boolean } and/or { aadhaarVerified: boolean }
export const setTestVerification = (userId, body) =>
  axiosInstance.patch(`/test-verification/users/${userId}`, body);
