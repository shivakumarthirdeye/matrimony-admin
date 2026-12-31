import { FiUpload, FiX } from "react-icons/fi";

const ImagePreviewUpload = ({
  label = "Upload Image",
  value = null,
  previewUrl = "",
  onChange,
  onRemove,
  accept = "image/png,image/jpeg,image/webp",
}) => {
  const imageSrc = value ? URL.createObjectURL(value) : previewUrl;

  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-gray-700">
        {label}
      </label>

      <div className="relative flex min-h-[170px] flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 bg-gray-50 px-4 py-6 text-center">
        {imageSrc ? (
          <>
            <img
              src={imageSrc}
              alt="Preview"
              className="h-32 w-32 rounded-xl object-cover border"
            />

            <button
              type="button"
              onClick={onRemove}
              className="absolute right-3 top-3 rounded-full bg-white p-1.5 text-gray-600 shadow hover:text-red-500"
            >
              <FiX size={16} />
            </button>
          </>
        ) : (
          <>
            <div className="mb-4 rounded-lg bg-white p-3 shadow-sm">
              <FiUpload size={22} />
            </div>

            <p className="text-sm text-gray-500">
              Choose a file or drag & drop it here
            </p>

            <p className="mt-1 text-xs text-gray-400">
              JPEG, PNG, WEBP formats, up to 5MB
            </p>
          </>
        )}

        <input
          id="image-upload"
          type="file"
          accept={accept}
          className="hidden"
          onChange={(e) => onChange(e.target.files?.[0] || null)}
        />

        <label
          htmlFor="image-upload"
          className="mt-5 cursor-pointer rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
        >
          {imageSrc ? "Change Image" : "Upload"}
        </label>
      </div>
    </div>
  );
};

export default ImagePreviewUpload;