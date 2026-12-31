import { useState } from "react";
import { preparePhotosForUpload } from "../../../utils/compressImage";

const ImageUploadField = ({
  label,
  error,
  multiple = true,
  accept = "image/*",
  onChange,
}) => {
  const [localError, setLocalError] = useState("");

  // Any size is allowed: large photos are compressed before upload.
  const handleFilesChange = async (files) => {
    const { accepted, rejected: oversized } = await preparePhotosForUpload(files);

    setLocalError(
      oversized.length
        ? `${oversized.map((f) => f.name).join(", ")} could not be processed and ${oversized.length > 1 ? "were" : "was"} not added. Please choose a different photo.`
        : "",
    );

    onChange(accepted);
  };

  return (
    <div className="md:col-span-2">
      <label className="mb-1 block text-sm font-medium text-gray-700">
        {label}
      </label>

      <input
        type="file"
        multiple={multiple}
        accept={accept}
        onChange={(e) => handleFilesChange(Array.from(e.target.files || []))}
        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none file:mr-3 file:rounded-md file:border-0 file:bg-red-50 file:px-3 file:py-1 file:text-sm file:font-medium file:text-red-600 hover:file:bg-red-100"
      />

      <p className="mt-1 text-xs text-gray-500">
        Upload profile photos. First selected image can be used as profile photo.
      </p>

      {(localError || error) && (
        <p className="mt-1 text-xs text-red-500">{localError || error}</p>
      )}
    </div>
  );
};

export default ImageUploadField;
