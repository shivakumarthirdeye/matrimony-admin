const FullWidthCard = ({
  title,
  children,
  className = "",
}) => {
  return (
    <div
      className={`
        w-full bg-white border border-slate-200
        rounded-xl p-6 shadow-sm
        ${className}
      `}
    >
      {title && (
        <h2 className="text-lg font-semibold text-slate-800 mb-6">
          {title}
        </h2>
      )}

      {children}
    </div>
  );
};

export default FullWidthCard;