
import { useEffect, useMemo, useState } from "react";
import { Search, RefreshCw } from "lucide-react";
import api from "../services/api";

const formatValue = (value) => {
  if (value === null || value === undefined || value === "") return "—";

  if (typeof value === "boolean") return value ? "Yes" : "No";

  if (Array.isArray(value)) return value.join(", ") || "—";

  if (typeof value === "object") {
    if (value.name) return value.name;
    if (value.branchCode) return value.branchCode;
    if (value.firstName) {
      return `${value.firstName} ${value.lastName || ""}`.trim();
    }
    if (value.city) return value.city;
    return Object.values(value).filter(Boolean).join(", ") || "—";
  }

  return String(value);
};

const ManagementList = ({ title, description, endpoint, collectionKey }) => {
  const [records, setRecords] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchRecords = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(endpoint);
      const data = response.data;

      const list = Array.isArray(data)
        ? data
        : data?.[collectionKey] || [];

      setRecords(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          `Unable to load ${title.toLowerCase()}.`
      );
      setRecords([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, [endpoint]);

  const columns = useMemo(() => {
    if (!records.length) return [];

    return Object.keys(records[0]).filter(
      (key) =>
        !["_id", "__v", "createdAt", "updatedAt", "password"].includes(key)
    );
  }, [records]);

  const filteredRecords = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return records;

    return records.filter((record) =>
      Object.values(record).some((value) =>
        formatValue(value).toLowerCase().includes(query)
      )
    );
  }, [records, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#34332F]">{title}</h1>
          <p className="mt-1 text-sm text-[#82796F]">{description}</p>
        </div>

        <button
          type="button"
          onClick={fetchRecords}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-[#E5DBCE] bg-[#FFFDF9] px-4 py-2.5 text-sm font-medium text-[#76513F] hover:bg-[#E8DED0] disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      <div className="rounded-xl border border-[#E5DBCE] bg-[#FFFDF9] p-5 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold text-[#34332F]">All {title}</h2>
            <p className="mt-1 text-xs text-[#82796F]">
              {filteredRecords.length} record(s) displayed
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#82796F]"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={`Search ${title.toLowerCase()}...`}
              className="w-full rounded-lg border border-[#E5DBCE] bg-[#F5F0E8] py-2.5 pl-10 pr-3 text-sm outline-none focus:border-[#B96F50]"
            />
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="py-12 text-center text-sm text-[#82796F]">
            Loading {title.toLowerCase()}...
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="py-12 text-center text-sm text-[#82796F]">
            {error ? "Data could not be loaded." : "No records found."}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#E5DBCE] text-xs uppercase tracking-wide text-[#82796F]">
                  <th className="px-4 py-3 font-semibold">#</th>
                  {columns.map((column) => (
                    <th key={column} className="px-4 py-3 font-semibold">
                      {column.replace(/([A-Z])/g, " $1")}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {filteredRecords.map((record, index) => (
                  <tr
                    key={record._id || index}
                    className="border-b border-[#E5DBCE] last:border-0 hover:bg-[#F5F0E8]/70"
                  >
                    <td className="px-4 py-4 text-[#82796F]">
                      {index + 1}
                    </td>

                    {columns.map((column) => (
                      <td
                        key={column}
                        className="max-w-[240px] truncate px-4 py-4 text-[#34332F]"
                        title={formatValue(record[column])}
                      >
                        {formatValue(record[column])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ManagementList;
