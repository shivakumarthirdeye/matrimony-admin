const apiOrigin = (() => {
  const apiUrl =
    import.meta.env.VITE_API_URL ||
    (import.meta.env.PROD ? "https://api.shubhakalyana.com/api/v1" : "");
  return apiUrl.replace(/\/api\/v1\/?$/, "").replace(/\/$/, "");
})();

// Uploaded files are normally a full S3 URL, but the upload middleware falls
// back to local disk storage (a bare relative key with no host) if the S3
// upload fails, so any relative path here is resolved against the API
// server's origin instead of the current page's origin.
export const resolveMediaUrl = (url) => {
  if (!url) return "";
  if (/^https?:\/\//i.test(url)) return url;
  const normalized = url.replace(/\\/g, "/").replace(/^\/?/, "/");
  return `${apiOrigin}${normalized}`;
};
