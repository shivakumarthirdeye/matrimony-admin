const formatValue = (value) => {
  if (Array.isArray(value)) return value.length ? value.join(", ") : "-";
  if (value === 0) return "0";
  return value || "-";
};

const DetailRow = ({ label, value, children }) => {
  return (
    <div className="grid grid-cols-1 gap-1 border-b border-gray-50 pb-2 text-sm last:border-0 sm:grid-cols-[140px_minmax(0,1fr)]">
      <p className="text-xs font-medium text-gray-500">
        {label}
      </p>

      <div className="min-w-0 break-words text-xs font-medium text-gray-900">
        {children || formatValue(value)}
      </div>
    </div>
  );
};

export default DetailRow;