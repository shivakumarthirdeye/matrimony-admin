const Input = ({
  label,
  error,
  rightElement,
  ...props
}) => {
  return (
    <div className="space-y-2">
      {label && (
        <label className="text-sm font-medium">
          {label}
        </label>
      )}

      <div className="relative">
        <input
          className={`
            w-full
            rounded-lg
            border
            px-4
            py-3
            outline-none
            focus:border-red-500
            ${rightElement ? "pr-12" : ""}
          `}
          {...props}
        />

        {/* Optional trailing control (e.g. a show/hide password button). */}
        {rightElement ? (
          <div className="absolute inset-y-0 right-0 flex items-center pr-3">
            {rightElement}
          </div>
        ) : null}
      </div>

      {error && (
        <p className="text-sm text-red-500">
          {error}
        </p>
      )}
    </div>
  );
};

export default Input;
