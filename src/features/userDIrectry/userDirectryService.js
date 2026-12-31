import axiosInstance from "../../api/axios";

/* =========================================================
   GET ALL USERS
========================================================= */

export const getAllUsers = async (params = {}) => {
  const res = await axiosInstance.get(
    "/verification/all-user",
    {
      params,
    },
  );

  return res.data;
};

/* =========================================================
   EXPORT USERS
========================================================= */

export const exportUsers = async (params = {}) => {
  const res = await axiosInstance.get(
    "/verification/all-user/export",
    {
      params,
      responseType: "blob",
    },
  );

  const disposition =
    res.headers["content-disposition"] || "";

  const filename =
    disposition.match(
      /filename="?([^";]+)"?/i,
    )?.[1] || "users-export.csv";

  return {
    blob: res.data,
    filename,
  };
};

/* =========================================================
   GET USER BY ID
========================================================= */

export const getUserById = async (id) => {
  const res = await axiosInstance.get(
    `/user-by-admin/${id}`,
  );

  return res.data;
};

/* =========================================================
   CREATE USER
========================================================= */

export const createUser = async (payload) => {
  const res = await axiosInstance.post(
    "/user-by-admin",
    payload,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    },
  );

  return res.data;
};

/* =========================================================
   UPDATE USER
========================================================= */

export const updateUser = async (id, payload) => {
  const res = await axiosInstance.patch(
    `/user-by-admin/${id}`,
    payload,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    },
  );

  return res.data;
};

/* =========================================================
   CHECK CONTACT AVAILABILITY
========================================================= */

export const checkContactAvailability = async ({
  mobile,
  email,
  excludeId,
}) => {
  const res = await axiosInstance.get(
    "/user-by-admin/check-contact",
    {
      params: {
        mobile,
        email,
        excludeId,
      },
    },
  );

  return res.data;
};

/* =========================================================
   DELETE USER
========================================================= */

export const deleteUser = async (id) => {
  const res = await axiosInstance.delete(
    `/user-by-admin/${id}`,
  );

  return res.data;
};

/* =========================================================
   GET CASTES
========================================================= */

export const getCastes = async () => {
  const fetchPage = async (page) => {
    const res = await axiosInstance.get("/caste", {
      params: {
        page,
        limit: 100,
        sortBy: "casteName",
        sortOrder: "asc",
      },
    });

    return res.data.data;
  };

  const firstPage = await fetchPage(1);

  const totalPages = Number(
    firstPage?.pagination?.totalPages || 1,
  );

  const remainingPages = await Promise.all(
    Array.from(
      {
        length: Math.max(
          totalPages - 1,
          0,
        ),
      },
      (_, index) => fetchPage(index + 2),
    ),
  );

  return {
    ...firstPage,

    castes: [
      ...(firstPage?.castes || []),
      ...remainingPages.flatMap(
        (page) => page?.castes || [],
      ),
    ],
  };
};

/* =========================================================
   ACTIVATE USER
========================================================= */

export const activateUser = async (id) => {
  const res = await axiosInstance.patch(
    `/user-by-admin/${id}/activate`,
  );

  return res.data;
};

/* =========================================================
   CLEAR RECENTLY UPDATED FLAG
========================================================= */

export const clearRecentlyUpdatedFlag = async (
  profileId,
) => {
  const res = await axiosInstance.patch(
    `/verification/all-user/${profileId}/clear-flag`,
  );

  return res.data;
};

/* =========================================================
   RECENTLY UPDATED COUNT
========================================================= */

export const getRecentlyUpdatedCount =
  async () => {
    const res = await axiosInstance.get(
      "/verification/all-user/recently-updated-count",
    );

    return res.data?.data?.count || 0;
  };

/* =========================================================
   DEACTIVATE USER
========================================================= */

export const deactivateUser = async (id) => {
  const res = await axiosInstance.patch(
    `/user-by-admin/${id}/deactivate`,
  );

  return res.data;
};