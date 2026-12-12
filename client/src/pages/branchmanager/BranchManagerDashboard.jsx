
import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";

import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

import BranchManagerStats from "../../components/branchmanager/BranchManagerStats";
import BranchManagerQuickActions from "../../components/branchmanager/BranchManagerQuickActions";
import BranchManagerRecentActivity from "../../components/branchmanager/BranchManagerRecentActivity";

const BranchManagerDashboard = () => {
  const { user } = useAuth();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/dashboard/stats");

      setDashboard(response.data.dashboard || {});
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load dashboard statistics."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-[#B96F50]">
            BRANCH MANAGEMENT
          </p>

          <h1 className="mt-1 text-2xl font-bold text-[#34332F]">
            Welcome, {user?.name || "Branch Manager"}
          </h1>

          <p className="mt-2 text-sm text-[#82796F]">
            Monitor your branch operations and performance.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchDashboard}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl border border-[#E5DBCE] bg-[#FFFDF9] px-4 py-3 text-sm font-semibold text-[#76513F] transition hover:bg-[#F5F0E8] disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
          />
          Refresh Dashboard
        </button>
      </div>

      {error && (
        <div className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>

          <button
            type="button"
            onClick={fetchDashboard}
            className="font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {loading && !dashboard ? (
        <div className="rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-10 text-center text-sm text-[#82796F]">
          Loading branch dashboard...
        </div>
      ) : dashboard ? (
        <>
          <BranchManagerStats dashboard={dashboard} />

          <BranchManagerQuickActions />

          <BranchManagerRecentActivity />
        </>
      ) : !error ? (
        <div className="rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-8 text-center text-sm text-[#82796F]">
          No dashboard data available.
        </div>
      ) : null}
    </div>
  );
};

export default BranchManagerDashboard;
