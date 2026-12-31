import { useState } from "react";

const FileUploadField = ({
  label,
  required,
  error,
  accept,
  maxSizeMB = 5,
  onChange,
}) => {
  const [localError, setLocalError] = useState("");

  const handleFileChange = (file) => {
    if (!file) {
      setLocalError("");
      onChange(null);
      return;
    }

    if (file.size > maxSizeMB * 1024 * 1024) {
      setLocalError(`File is too large. Please choose a file smaller than ${maxSizeMB}MB.`);
      onChange(null);
      return;
    }

    setLocalError("");
    onChange(file);
  };

  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-gray-700">
        {label}
        {required && <span className="text-red-500"> *</span>}
      </label>

      <input
        type="file"
        accept={accept}
        onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none file:mr-3 file:rounded-md file:border-0 file:bg-red-50 file:px-3 file:py-1 file:text-sm file:font-medium file:text-red-600 hover:file:bg-red-100"
      />

      <p className="mt-1 text-xs text-gray-400">Max file size: {maxSizeMB}MB</p>

      {(localError || error) && (
        <p className="mt-1 text-xs text-red-500">{localError || error}</p>
      )}
    </div>
  );
};

export default FileUploadField;
