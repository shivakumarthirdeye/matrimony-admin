import axiosInstance from "../../api/axios";

// Get all contacts
export const getContactsService = async () => {
  try {
    const response = await axiosInstance.get("/contact");
    return response.data;
  } catch (error) {
    console.error("Error fetching contacts:", error);
    throw error;
  }
};

// Get single contact by ID
export const getContactByIdService = async (id) => {
  try {
    const response = await axiosInstance.get(`/contact/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching contact with ID ${id}:`, error);
    throw error;
  }
};

// Create new contact
export const createContactService = async (contactData) => {
  try {
    const response = await axiosInstance.post("/contact", contactData);
    return response.data;
  } catch (error) {
    console.error("Error creating contact:", error);
    throw error;
  }
};

// Update contact (general update)
export const updateContactService = async (id, contactData) => {
  try {
    const response = await axiosInstance.patch(`/contact/${id}`, contactData);
    return response.data;
  } catch (error) {
    console.error(`Error updating contact with ID ${id}:`, error);
    throw error;
  }
};

// Update contact status specifically
export const updateContactStatusService = async (id, status) => {
  try {
    const response = await axiosInstance.patch(`/contact/${id}`, { status });
    return response.data;
  } catch (error) {
    console.error(`Error updating contact status for ID ${id}:`, error);
    throw error;
  }
};

// Delete contact
export const deleteContactService = async (id) => {
  try {
    const response = await axiosInstance.delete(`/contact/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Error deleting contact with ID ${id}:`, error);
    throw error;
  }
};

// Search contacts by name or phone
export const searchContactsService = async (searchTerm) => {
  try {
    const response = await axiosInstance.get("/contact", {
      params: { search: searchTerm },
    });
    return response.data;
  } catch (error) {
    console.error("Error searching contacts:", error);
    throw error;
  }
};

// Get contacts by status
export const getContactsByStatusService = async (status) => {
  try {
    const response = await axiosInstance.get("/contact", {
      params: { status },
    });
    return response.data;
  } catch (error) {
    console.error(`Error fetching contacts with status ${status}:`, error);
    throw error;
  }
};

// Bulk delete contacts
export const bulkDeleteContactsService = async (ids) => {
  try {
    const response = await axiosInstance.post("/contact/bulk-delete", { ids });
    return response.data;
  } catch (error) {
    console.error("Error bulk deleting contacts:", error);
    throw error;
  }
};

export const exportContactsService = async (params = {}) => {
  const response = await axiosInstance.get("/contact/export", {
    params,
    responseType: "blob",
  });
  const disposition = response.headers["content-disposition"] || "";
  const filename = disposition.match(/filename="?([^";]+)"?/i)?.[1] || "contact-messages-export.csv";
  return { blob: response.data, filename };
};

// Export all services as default object
export default {
  getContactsService,
  getContactByIdService,
  createContactService,
  updateContactService,
  updateContactStatusService,
  deleteContactService,
  searchContactsService,
  getContactsByStatusService,
  bulkDeleteContactsService,
  exportContactsService,
};
