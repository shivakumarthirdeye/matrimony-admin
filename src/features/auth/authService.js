import axiosInstance from "../../api/axios";

export const loginService = (payload) =>
  axiosInstance.post("/auth/portal-login", payload).then((res) => res.data);

export const getMeService = () =>
  axiosInstance.get("/auth/portal-me").then((res) => res.data);

export const updatePortalProfileService = (payload) =>
  axiosInstance.patch("/auth/portal-me", payload).then((res) => res.data);

export const logoutService = () =>
  axiosInstance.post("/auth/portal-logout").then((res) => {
    localStorage.removeItem("role");
    return res.data;
  });
