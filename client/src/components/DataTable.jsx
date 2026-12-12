import { LoaderCircle } from "lucide-react";
import { Pagination } from "./CommonUI";

const DataTable = ({
  columns,
  rows,
  loading,
  emptyIcon: EmptyIcon,
  emptyTitle = "No records found",
  emptyDescription = "Try adjusting your filters or adding new data.",
  minWidth = "min-w-[750px]",
  rowKey = (row, idx) => row._id || row.id || idx,
  pagination,
  onPageChange,
  footer,
}) => {
  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 p-12 text-sm text-[#82796F]">
        <LoaderCircle size={20} className="animate-spin text-[#B96F50]" />
        Loading records...
      </div>
    );
  }

  if (!rows?.length) {
    return (
      <div className="p-12 text-center">
        {EmptyIcon && <EmptyIcon size={34} className="mx-auto mb-3 text-[#B9AA98]" />}
        <p className="font-medium text-[#34332F]">{emptyTitle}</p>
        <p className="mt-1 text-sm text-[#82796F]">{emptyDescription}</p>
      </div>
    );
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table className={`w-full ${minWidth} text-left text-sm`}>
          <thead className="bg-[#F5F0E8] text-xs uppercase tracking-wide text-[#76513F]">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`px-5 py-4 font-semibold ${col.align === "right" ? "text-right" : ""}`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5DBCE]">
            {rows.map((row, index) => (
              <tr key={rowKey(row, index)} className="transition hover:bg-[#FAF6F0]">
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`px-5 py-4 ${col.align === "right" ? "text-right" : ""} ${col.className || ""}`}
                  >
                    {col.render ? col.render(row, index) : row[col.key] ?? "—"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pagination && onPageChange && (
        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          total={pagination.total}
          onPageChange={onPageChange}
          loading={loading}
        />
      )}
      {footer}
    </>
  );
};

export default DataTable;
