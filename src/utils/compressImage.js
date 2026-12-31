// Shrinks a large photo in the browser before it is uploaded, so staff can
// pick a photo of any size (e.g. a 12-48MP phone photo) and the upload stays
// small and fast. The server compresses again before storing.
//
// Photos at or under COMPRESS_OVER_BYTES are uploaded unchanged. Anything
// that can't be decoded (or doesn't get smaller) is returned as-is.

const COMPRESS_OVER_BYTES = 1.5 * 1024 * 1024;
const MAX_SIDE = 2000;
const JPEG_QUALITY = 0.85;

const loadImage = (file) =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve({ img, url });
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Unable to read image"));
    };
    img.src = url;
  });

export const compressPhotoForUpload = async (file) => {
  if (!file || !String(file.type || "").startsWith("image/")) return file;
  if (file.size <= COMPRESS_OVER_BYTES) return file;

  let loaded;
  try {
    loaded = await loadImage(file);
    const { img } = loaded;
    const width = img.naturalWidth;
    const height = img.naturalHeight;
    if (!width || !height) return file;

    const scale = Math.min(1, MAX_SIDE / Math.max(width, height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));

    const context = canvas.getContext("2d");
    if (!context) return file;
    // Transparent PNGs get a white background instead of black.
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(img, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", JPEG_QUALITY));
    if (!blob || blob.size >= file.size) return file;

    const baseName = String(file.name || "photo").replace(/\.[^.]+$/, "") || "photo";
    return new File([blob], `${baseName}.jpg`, { type: "image/jpeg", lastModified: Date.now() });
  } catch {
    return file;
  } finally {
    if (loaded?.url) URL.revokeObjectURL(loaded.url);
  }
};

// Safety cap for a photo that could not be compressed at all (matches the
// server's limit). Photos of any size can be picked otherwise.
export const MAX_PHOTO_UPLOAD_BYTES = 25 * 1024 * 1024;

// Compresses each photo; returns { accepted, rejected } (rejected = still too
// large after compression, i.e. could not be processed).
export const preparePhotosForUpload = async (files) => {
  const ready = await Promise.all(files.map((file) => compressPhotoForUpload(file)));
  const accepted = [];
  const rejected = [];
  ready.forEach((file, index) => {
    if (file.size > MAX_PHOTO_UPLOAD_BYTES) rejected.push(files[index]);
    else accepted.push(file);
  });
  return { accepted, rejected };
};
