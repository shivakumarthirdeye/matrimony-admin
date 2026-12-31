import { useState } from "react";
import { FiX, FiChevronLeft, FiChevronRight } from "react-icons/fi";

// Fullscreen multi-image viewer with prev/next navigation, for browsing a
// whole gallery-photos array (unlike MediaLightbox, which only shows one).
const GalleryLightbox = ({ images = [], startIndex = 0, onClose }) => {
  const [index, setIndex] = useState(startIndex);

  if (!images.length) return null;

  const current = images[index];

  const goPrev = (event) => {
    event.stopPropagation();
    setIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const goNext = (event) => {
    event.stopPropagation();
    setIndex((prev) => (prev + 1) % images.length);
  };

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

      {images.length > 1 ? (
        <p className="absolute left-4 top-4 text-sm font-medium text-white">
          {index + 1} / {images.length}
        </p>
      ) : null}

      {images.length > 1 ? (
        <button
          type="button"
          onClick={goPrev}
          aria-label="Previous photo"
          className="absolute left-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
        >
          <FiChevronLeft size={26} />
        </button>
      ) : null}

      <img
        src={current?.url}
        alt="Gallery preview"
        className="max-h-[90vh] max-w-[90vw] rounded-lg object-contain"
        onClick={(event) => event.stopPropagation()}
      />

      {images.length > 1 ? (
        <button
          type="button"
          onClick={goNext}
          aria-label="Next photo"
          className="absolute right-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
        >
          <FiChevronRight size={26} />
        </button>
      ) : null}
    </div>
  );
};

export default GalleryLightbox;
