import axiosInstance from "../../api/axios";

// ------------------------
// GET ALL VENDORS
// ------------------------
export const getAllVendors = async (params = {}) => {
  const res = await axiosInstance.get("/vendor", { params });
  return res.data;
};

export const exportVendors = async (params = {}) => {
  const res = await axiosInstance.get("/vendor/export", {
    params,
    responseType: "blob",
  });
  const disposition = res.headers["content-disposition"] || "";
  const filename = disposition.match(/filename="?([^";]+)"?/i)?.[1] || "vendors-export.csv";
  return { blob: res.data, filename };
};

// ------------------------
// GET VENDOR BY ID
// ------------------------
export const getVendorById = async (id) => {
  const res = await axiosInstance.get(`/vendor/${id}`);
  return res.data;
};

// ------------------------
// CREATE VENDOR
// (supports JSON + FormData)
// ------------------------
export const createVendor = async (payload) => {
  let dataToSend = payload;

  // If payload contains file → convert to FormData
  if (payload instanceof FormData === false && hasFile(payload)) {
    dataToSend = objectToFormData(payload);
  }

  const res = await axiosInstance.post("/vendor", dataToSend);
  return res.data;
};

// ------------------------
// UPDATE VENDOR
// ------------------------
export const updateVendor = async (id, payload) => {
  let dataToSend = payload;

  if (payload instanceof FormData === false && hasFile(payload)) {
    dataToSend = objectToFormData(payload);
  }

  const res = await axiosInstance.patch(`/vendor/${id}`, dataToSend);
  return res.data;
};

// ------------------------
// ACTIVATE / DEACTIVATE VENDOR
// ------------------------
export const setVendorStatus = async (id, isActive) => {
  const res = await axiosInstance.patch(`/vendor/${id}/status`, { isActive });
  return res.data;
};

// ------------------------
// DELETE VENDOR
// ------------------------
export const deleteVendor = async (id) => {
  const res = await axiosInstance.delete(`/vendor/${id}`);
  return res.data;
};



// ======================================================
// 🔧 HELPERS (DO NOT TOUCH)
// ======================================================

// Detect file in object
const hasFile = (obj) => {
  return Object.values(obj).some(
    (val) =>
      val instanceof File ||
      val instanceof Blob ||
      (Array.isArray(val) && val[0] instanceof File)
  );
};

// Convert object → FormData
const objectToFormData = (obj) => {
  const formData = new FormData();

  Object.keys(obj).forEach((key) => {
    const value = obj[key];

    if (Array.isArray(value)) {
      value.forEach((item) => formData.append(key, item));
    } else {
      formData.append(key, value);
    }
  });

  return formData;
};
