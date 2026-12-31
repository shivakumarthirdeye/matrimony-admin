import { useEffect, useRef, useState } from "react";
import { preparePhotosForUpload } from "../../../utils/compressImage";

const AdminProfilePhotoField = ({ label, value, existingUrl, error, onChange }) => {
  const inputRef = useRef(null);
  const [localError, setLocalError] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");

  useEffect(() => {
    if (!(value instanceof File)) {
      setPreviewUrl("");
      return undefined;
    }

    const objectUrl = URL.createObjectURL(value);
    setPreviewUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [value]);

  // Any size is allowed: large photos are compressed before upload.
  const handleFileChange = async (file) => {
    if (!file) return;

    const { accepted } = await preparePhotosForUpload([file]);
    if (!accepted.length) {
      setLocalError(`${file.name} could not be processed. Please choose a different photo.`);
      return;
    }

    setLocalError("");
    onChange(accepted[0]);
  };

  const displayUrl = previewUrl || existingUrl;

  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-gray-700">{label}</label>

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="group relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-lg border border-gray-300 bg-gray-50"
      >
        {displayUrl ? (
          <img src={displayUrl} alt={label} className="h-full w-full object-cover" />
        ) : (
          <span className="text-xs text-gray-400">No photo</span>
        )}
        <span className="absolute inset-0 flex items-center justify-center bg-black/0 text-xs font-medium text-white opacity-0 transition group-hover:bg-black/40 group-hover:opacity-100">
          {displayUrl ? "Replace" : "Upload"}
        </span>
      </button>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(event) => handleFileChange(event.target.files?.[0])}
      />

      {(localError || error) && (
        <p className="mt-1 text-xs text-red-500">{localError || error}</p>
      )}
    </div>
  );
};

export default AdminProfilePhotoField;
