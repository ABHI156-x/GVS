
import { useEffect, useState } from "react";
import { Activity, RefreshCw } from "lucide-react";
import api from "../../services/api";

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const BranchManagerRecentActivity = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchActivity = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/audit-logs", {
        params: {
          page: 1,
          limit: 6,
        },
      });

      setLogs(response.data.logs || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load recent activity."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivity();
  }, []);

  return (
    <section className="rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-5">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Activity size={19} className="text-[#B96F50]" />

            <h2 className="text-lg font-bold text-[#34332F]">
              Recent Activity
            </h2>
          </div>

          <p className="mt-1 text-sm text-[#82796F]">
            Latest recorded activities in your branch.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchActivity}
          disabled={loading}
          className="rounded-lg border border-[#E5DBCE] p-2 text-[#76513F] transition hover:bg-[#F5F0E8] disabled:opacity-50"
          title="Refresh activity"
        >
          <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
          />
        </button>
      </div>

      {loading ? (
        <div className="py-8 text-center text-sm text-[#82796F]">
          Loading recent activity...
        </div>
      ) : error ? (
        <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
          {error}

          <button
            type="button"
            onClick={fetchActivity}
            className="ml-2 font-semibold underline"
          >
            Retry
          </button>
        </div>
      ) : logs.length === 0 ? (
        <div className="py-8 text-center text-sm text-[#82796F]">
          No recent activity found.
        </div>
      ) : (
        <div className="divide-y divide-[#E5DBCE]">
          {logs.map((log) => (
            <div
              key={log._id}
              className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="text-sm font-semibold text-[#34332F]">
                  {String(log.action || "Activity").replaceAll("_", " ")}
                </p>

                <p className="mt-1 text-sm text-[#82796F]">
                  {log.entityType || "Record"} activity
                  {log.actorId?.name
                    ? ` by ${log.actorId.name}`
                    : ""}
                </p>
              </div>

              <span className="text-xs text-[#82796F]">
                {formatDate(log.createdAt)}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default BranchManagerRecentActivity;
