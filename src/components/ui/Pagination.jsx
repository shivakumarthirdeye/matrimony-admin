const Pagination = ({
  page,
  totalPages,
  onPageChange,
  limit = 20,
  total = 0,
  onLimitChange,
}) => {
  return (
    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 max-sm:gap-2">
      <div className="flex items-center gap-2 text-sm text-gray-500 max-sm:text-xs">
        <span>{total} records</span>
        {onLimitChange ? (
          <select
            value={limit}
            onChange={(event) => onLimitChange(Number(event.target.value))}
            className="rounded border border-gray-200 bg-white px-2 py-1 max-sm:px-1.5"
          >
            {[5, 10, 20, 50].map((size) => (
              <option key={size} value={size}>{size} / page</option>
            ))}
          </select>
        ) : null}
      </div>
      <div className="flex items-center gap-2 max-sm:gap-1 max-sm:text-sm">
      <button
        disabled={page <= 1}
        onClick={() =>
          onPageChange(page - 1)
        }
        className="rounded border px-3 py-2 max-sm:px-2.5 max-sm:py-1.5"
      >
        Prev
      </button>

      <span className="px-3 py-2 max-sm:px-2 max-sm:py-1.5">
        {page} / {totalPages || 1}
      </span>

      <button
        disabled={
          page >= totalPages || totalPages === 0
        }
        onClick={() =>
          onPageChange(page + 1)
        }
        className="rounded border px-3 py-2 max-sm:px-2.5 max-sm:py-1.5"
      >
        Next
      </button>
      </div>
    </div>
  );
};

export default Pagination;
