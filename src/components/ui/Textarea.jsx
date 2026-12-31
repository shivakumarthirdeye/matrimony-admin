const Textarea = ({ label, error, className = "", ...props }) => {
  return (
    <div className="space-y-2">
      {label && <label className="text-sm font-medium text-gray-800">{label}</label>}

      <textarea
        className={`min-h-28 w-full rounded-lg border px-4 py-3 text-sm outline-none focus:border-red-500 ${className}`}
        {...props}
      />

      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  );
};

export default Textarea;
