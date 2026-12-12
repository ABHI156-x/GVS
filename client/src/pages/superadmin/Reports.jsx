
import { useEffect, useState } from "react";
import { Download, RefreshCw, Search } from "lucide-react";
import api from "../../services/api";

const reportTypes = [
  { label: "Attendance", value: "attendance" },
  { label: "Payments", value: "payments" },
  { label: "Subscriptions", value: "subscriptions" },
];

const getDisplayValue = (value) => {
  if (value === null || value === undefined || value === "") return "—";

  if (typeof value === "boolean") return value ? "Yes" : "No";

  if (Array.isArray(value)) return value.length ? value.join(", ") : "—";

  if (typeof value === "object") {
    if (value.firstName) {
      return `${value.firstName} ${value.lastName || ""}`.trim();
    }

    return (
      value.name ||
      value.memberId ||
      value.planName ||
      value.branchCode ||
      value.email ||
      "—"
    );
  }

  if (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}T/.test(value)
  ) {
    return new Date(value).toLocaleString("en-IN");
  }

  return String(value);
};

const Reports = () => {
  const [type, setType] = useState("attendance");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [records, setRecords] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchReports = async (selectedPage = 1) => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/reports", {
        params: {
          type,
          from: from || undefined,
          to: to || undefined,
          page: selectedPage,
          limit: 20,
        },
      });

      setRecords(response.data.records || []);
      setPagination(response.data.pagination || null);
      setPage(selectedPage);
    } catch (err) {
      setRecords([]);
      setPagination(null);
      setError(
        err.response?.data?.message || "Unable to generate report."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports(1);
  }, [type]);

  const handleFilter = (event) => {
    event.preventDefault();

    if (from && to && from > to) {
      setError("The start date cannot be after the end date.");
      return;
    }

    fetchReports(1);
  };

  const exportCSV = () => {
    if (!records.length) return;

    const columns = Object.keys(records[0]).filter(
      (key) => !["_id", "__v"].includes(key)
    );

    const escapeCSV = (value) =>
      `"${getDisplayValue(value).replace(/"/g, '""')}"`;

    const csv = [
      columns.join(","),
      ...records.map((record) =>
        columns.map((column) => escapeCSV(record[column])).join(",")
      ),
    ].join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `${type}-report-page-${page}.csv`;
    link.click();

    URL.revokeObjectURL(url);
  };

  const columns = records.length
    ? Object.keys(records[0]).filter(
        (key) => !["_id", "__v"].includes(key)
      )
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#34332F]">
            Reports
          </h1>
          <p className="mt-1 text-sm text-[#82796F]">
            Review attendance, payment and subscription records.
          </p>
        </div>

        <button
          onClick={() => fetchReports(page)}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-[#E5DBCE] bg-[#FFFDF9] px-4 py-2.5 text-sm text-[#76513F] hover:bg-[#E8DED0] disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <form
        onSubmit={handleFilter}
        className="grid grid-cols-1 gap-4 rounded-xl border border-[#E5DBCE] bg-[#FFFDF9] p-5 sm:grid-cols-2 xl:grid-cols-4"
      >
        <div>
          <label className="mb-2 block text-sm font-medium">
            Report Type
          </label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="w-full rounded-lg border border-[#E5DBCE] bg-[#F5F0E8] px-3 py-2.5 text-sm outline-none focus:border-[#B96F50]"
          >
            {reportTypes.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
            From Date
          </label>
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="w-full rounded-lg border border-[#E5DBCE] bg-[#F5F0E8] px-3 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
            To Date
          </label>
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            min={from || undefined}
            className="w-full rounded-lg border border-[#E5DBCE] bg-[#F5F0E8] px-3 py-2.5 text-sm"
          />
        </div>

        <div className="flex items-end">
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#B96F50] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#96563D] disabled:opacity-50"
          >
            <Search size={17} />
            Apply Filters
          </button>
        </div>
      </form>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-[#E5DBCE] bg-[#FFFDF9] shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5DBCE] p-5">
          <div>
            <h2 className="font-semibold text-[#34332F]">
              {reportTypes.find((item) => item.value === type)?.label} Records
            </h2>
            <p className="mt-1 text-xs text-[#82796F]">
              {pagination?.total ?? 0} total record(s)
            </p>
          </div>

          <button
            onClick={exportCSV}
            disabled={!records.length}
            className="flex items-center gap-2 rounded-lg border border-[#E5DBCE] px-3 py-2 text-sm text-[#76513F] hover:bg-[#F5F0E8] disabled:opacity-40"
          >
            <Download size={16} />
            Export CSV
          </button>
        </div>

        {loading ? (
          <div className="p-12 text-center text-sm text-[#82796F]">
            Loading report...
          </div>
        ) : !records.length ? (
          <div className="p-12 text-center text-sm text-[#82796F]">
            No report records found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#E5DBCE] bg-[#F5F0E8] text-xs uppercase text-[#82796F]">
                  <th className="px-4 py-3">#</th>
                  {columns.map((column) => (
                    <th key={column} className="px-4 py-3">
                      {column.replace(/([A-Z])/g, " $1")}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {records.map((record, index) => (
                  <tr
                    key={record._id || index}
                    className="border-b border-[#E5DBCE] last:border-0"
                  >
                    <td className="px-4 py-3 text-[#82796F]">
                      {(page - 1) * 20 + index + 1}
                    </td>

                    {columns.map((column) => (
                      <td
                        key={column}
                        className="max-w-[240px] truncate px-4 py-3 text-[#34332F]"
                        title={getDisplayValue(record[column])}
                      >
                        {getDisplayValue(record[column])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pagination && pagination.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-[#E5DBCE] p-4">
            <span className="text-xs text-[#82796F]">
              Page {pagination.page} of {pagination.totalPages}
            </span>

            <div className="flex gap-2">
              <button
                disabled={page <= 1 || loading}
                onClick={() => fetchReports(page - 1)}
                className="rounded-lg border border-[#E5DBCE] px-3 py-2 text-sm disabled:opacity-40"
              >
                Previous
              </button>

              <button
                disabled={page >= pagination.totalPages || loading}
                onClick={() => fetchReports(page + 1)}
                className="rounded-lg border border-[#E5DBCE] px-3 py-2 text-sm disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Reports;
