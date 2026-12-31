const Select = ({
  label,
  name,
  value,
  onChange,
  options = [],
  placeholder = "Select Option",
  required = false,
  disabled = false,
  error = "",
  className = "",
}) => {
  return (
    <div className="w-full">
      {label && (
        <label className="mb-2 block text-sm font-medium text-slate-700">
          {label}
          {required && (
            <span className="ml-1 text-red-500">*</span>
          )}
        </label>
      )}

      <select
        name={name}
        value={value}
        onChange={onChange}
        disabled={disabled}
        className={`
          w-full rounded-lg border
          bg-white px-4 py-2.5
          text-sm text-slate-700
          outline-none transition-all
          focus:border-indigo-500
          focus:ring-2 focus:ring-indigo-100
          disabled:cursor-not-allowed
          disabled:bg-slate-100
          ${
            error
              ? "border-red-500"
              : "border-slate-300"
          }
          ${className}
        `}
      >
        <option value="">
          {placeholder}
        </option>

        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
          >
            {option.label}
          </option>
        ))}
      </select>

      {error && (
        <p className="mt-1 text-xs text-red-500">
          {error}
        </p>
      )}
    </div>
  );
};

export default Select;