import { useEffect, useMemo, useRef, useState } from "react";
import GalleryLightbox from "../../../components/ui/GalleryLightbox";
import { preparePhotosForUpload } from "../../../utils/compressImage";

const MAX_GALLERY_PHOTOS = 3;

const RemoveButton = ({ onClick, label }) => (
  <button
    type="button"
    onClick={(event) => {
      event.stopPropagation();
      onClick();
    }}
    className="absolute right-1 top-1 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-black/60 text-sm font-bold text-white hover:bg-red-600"
    aria-label={label}
    title={label}
  >
    ×
  </button>
);

// Admin / RM / Sales can remove existing gallery photos and add new ones.
// Removals and uploads are only applied when the form is saved, so Cancel
// undoes everything -- same as every other field on this form.
const AdminGalleryPhotoField = ({
  label,
  value = [],
  existingPhotos = [],
  removedUrls = [],
  error,
  onChange,
  onRemovedChange,
}) => {
  const inputRef = useRef(null);
  const [localError, setLocalError] = useState("");
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const keptPhotos = existingPhotos.filter((photo) => !removedUrls.includes(photo.storedUrl));
  const remainingSlots = Math.max(0, MAX_GALLERY_PHOTOS - keptPhotos.length - value.length);

  const pendingPreviews = useMemo(
    () => value.map((file) => URL.createObjectURL(file)),
    [value]
  );
  useEffect(
    () => () => pendingPreviews.forEach((url) => URL.revokeObjectURL(url)),
    [pendingPreviews]
  );

  const lightboxImages = [
    ...keptPhotos.map((photo) => ({ url: photo.url })),
    ...pendingPreviews.map((url) => ({ url })),
  ];

  // Any size is allowed: large photos are compressed before upload.
  const handleFilesChange = async (files) => {
    if (!files.length) return;

    const { accepted, rejected: oversized } = await preparePhotosForUpload(files);
    const withinLimit = accepted.slice(0, remainingSlots);
    const droppedForCap = accepted.length - withinLimit.length;

    const messages = [];
    if (oversized.length) {
      messages.push(
        `${oversized.map((f) => f.name).join(", ")} could not be processed. Please choose a different photo.`
      );
    }
    if (droppedForCap > 0) {
      messages.push(
        `Only ${MAX_GALLERY_PHOTOS} gallery photos are allowed in total. Remove one first to add another.`
      );
    }
    setLocalError(messages.join(" "));

    if (withinLimit.length) {
      onChange([...value, ...withinLimit]);
    }
  };

  const removeExisting = (photo) => {
    setLocalError("");
    onRemovedChange?.([...removedUrls, photo.storedUrl]);
  };

  const removePending = (index) => {
    setLocalError("");
    onChange(value.filter((_, i) => i !== index));
  };

  return (
    <div className="md:col-span-2">
      <label className="mb-1 block text-sm font-medium text-gray-700">{label}</label>

      <div className="mt-2 flex flex-wrap gap-3">
        {keptPhotos.map((photo, index) => (
          <div
            key={photo.storedUrl}
            onClick={() => setLightboxIndex(index)}
            className="relative h-20 w-20 cursor-pointer overflow-hidden rounded-lg border border-gray-200 bg-gray-50"
          >
            <img src={photo.url} alt="Gallery" className="h-full w-full object-cover" />
            <RemoveButton label="Remove photo" onClick={() => removeExisting(photo)} />
          </div>
        ))}

        {value.map((file, index) => (
          <div
            key={`${file.name}-${index}`}
            onClick={() => setLightboxIndex(keptPhotos.length + index)}
            className="relative h-20 w-20 cursor-pointer overflow-hidden rounded-lg border-2 border-red-200 bg-gray-50"
          >
            <img src={pendingPreviews[index]} alt="New gallery" className="h-full w-full object-cover" />
            <span className="absolute bottom-0 left-0 right-0 bg-red-600/80 py-0.5 text-center text-[10px] font-semibold text-white">
              New
            </span>
            <RemoveButton label="Remove new photo" onClick={() => removePending(index)} />
          </div>
        ))}

        {remainingSlots > 0 ? (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex h-20 w-20 cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-gray-300 text-2xl font-semibold text-gray-400 hover:border-red-500 hover:text-red-500"
            aria-label="Add gallery photo"
          >
            +
          </button>
        ) : null}
      </div>

      <input
        ref={inputRef}
        type="file"
        multiple
        accept="image/*"
        className="hidden"
        onChange={(event) => {
          handleFilesChange(Array.from(event.target.files || []));
          event.target.value = "";
        }}
      />

      <p className="mt-2 text-xs text-gray-500">
        Up to {MAX_GALLERY_PHOTOS} gallery photos. Use × to remove a photo,
        then + to add a replacement. Changes apply when you save.
      </p>

      {removedUrls.length > 0 ? (
        <p className="mt-1 text-xs font-medium text-amber-700">
          {removedUrls.length} photo{removedUrls.length > 1 ? "s" : ""} will be removed when you save.{" "}
          <button
            type="button"
            onClick={() => onRemovedChange?.([])}
            className="cursor-pointer font-semibold text-red-600 underline"
          >
            Undo
          </button>
        </p>
      ) : null}

      {(localError || error) && (
        <p className="mt-1 text-xs text-red-500">{localError || error}</p>
      )}

      {lightboxIndex !== null && lightboxImages.length ? (
        <GalleryLightbox
          images={lightboxImages}
          startIndex={Math.min(lightboxIndex, lightboxImages.length - 1)}
          onClose={() => setLightboxIndex(null)}
        />
      ) : null}
    </div>
  );
};

export default AdminGalleryPhotoField;
