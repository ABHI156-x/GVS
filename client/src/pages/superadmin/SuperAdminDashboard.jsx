import { useEffect, useState } from "react";
import {
  Building2,
  CalendarCheck,
  Clock,
  CreditCard,
  IndianRupee,
  RefreshCw,
  TrendingUp,
  UserCheck,
  Users,
  UserX,
} from "lucide-react";
import api from "../../services/api";
import { AlertBanner, PageHeader, StatCard } from "../../components/CommonUI";
import DataTable from "../../components/DataTable";

const formatCurrency = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN")}`;

const SuperAdminDashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [branchStats, setBranchStats] = useState([]);
  const [branches, setBranches] = useState([]);
  const [branchFilter, setBranchFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const [statsRes, branchesRes] = await Promise.all([
        api.get("/dashboard/stats", {
          params: { branchId: branchFilter || undefined },
        }),
        api.get("/branches"),
      ]);

      setDashboard(statsRes.data.dashboard || null);
      setBranchStats(statsRes.data.branchStats || []);
      setBranches(branchesRes.data.branches || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load dashboard statistics."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, [branchFilter]);

  const branchColumns = [
    {
      key: "branch",
      header: "Branch",
      render: (row) => (
        <div>
          <p className="font-semibold text-[#34332F]">{row.branchName}</p>
          <p className="mt-0.5 text-xs text-[#82796F]">{row.branchCode}</p>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
            row.status === "active"
              ? "bg-[#E6EEE3] text-[#526B4D]"
              : "bg-gray-100 text-gray-600"
          }`}
        >
          {row.status}
        </span>
      ),
    },
    {
      key: "totalMembers",
      header: "Total Members",
      render: (row) => row.totalMembers ?? 0,
    },
    {
      key: "activeMembers",
      header: "Active Members",
      render: (row) => row.activeMembers ?? 0,
    },
    {
      key: "todayAttendance",
      header: "Today Attendance",
      render: (row) => row.todayAttendance ?? 0,
    },
    {
      key: "totalRevenue",
      header: "Total Revenue",
      align: "right",
      render: (row) => (
        <span className="font-semibold text-[#71836B]">
          {formatCurrency(row.totalRevenue)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Super Admin Dashboard"
        description="Organization-wide overview of branches, memberships, attendance, and revenue."
        actions={
          <>
            <select
              aria-label="Filter by branch"
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value)}
              className="rounded-xl border border-[#E5DBCE] bg-[#FFFDF9] px-3 py-2.5 text-sm outline-none focus:border-[#B96F50]"
            >
              <option value="">All Branches</option>
              {branches.map((branch) => (
                <option key={branch._id} value={branch._id}>
                  {branch.branchCode} - {branch.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={fetchDashboard}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl border border-[#E5DBCE] bg-[#FFFDF9] px-4 py-2.5 text-sm font-medium text-[#76513F] hover:bg-[#F5F0E8] disabled:opacity-50"
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
          </>
        }
      />

      <AlertBanner type="error" message={error} onClose={() => setError("")} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Members"
          value={loading ? "—" : dashboard?.totalMembers ?? 0}
          icon={Users}
        />
        <StatCard
          label="Active Members"
          value={loading ? "—" : dashboard?.activeMembers ?? 0}
          icon={UserCheck}
          valueClass="text-[#71836B]"
        />
        <StatCard
          label="Inactive / Suspended"
          value={loading ? "—" : dashboard?.inactiveMembers ?? 0}
          icon={UserX}
          valueClass="text-[#B96F50]"
        />
        <StatCard
          label="Today's Attendance"
          value={loading ? "—" : dashboard?.todayAttendance ?? 0}
          icon={CalendarCheck}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Active Subscriptions"
          value={loading ? "—" : dashboard?.activeSubscriptions ?? 0}
          icon={CreditCard}
          valueClass="text-[#71836B]"
        />
        <StatCard
          label="Expiring in 7 Days"
          value={loading ? "—" : dashboard?.expiringSubscriptionsWithin7Days ?? 0}
          icon={Clock}
          valueClass="text-amber-700"
        />
        <StatCard
          label="Pending Payments"
          value={loading ? "—" : dashboard?.pendingSubscriptions ?? 0}
          icon={Clock}
          valueClass="text-[#B96F50]"
        />
        <StatCard
          label="Total Revenue"
          value={loading ? "—" : formatCurrency(dashboard?.revenue?.total)}
          hint={
            dashboard
              ? `Today: ${formatCurrency(dashboard.revenue?.today)} • This month: ${formatCurrency(dashboard.revenue?.thisMonth)}`
              : undefined
          }
          icon={IndianRupee}
          valueClass="text-[#71836B]"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <StatCard
          label="Today's Revenue"
          value={loading ? "—" : formatCurrency(dashboard?.revenue?.today)}
          icon={TrendingUp}
        />
        <StatCard
          label="This Month Revenue"
          value={loading ? "—" : formatCurrency(dashboard?.revenue?.thisMonth)}
          icon={IndianRupee}
          valueClass="text-[#71836B]"
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] shadow-sm">
        <div className="flex items-center justify-between border-b border-[#E5DBCE] p-5">
          <div>
            <h2 className="font-semibold text-[#34332F]">Branch Performance</h2>
            <p className="mt-1 text-xs text-[#82796F]">
              Member counts, daily check-ins, and revenue by branch.
            </p>
          </div>
          <Building2 size={20} className="text-[#B96F50]" />
        </div>

        <DataTable
          columns={branchColumns}
          rows={branchStats}
          loading={loading}
          emptyIcon={Building2}
          emptyTitle="No branch stats available"
          emptyDescription="Create a branch to start seeing branch performance metrics."
          rowKey={(row) => row.branchId}
        />
      </div>
    </div>
  );
};

export default SuperAdminDashboard;
