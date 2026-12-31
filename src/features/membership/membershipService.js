import axiosInstance from "../../api/axios";

export const getMembershipPlans = (params = {}) =>
  axiosInstance.get("/membership/admin/plans", { params });

export const exportMembershipPlans = async (params = {}) => {
  const response = await axiosInstance.get("/membership/admin/plans/export", {
    params,
    responseType: "blob",
  });
  const disposition = response.headers["content-disposition"] || "";
  const filename = disposition.match(/filename="?([^";]+)"?/i)?.[1] || "membership-plans.csv";
  return { blob: response.data, filename };
};

export const getMembershipBenefitCatalog = () =>
  axiosInstance.get("/membership/benefits");

export const createMembershipPlan = (payload) =>
  axiosInstance.post("/membership/admin/plans", payload);

export const updateMembershipPlan = (planId, payload) =>
  axiosInstance.patch(`/membership/admin/plans/${planId}`, payload);

export const setMembershipPlanStatus = (planId, isActive) =>
  axiosInstance.patch(
    `/membership/admin/plans/${planId}/${isActive ? "activate" : "deactivate"}`
  );

export const deleteMembershipPlan = (planId) =>
  axiosInstance.delete(`/membership/admin/plans/${planId}`);
