const DetailCard = ({ title, actions, children, className = "" }) => {
  return (
    <section className={`rounded-xl border border-gray-200 bg-white p-5 shadow-sm ${className}`}>
      {(title || actions) && (
        <div className="mb-4 flex items-center justify-between gap-3 border-b border-gray-100 pb-3">
          {title && (
            <h2 className="text-sm font-semibold text-gray-900">{title}</h2>
          )}
          {actions}
        </div>
      )}

      <div className="space-y-3">{children}</div>
    </section>
  );
};

export default DetailCard;
