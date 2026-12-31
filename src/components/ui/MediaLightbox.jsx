import { FiX } from "react-icons/fi";

// Fullscreen in-app preview for a document/photo thumbnail, used instead of
// opening the raw file URL (an S3 link) in a new browser tab.
const MediaLightbox = ({ src, title, onClose }) => {
  if (!src) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close preview"
        className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
      >
        <FiX size={22} />
      </button>

      {title ? (
        <p className="absolute left-4 top-4 text-sm font-medium text-white">{title}</p>
      ) : null}

      <img
        src={src}
        alt={title || "Preview"}
        className="max-h-[90vh] max-w-[90vw] rounded-lg object-contain"
        onClick={(event) => event.stopPropagation()}
      />
    </div>
  );
};

export default MediaLightbox;
