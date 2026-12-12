
import { useEffect, useState } from "react";
import { RefreshCw, Search, ShieldCheck } from "lucide-react";
import api from "../../services/api";

const AuditLogs = () => {
  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState(null);

  const [action, setAction] = useState("");
  const [entityType, setEntityType] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchLogs = async (selectedPage = 1, filters = {}) => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/audit-logs", {
        params: {
          page: selectedPage,
          limit: 20,
          action: (filters.action ?? action )|| undefined,
          entityType: (filters.entityType ?? entityType) || undefined,
          from: (filters.from ?? from )|| undefined,
          to: (filters.to ?? to )|| undefined,
        },
      });

      setLogs(response.data.logs || []);
      setPagination(response.data.pagination || null);
      setPage(selectedPage);
    } catch (err) {
      setLogs([]);
      setPagination(null);
      setError(
        err.response?.data?.message || "Unable to load audit logs."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs(1);
  }, []);

  const handleFilter = (event) => {
    event.preventDefault();

    if (from && to && from > to) {
      setError("The start date cannot be after the end date.");
      return;
    }

    fetchLogs(1);
  };

  const clearFilters = () => {
    setAction("");
    setEntityType("");
    setFrom("");
    setTo("");

    fetchLogs(1, {
      action: "",
      entityType: "",
      from: "",
      to: "",
    });
  };

  const formatDate = (value) => {
    if (!value) return "—";
    return new Date(value).toLocaleString("en-IN");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#34332F]">
            Audit Logs
          </h1>
          <p className="mt-1 text-sm text-[#82796F]">
            Monitor administrative and operational activities.
          </p>
        </div>

        <button
          onClick={() => fetchLogs(page)}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-[#E5DBCE] bg-[#FFFDF9] px-4 py-2.5 text-sm text-[#76513F] hover:bg-[#E8DED0] disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <form
        onSubmit={handleFilter}
        className="grid grid-cols-1 gap-4 rounded-xl border border-[#E5DBCE] bg-[#FFFDF9] p-5 sm:grid-cols-2 xl:grid-cols-5"
      >
        <div>
          <label className="mb-2 block text-sm font-medium">
            Action
          </label>
          <input
            value={action}
            onChange={(e) => setAction(e.target.value)}
            placeholder="e.g. CREATE"
            className="w-full rounded-lg border border-[#E5DBCE] bg-[#F5F0E8] px-3 py-2.5 text-sm outline-none focus:border-[#B96F50]"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
            Entity Type
          </label>
          <input
            value={entityType}
            onChange={(e) => setEntityType(e.target.value)}
            placeholder="e.g. Member"
            className="w-full rounded-lg border border-[#E5DBCE] bg-[#F5F0E8] px-3 py-2.5 text-sm outline-none focus:border-[#B96F50]"
          />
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
            min={from || undefined}
            onChange={(e) => setTo(e.target.value)}
            className="w-full rounded-lg border border-[#E5DBCE] bg-[#F5F0E8] px-3 py-2.5 text-sm"
          />
        </div>

        <div className="flex items-end gap-2">
          <button
            type="submit"
            disabled={loading}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#B96F50] px-3 py-2.5 text-sm font-semibold text-white hover:bg-[#96563D]"
          >
            <Search size={16} />
            Filter
          </button>

          <button
            type="button"
            onClick={clearFilters}
            className="rounded-lg border border-[#E5DBCE] px-3 py-2.5 text-sm text-[#76513F] hover:bg-[#F5F0E8]"
          >
            Clear
          </button>
        </div>
      </form>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-[#E5DBCE] bg-[#FFFDF9] shadow-sm">
        <div className="flex items-center justify-between border-b border-[#E5DBCE] p-5">
          <div>
            <h2 className="font-semibold text-[#34332F]">
              Activity History
            </h2>
            <p className="mt-1 text-xs text-[#82796F]">
              {pagination?.total ?? 0} total activities
            </p>
          </div>

          <ShieldCheck size={23} className="text-[#71836B]" />
        </div>

        {loading ? (
          <div className="p-12 text-center text-sm text-[#82796F]">
            Loading audit logs...
          </div>
        ) : logs.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#82796F]">
            No audit logs found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#E5DBCE] bg-[#F5F0E8] text-xs uppercase text-[#82796F]">
                  <th className="px-4 py-3">Date & Time</th>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Entity Type</th>
                  <th className="px-4 py-3">Actor</th>
                  <th className="px-4 py-3">Branch</th>
                </tr>
              </thead>

              <tbody>
                {logs.map((log, index) => (
                  <tr
                    key={log._id || index}
                    className="border-b border-[#E5DBCE] last:border-0 hover:bg-[#F5F0E8]/70"
                  >
                    <td className="whitespace-nowrap px-4 py-4 text-[#82796F]">
                      {formatDate(log.createdAt)}
                    </td>

                    <td className="px-4 py-4">
                      <span className="rounded-full bg-[#E8DED0] px-3 py-1 text-xs font-semibold text-[#76513F]">
                        {log.action || "—"}
                      </span>
                    </td>

                    <td className="px-4 py-4 text-[#34332F]">
                      {log.entityType || "—"}
                    </td>

                    <td className="px-4 py-4">
                      <p className="font-medium text-[#34332F]">
                        {log.actorId?.name || "Unknown"}
                      </p>
                      <p className="text-xs text-[#82796F]">
                        {log.actorId?.email || ""}
                      </p>
                    </td>

                    <td className="px-4 py-4 text-[#34332F]">
                      {log.branchId?.name || "—"}
                    </td>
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
                onClick={() => fetchLogs(page - 1)}
                className="rounded-lg border border-[#E5DBCE] px-3 py-2 text-sm disabled:opacity-40"
              >
                Previous
              </button>

              <button
                disabled={page >= pagination.totalPages || loading}
                onClick={() => fetchLogs(page + 1)}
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

export default AuditLogs;
