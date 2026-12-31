import axiosInstance from "../../api/axios";

export const getAllCastes = async (params = {}) => {
  try{
    const res = await axiosInstance.get("/caste", { params });
    return res.data;
  }catch(error){
    console.log(error);
    throw error;
  }
};

export const createCaste = async (payload) => {
  try{
    const res = await axiosInstance.post("/caste", payload);
    return res.data;
  }catch(error){
    console.log(error);
    throw error;
  }
};

export const updateCaste = async (id, payload) => {
  try{
    const res = await axiosInstance.patch(`/caste/${id}`, payload);
    return res.data;
  }catch(error){
    console.log(error);
    throw error;
  }
};

export const exportCastes = async (params = {}) => {
  const res = await axiosInstance.get("/caste/export", {
    params,
    responseType: "blob",
  });
  const disposition = res.headers["content-disposition"] || "";
  const filename = disposition.match(/filename="?([^";]+)"?/i)?.[1] || "castes-export.csv";
  return { blob: res.data, filename };
};

export const deleteCaste = async (id) => {
  try{
    const res = await axiosInstance.delete(`/caste/${id}`);
    return res.data;
  }
  catch(error){
    console.log(error);
  }
};
