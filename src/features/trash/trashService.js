import axiosInstance from "../../api/axios";

/* =========================================================
   GET TRASHED USERS
========================================================= */

export const getTrashedUsers = async (params = {}) => {
  const res = await axiosInstance.get(
    "/verification/trash-user",
    {
      params,
    },
  );

  return res.data;
};

/* =========================================================
   TRASH DETAIL / RESTORE / PERMANENT DELETE
========================================================= */

export const getTrashedUserDetails = async (userId) => {
  const res = await axiosInstance.get(`/verification/trash-user/${userId}`);
  return res.data?.data;
};

export const restoreTrashedUser = async (userId) => {
  const res = await axiosInstance.patch(`/verification/trash-user/${userId}/restore`);
  return res.data?.data;
};

export const permanentlyDeleteTrashedUser = async (userId) => {
  const res = await axiosInstance.delete(`/verification/trash-user/${userId}/permanent`);
  return res.data?.data;
};
