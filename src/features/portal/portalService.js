import axiosInstance from "../../api/axios";


export const getAllPortalUsers = async (params = {}) => {
  const res = await axiosInstance.get("/portal-users", { params });
  return res.data;
};

export const exportPortalUsers = async (params = {}) => {
  const res = await axiosInstance.get("/portal-users/export", {
    params,
    responseType: "blob",
  });
  const disposition = res.headers["content-disposition"] || "";
  const filename = disposition.match(/filename="?([^";]+)"?/i)?.[1] || "portal-users.csv";
  return { blob: res.data, filename };
};

// BDM / Business Associate sourcing report (CSV download).
export const downloadSourcingReport = async (params = {}) => {
  let res;
  try {
    res = await axiosInstance.get("/portal-users/sourcing-report/export", {
      params,
      responseType: "blob",
    });
  } catch (error) {
    // Error bodies come back as a Blob too; read the server's message.
    let message = "Failed to download the report.";
    try {
      const text = await error?.response?.data?.text?.();
      message = JSON.parse(text || "{}").message || message;
    } catch {
      // keep the default message
    }
    throw new Error(message);
  }
  const disposition = res.headers["content-disposition"] || "";
  const filename = disposition.match(/filename="?([^";]+)"?/i)?.[1] || "sourcing-report.csv";
  const url = URL.createObjectURL(res.data);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};

// Name and role for a BDM / Associate ID (SKE0007 / SKA0001); role limits
// it to SALES_CONSULTANT or BUSINESS_ASSOCIATE.
export const lookupSourcingPerson = async (code, role) => {
  const res = await axiosInstance.get("/portal-users/sourcing-lookup", { params: { code, role } });
  return res.data?.data;
};

// Active BDMs (role SALES_CONSULTANT) or Business Associates for the RM's
// searchable source dropdown.
export const listSourcingPeople = async (role) => {
  const res = await axiosInstance.get("/portal-users/sourcing-people", { params: { role } });
  return res.data?.data || [];
};

// Columns the Onboarding Source Report can include.
export const getReportColumns = async () => {
  const res = await axiosInstance.get("/portal-users/sourcing-report/columns");
  return res.data?.data || [];
};

// "My Performance" (BDM / Business Associate).
export const getMyPerformance = async (params = {}) => {
  const res = await axiosInstance.get("/portal-users/me/performance", { params });
  return res.data?.data;
};

export const getPortalUserById = async (id) => {
  const res = await axiosInstance.get(`/portal-users/${id}`);
  return res.data;
};

const DOCUMENT_FIELDS = {
  aadhaarCard: "aadhaarcard",
  panCard: "pancard",
  salarySlip: "salaryslip",
  educationCertificate: "educationcertificate",
  relievingLetter: "relievingletter",
};

const buildPortalUserFormData = (payload) => {
  const formData = new FormData();
  const { documents, ...fields } = payload;

  Object.entries(fields).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      formData.append(key, value);
    }
  });

  Object.entries(DOCUMENT_FIELDS).forEach(([key, fieldName]) => {
    const file = documents?.[key];
    if (file instanceof File) {
      formData.append(fieldName, file);
    }
  });

  return formData;
};

export const createPortalUser = async (payload) => {
  const res = await axiosInstance.post(
    "/portal-users",
    buildPortalUserFormData(payload),
    { headers: { "Content-Type": "multipart/form-data" } }
  );
  return res.data;
};

export const updatePortalUser = async (id, payload) => {
  const res = await axiosInstance.patch(
    `/portal-users/${id}`,
    buildPortalUserFormData(payload),
    { headers: { "Content-Type": "multipart/form-data" } }
  );
  return res.data;
};

export const activatePortalUser = async (id, payload = {}) => {
  const res = await axiosInstance.patch(`/portal-users/${id}/activate`, payload);
  return res.data;
};

export const deactivatePortalUser = async (id, payload = {}) => {
  const res = await axiosInstance.patch(`/portal-users/${id}/deactivate`, payload);
  return res.data;
};

export const resetPortalUserPassword = async (id, payload) => {
  const res = await axiosInstance.patch(
    `/portal-users/${id}/reset-password`,
    payload
  );

  return res.data;
};

export const deletePortalUser = async (id) => {
  const res = await axiosInstance.delete(`/portal-users/${id}`);
  return res.data;
};
