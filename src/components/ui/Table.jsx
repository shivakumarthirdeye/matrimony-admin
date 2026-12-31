import EmptyState from "./EmptyState";
import Loader from "./Loader";

const renderCell = (column, row) =>
  column.render ? column.render(row) : row[column.key];

const isBlank = (value) => value === undefined || value === null || value === "";

// Card labels have to be plain text; a column whose header is JSX (e.g. a
// select-all checkbox) can pass mobileLabel instead.
const mobileLabelFor = (column) => {
  if (column.mobileLabel) return column.mobileLabel;
  if (typeof column.label === "string") return column.label;
  return column.label?.props?.children && typeof column.label.props.children === "string"
    ? column.label.props.children
    : "";
};

/**
 * Phone view (below md): each row becomes a card instead of a table row, so
 * nothing needs sideways scrolling. The first data column is the card title,
 * an "actions" column becomes the card footer, and a "select" column sits
 * beside the title. From md up the original table below is rendered unchanged.
 */
const MobileCards = ({ columns, data, rowOffset }) => {
  const selectColumn = columns.find((column) => column.key === "select");
  const actionsColumn = columns.find((column) => column.key === "actions");
  const rest = columns.filter(
    (column) =>
      column.key !== "select" && column.key !== "actions" && !column.hideOnMobile,
  );
  const [primaryColumn, ...detailColumns] = rest;

  return (
    <div className="space-y-3 md:hidden">
      {data.map((row, rowIndex) => {
        const actions = actionsColumn ? renderCell(actionsColumn, row) : null;

        return (
          <article
            key={row._id}
            className="min-w-0 rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm"
          >
            <div className="flex items-start gap-3">
              {selectColumn ? (
                <div className="pt-0.5">{renderCell(selectColumn, row)}</div>
              ) : null}

              <div className="min-w-0 flex-1 break-words text-sm [&_*]:max-w-full">
                {primaryColumn ? renderCell(primaryColumn, row) ?? "-" : null}
              </div>

              <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[0.6875rem] font-semibold text-slate-500">
                #{rowOffset + rowIndex + 1}
              </span>
            </div>

            {detailColumns.length ? (
              <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-3 border-t border-slate-100 pt-3">
                {detailColumns.map((column) => {
                  const value = renderCell(column, row);

                  return (
                    <div
                      key={column.key}
                      className={`min-w-0 ${column.mobileFullWidth ? "col-span-2" : ""}`}
                    >
                      <dt className="text-[0.625rem] font-semibold uppercase tracking-wide text-slate-400">
                        {mobileLabelFor(column)}
                      </dt>
                      <dd className="mt-0.5 min-w-0 break-words text-[0.8125rem] font-medium text-slate-800 [&_*]:max-w-full [&>div]:w-auto">
                        {isBlank(value) ? "-" : value}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            ) : null}

            {actions ? (
              <div className="mt-3 flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-3 [&>div]:flex-wrap [&>div]:justify-end">
                {actions}
              </div>
            ) : null}
          </article>
        );
      })}
    </div>
  );
};

const Table = ({
  columns = [],
  data = [],
  loading = false,
  sortBy,
  sortOrder = "asc",
  onSort,
  rowOffset = 0,
}) => {
  if (loading) {
    return <Loader />;
  }

  if (!data.length) {
    return <EmptyState />;
  }

  return (
    <>
    <MobileCards columns={columns} data={data} rowOffset={rowOffset} />

    <div className="overflow-hidden rounded-xl border max-md:hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left font-semibold text-slate-700">
                SL
              </th>

              {columns.map((column) => (
                <th
                  key={column.key}
                  className="px-4 py-3 text-left font-semibold text-slate-700"
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {data.map((row, rowIndex) => (
              <tr key={row._id} className="border-t">
                <td className="px-4 py-4 text-left">
                  {rowOffset + rowIndex + 1}
                </td>

                {columns.map((column) => (
                  <td key={column.key} className="px-4 py-4 text-left">
                    {column.render ? column.render(row) : row[column.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
    </>
  );
};

export default Table;
