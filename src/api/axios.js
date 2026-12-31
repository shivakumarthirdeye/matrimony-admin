import axios from "axios";

// Production always uses the live API; local dev uses the local server.
// VITE_API_URL, if set, still overrides both.
const baseURL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD
    ? "https://api.shubhakalyana.com/api/v1"
    : "http://localhost:8080/api/v1");

const axiosInstance = axios.create({
  baseURL: baseURL.replace(/\/+$/, ""),
  withCredentials: true,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

// The instance sets a default "Content-Type: application/json" header above,
// which axios does not always strip for FormData requests (e.g. vendor/user
// image uploads) -- when it isn't stripped, the browser never adds its own
// multipart boundary, the request goes out as JSON, and any File value
// inside the payload silently serializes to "{}". Force it off here so file
// uploads always get a proper multipart/form-data content type.
axiosInstance.interceptors.request.use((config) => {
  if (config.data instanceof FormData) {
    if (typeof config.headers?.delete === "function") {
      config.headers.delete("Content-Type");
    } else if (config.headers) {
      delete config.headers["Content-Type"];
    }
  }
  return config;
});

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const payload = error.response?.data;
    error.status = error.response?.status;
    error.data = payload;
    error.message =
      payload?.message ||
      (error.code === "ERR_NETWORK"
        ? "Unable to reach the server. Please check your connection and try again."
        : error.message || "Unable to complete request");

    if (error.status === 401) {
      localStorage.removeItem("role");
    }

    return Promise.reject(error);
  },
);

export default axiosInstance;
