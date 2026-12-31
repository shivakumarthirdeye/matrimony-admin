import { useState } from "react";

const MultiSelectField = ({
  label,
  value = [],
  options = [],
  required,
  error,
  placeholder = "Select option",
  onChange,
}) => {
  const [selectedOption, setSelectedOption] = useState("");

  const selectedValues = Array.isArray(value) ? value : [];

  const handleAdd = (val) => {
    if (!val) return;
    if (selectedValues.includes(val)) return;

    onChange([...selectedValues, val]);
    setSelectedOption("");
  };

  const handleRemove = (val) => {
    onChange(selectedValues.filter((item) => item !== val));
  };

  const availableOptions = options.filter(
    (option) => !selectedValues.includes(option.value)
  );

  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-gray-700">
        {label}
        {required && <span className="text-red-500"> *</span>}
      </label>

      {selectedValues.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-2 rounded-lg border border-gray-200 bg-gray-50 p-2">
          {selectedValues.map((item) => {
            const option = options.find((op) => op.value === item);

            return (
              <span
                key={item}
                className="inline-flex items-center gap-1 rounded-full bg-red-100 px-3 py-1 text-xs font-medium text-red-700"
              >
                {option?.label || item}

                <button
                  type="button"
                  onClick={() => handleRemove(item)}
                  className="text-red-500 hover:text-red-700"
                >
                  ×
                </button>
              </span>
            );
          })}
        </div>
      )}

      <select
        value={selectedOption}
        onChange={(e) => handleAdd(e.target.value)}
        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
      >
        <option value="">{placeholder}</option>

        {availableOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
};

export default MultiSelectField;