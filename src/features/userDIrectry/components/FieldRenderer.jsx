import Input from "../../../components/ui/Input";
import MultiSelectField from "./MultiSelectField";
import CreatableSelectField from "./CreatableSelectField";
import FileUploadField from "./FileUploadField";
import ImageUploadField from "./ImageUploadField";
import HobbiesSelector from "./HobbiesSelector";
import AdminProfilePhotoField from "./AdminProfilePhotoField";
import AdminGalleryPhotoField from "./AdminGalleryPhotoField";
import { getNestedValue } from "../pages/userDirectryHelper";
import { resolveMediaUrl } from "../../../utils/resolveMediaUrl";
import { getDistrictOptionsForStates } from "../../../constants/districtsByState";

const FieldWrapper = ({ field, children }) => {
  return (
    <div data-field={field.name} className={field.fullWidth ? "md:col-span-2" : ""}>
      {children}
    </div>
  );
};

const FieldRenderer = ({ field, value, error, onChange, formData }) => {
  if (field.type === "adminProfilePhoto") {
    const existingUrl = resolveMediaUrl(
      getNestedValue(formData, "profile.photos")?.find?.(
        (photo) => photo.isProfilePhoto
      )?.url
    );

    return (
      <FieldWrapper field={field}>
        <AdminProfilePhotoField
          label={field.label}
          value={value}
          existingUrl={existingUrl}
          error={error}
          onChange={(file) => onChange(field.name, file)}
        />
      </FieldWrapper>
    );
  }

  if (field.type === "adminGalleryPhotos") {
    const existingPhotos = (getNestedValue(formData, "profile.photos") || [])
      .filter((photo) => !photo.isProfilePhoto && photo.url)
      .map((photo) => ({ url: resolveMediaUrl(photo.url), storedUrl: photo.url }));

    return (
      <FieldWrapper field={field}>
        <AdminGalleryPhotoField
          label={field.label}
          value={value || []}
          existingPhotos={existingPhotos}
          removedUrls={getNestedValue(formData, "profile.removedGalleryPhotos") || []}
          error={error}
          onChange={(files) => onChange(field.name, files)}
          onRemovedChange={(urls) => onChange("profile.removedGalleryPhotos", urls)}
        />
      </FieldWrapper>
    );
  }

  if (field.type === "select") {
    // districtOptionsFor: path to a sibling "state" field this select's
    // options should be derived from (e.g. district depends on state)
    // instead of using a fixed field.options list.
    const dependsOnState = field.districtOptionsFor
      ? getNestedValue(formData, field.districtOptionsFor)
      : null;
    const options = field.districtOptionsFor
      ? getDistrictOptionsForStates(dependsOnState ? [dependsOnState] : [])
      : field.options;
    const isDependentAndUnmet = Boolean(field.districtOptionsFor) && !dependsOnState;
    const placeholder = isDependentAndUnmet
      ? "Select state first"
      : field.placeholder || `Select ${field.label}`;

    return (
      <FieldWrapper field={field}>
        <label className="mb-1 block text-sm font-medium text-gray-700">
          {field.label}
          {field.required && <span className="text-red-500"> *</span>}
        </label>

        <select
          value={value || ""}
          disabled={isDependentAndUnmet}
          onChange={(e) => onChange(field.name, e.target.value)}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100 disabled:cursor-not-allowed disabled:bg-gray-50"
        >
          <option value="">{placeholder}</option>

          {value && !options?.some((option) => String(option.value) === String(value)) ? (
            <option value={value}>{value}</option>
          ) : null}

          {options?.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
      </FieldWrapper>
    );
  }

  if (field.type === "compactText") {
    // Same compact sizing as the "select"/"creatableSelect" fields above,
    // for plain text fields that need to sit flush with one of them (e.g.
    // the "Other Caste" field right under the Caste select) instead of the
    // taller default Input component used elsewhere in this form.
    return (
      <FieldWrapper field={field}>
        <label className="mb-1 block text-sm font-medium text-gray-700">
          {field.label}
          {field.required && <span className="text-red-500"> *</span>}
        </label>

        <input
          type="text"
          value={value || ""}
          placeholder={field.placeholder}
          maxLength={field.maxLength}
          onChange={(e) => onChange(field.name, e.target.value)}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
        />

        {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
      </FieldWrapper>
    );
  }

  if (field.type === "multiSelect") {
    return (
      <FieldWrapper field={field}>
        <MultiSelectField
          label={field.label}
          value={value}
          options={field.options}
          required={field.required}
          error={error}
          placeholder={field.placeholder}
          onChange={(val) => onChange(field.name, val)}
        />
      </FieldWrapper>
    );
  }

  if (field.type === "creatableSelect") {
    return (
      <FieldWrapper field={field}>
        <CreatableSelectField
          label={field.label}
          value={value}
          options={field.options}
          required={field.required}
          error={error}
          placeholder={field.placeholder}
          otherLabel={field.otherLabel}
          otherPlaceholder={field.otherPlaceholder}
          onChange={(val) => onChange(field.name, val)}
        />
      </FieldWrapper>
    );
  }

  if (field.type === "heightGroup") {
  return (
    <FieldWrapper field={field}>
      <label className="mb-1 block text-sm font-medium text-gray-700">
        {field.label}
        {field.required && <span className="text-red-500"> *</span>}
      </label>

      <div className="flex overflow-hidden rounded-lg border border-gray-300 focus-within:border-red-500 focus-within:ring-2 focus-within:ring-red-100">
        <input
          type="number"
          min={3}
          max={8}
          value={value?.feet || ""}
          placeholder={field.placeholder?.feet || "Feet"}
          onChange={(e) =>
            onChange(`${field.name}.feet`, e.target.value)
          }
          className="w-1/2 border-0 px-3 py-2 text-sm outline-none"
        />

        <div className="w-px bg-gray-200" />

        <input
          type="number"
          min={0}
          max={11}
          value={value?.inches || ""}
          placeholder={field.placeholder?.inches || "Inch"}
          onChange={(e) =>
            onChange(`${field.name}.inches`, e.target.value)
          }
          className="w-1/2 border-0 px-3 py-2 text-sm outline-none"
        />
      </div>

      <p className="mt-1 text-xs text-gray-400">Feet: 3–8, Inches: 0–11</p>

      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </FieldWrapper>
  );
}

if (field.type === "weightGroup") {
  return (
    <FieldWrapper field={field}>
      <label className="mb-1 block text-sm font-medium text-gray-700">
        {field.label}
        {field.required && <span className="text-red-500"> *</span>}
      </label>

      <div className="flex overflow-hidden rounded-lg border border-gray-300 focus-within:border-red-500 focus-within:ring-2 focus-within:ring-red-100">
        <input
          type="number"
          min={20}
          max={250}
          value={value?.value || ""}
          placeholder={field.placeholder?.value || "Weight"}
          onChange={(e) =>
            onChange(`${field.name}.value`, e.target.value)
          }
          className="flex-1 border-0 px-3 py-2 text-sm outline-none"
        />

        <div className="w-px bg-gray-200" />

        <select
          value={value?.units || "KG"}
          onChange={(e) =>
            onChange(`${field.name}.units`, e.target.value)
          }
          className="w-24 border-0 bg-white px-3 py-2 text-sm outline-none"
        >
          <option value="KG">KG</option>
          <option value="LBS">LBS</option>
        </select>
      </div>

      <p className="mt-1 text-xs text-gray-400">Weight must be between 20 and 250 KG</p>

      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </FieldWrapper>
  );
}

  if (field.type === "textarea") {
    return (
      <FieldWrapper field={field}>
        <label className="mb-1 block text-sm font-medium text-gray-700">
          {field.label}
          {field.required && <span className="text-red-500"> *</span>}
        </label>

        <textarea
          value={value || ""}
          rows={field.rows || 4}
          placeholder={field.placeholder}
          maxLength={field.maxLength}
          onChange={(e) => onChange(field.name, e.target.value)}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
        />

        {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
      </FieldWrapper>
    );
  }

  if (field.type === "file") {
    return (
      <FieldWrapper field={field}>
        <FileUploadField
          label={field.label}
          required={field.required}
          error={error}
          accept={field.accept}
          onChange={(val) => onChange(field.name, val)}
        />
      </FieldWrapper>
    );
  }

  if (field.type === "imageUpload") {
    return (
      <FieldWrapper field={field}>
        <ImageUploadField
          label={field.label}
          error={error}
          multiple={field.multiple}
          accept={field.accept}
          onChange={(val) => onChange(field.name, val)}
        />
      </FieldWrapper>
    );
  }

  if (field.type === "hobbies") {
    return (
      <FieldWrapper field={field}>
        <HobbiesSelector
          label={field.label}
          value={value}
          error={error}
          onChange={(val) => onChange(field.name, val)}
        />
      </FieldWrapper>
    );
  }

  if (field.type === "checkbox") {
    return (
      <FieldWrapper field={field}>
        <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
          <input
            type="checkbox"
            checked={Boolean(value)}
            onChange={(e) => onChange(field.name, e.target.checked)}
            className="h-4 w-4 rounded border-gray-300 text-red-600 focus:ring-red-500"
          />
          {field.label}
        </label>

        {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
      </FieldWrapper>
    );
  }

  if (field.type === "date") {
  const getMaxAdultDob = () => {
    const today = new Date();
    today.setFullYear(today.getFullYear() - 18);

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  return (
    <FieldWrapper field={field}>
      <label className="mb-1 block text-sm font-medium text-gray-700">
        {field.label}
        {field.required && <span className="text-red-500"> *</span>}
      </label>

      <input
        type="date"
        value={value || ""}
        max={getMaxAdultDob()}
        placeholder={field.placeholder}
        onChange={(e) => onChange(field.name, e.target.value)}
        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
      />

      <p className="mt-1 text-xs text-gray-400">
        User must be at least 18 years old.
      </p>

      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </FieldWrapper>
  );
}

  const handleDefaultChange = (e) => {
    let next = e.target.value;

    if (field.type === "number" && next !== "" && field.min !== undefined && Number(next) < field.min) {
      next = String(field.min);
    }

    onChange(field.name, next);
  };

  return (
    <FieldWrapper field={field}>
      <Input
        label={field.label}
        type={field.type}
        value={value || ""}
        required={field.required}
        error={error}
        placeholder={field.placeholder}
        maxLength={field.maxLength}
        min={field.min}
        max={field.max}
        onChange={handleDefaultChange}
      />
    </FieldWrapper>
  );
};

export default FieldRenderer;
