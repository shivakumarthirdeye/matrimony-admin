import axiosInstance from "../../api/axios";

export const fetchProfileCompletionData = async (params = {}) => {
  try {
    const res = await axiosInstance.get("/user-by-admin/profile-completion", { params });

    return res.data;
  } catch (error) {
    console.error("Error fetching profile completion data:", error);
    throw error;
  }
};

export const fetchUserProfileDetails = async (userId) => {
  try {
    const res = await axiosInstance.get(`/user-by-admin/${userId}`);

    return res.data;
  } catch (error) {
    console.error("Error fetching user profile details:", error);
    throw error;
  }
};

