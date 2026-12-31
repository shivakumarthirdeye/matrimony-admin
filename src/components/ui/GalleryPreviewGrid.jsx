import { useState } from "react";
import GalleryLightbox from "./GalleryLightbox";

// Compact "3 boxes, 3rd faded with +N More" preview for a user's gallery
// photos -- click any tile to browse the full set in GalleryLightbox.
const GalleryPreviewGrid = ({ photos = [], title = "Gallery Photos" }) => {
  const [lightboxIndex, setLightboxIndex] = useState(null);

  if (!photos.length) return null;

  const visible = photos.slice(0, 3);
  const remaining = photos.length - 2;
  const showOverlayOnLast = photos.length > 3;

  return (
    <div className="mt-4">
      <p className="mb-3 text-xs font-medium text-gray-500">{title}</p>

      <div className="flex gap-3">
        {visible.map((photo, index) => {
          const isLastTile = index === 2 && showOverlayOnLast;

          return (
            <button
              key={photo.url || index}
              type="button"
              onClick={() => setLightboxIndex(index)}
              className="group relative h-16 w-16 overflow-hidden rounded-lg border border-gray-200 bg-gray-50"
            >
              <img
                src={photo.url}
                alt="Gallery"
                className="h-full w-full object-cover transition group-hover:scale-[1.02]"
              />
              {isLastTile ? (
                <span className="absolute inset-0 flex items-center justify-center bg-black/55 text-xs font-semibold text-white">
                  +{remaining} More
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {lightboxIndex !== null ? (
        <GalleryLightbox
          images={photos}
          startIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      ) : null}
    </div>
  );
};

export default GalleryPreviewGrid;
