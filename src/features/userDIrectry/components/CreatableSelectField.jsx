import { useEffect, useRef, useState } from "react";

const CreatableSelectField = ({
  label,
  value,
  options = [],
  required,
  error,
  placeholder = "Select option",
  otherLabel = "Other",
  otherPlaceholder = "Enter custom value",
  onChange,
}) => {
  const [isOther, setIsOther] = useState(
    value && !options.some((option) => option.value === value)
  );

  // `options` is often empty on this field's very first render (e.g. editing
  // an existing user: the sub-caste value is already set, but the caste list
  // -- and therefore this field's dynamic options -- is still loading), so
  // the useState initializer above sees no options yet and locks into
  // free-text "Other" mode permanently, even once the real options arrive
  // and a matching one exists. Re-derive isOther exactly once, the first
  // time options actually become available, to correct that; afterwards the
  // user's own selections (including deliberately choosing "Other") drive
  // isOther as normal via handleSelect.
  const didReconcileRef = useRef(options.length > 0);
  useEffect(() => {
    if (didReconcileRef.current || !options.length) return;
    didReconcileRef.current = true;
    setIsOther(Boolean(value) && !options.some((option) => option.value === value));
  }, [options, value]);

  const handleSelect = (selectedValue) => {
    if (selectedValue === "__OTHER__") {
      setIsOther(true);
      onChange("");
      return;
    }

    setIsOther(false);
    onChange(selectedValue);
  };

  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-gray-700">
        {label}
        {required && <span className="text-red-500"> *</span>}
      </label>

      {!isOther ? (
        <select
          value={value || ""}
          onChange={(e) => handleSelect(e.target.value)}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
        >
          <option value="">{placeholder}</option>

          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}

          <option value="__OTHER__">{otherLabel}</option>
        </select>
      ) : (
        <div className="flex gap-2">
          <input
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
            placeholder={otherPlaceholder}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
          />

          <button
            type="button"
            onClick={() => {
              setIsOther(false);
              onChange("");
            }}
            className="rounded-lg border border-gray-300 px-3 text-sm text-gray-600 hover:bg-gray-50"
          >
            Change
          </button>
        </div>
      )}

      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
};

export default CreatableSelectField;
