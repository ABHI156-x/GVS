import { useEffect, useState } from "react";
import {
  CalendarCheck,
  Clock,
  CreditCard,
  IndianRupee,
  RefreshCw,
  UserCheck,
  Users,
} from "lucide-react";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { AlertBanner, PageHeader, Spinner, StatCard } from "../../components/CommonUI";
import { formatCurrency } from "../../utils/format";

const copy = {
  receptionist: {
    title: "Reception desk",
    description: "Today's check-ins, memberships and collections for your branch.",
    showPayments: true,
  },
  trainer: {
    title: "Trainer overview",
    description: "Branch members, active memberships and today's attendance.",
    showPayments: false,
  },
};

const OperationsDashboard = ({ audience = "receptionist" }) => {
  const { user } = useAuth();
  const details = copy[audience] || copy.receptionist;
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const now = new Date();
      const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const todayIso = todayStart.toISOString().split("T")[0];
      const weekAhead = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

      const requests = [
        api.get("/members", { params: { limit: 1 } }),
        api.get("/members", { params: { limit: 1, status: "active" } }),
        api.get("/attendance", { params: { from: todayIso, to: todayIso, limit: 1 } }),
        api.get("/subscriptions"),
      ];

      if (details.showPayments) {
        requests.push(api.get("/payments", { params: { status: "completed" } }));
      }

      const [allMembersRes, activeMembersRes, attendanceRes, subsRes, paymentsRes] =
        await Promise.all(requests);

      const subs = subsRes.data.subscriptions || [];
      const activeSubs = subs.filter(
        (s) => s.paymentStatus === "paid" && ["active", "scheduled"].includes(s.status)
      );
      const expiringWithin7Days = activeSubs.filter((s) => {
        const end = new Date(s.endDate);
        return end >= now && end <= weekAhead;
      }).length;
      const pendingSubs = subs.filter((s) => s.paymentStatus === "pending").length;

      let todayRevenue = 0;
      if (paymentsRes) {
        const payments = paymentsRes.data.payments || [];
        todayRevenue = payments
          .filter((p) => p.paidAt && new Date(p.paidAt) >= todayStart)
          .reduce((sum, p) => sum + Number(p.amount || 0), 0);
      }

      setDashboard({
        totalMembers: allMembersRes.data.total ?? allMembersRes.data.count ?? 0,
        activeMembers: activeMembersRes.data.total ?? activeMembersRes.data.count ?? 0,
        todayAttendance: attendanceRes.data.total ?? 0,
        activeSubscriptions: activeSubs.length,
        expiringSubscriptionsWithin7Days: expiringWithin7Days,
        pendingSubscriptions: pendingSubs,
        revenue: { today: todayRevenue },
      });
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load dashboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, [audience]);

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${details.title}${user?.name ? ` · ${user.name}` : ""}`}
        description={details.description}
        actions={
          <button
            type="button"
            onClick={fetchDashboard}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-[#E5DBCE] bg-[#FFFDF9] px-4 py-2.5 text-sm font-semibold text-[#76513F] hover:bg-[#F5F0E8] disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        }
      />

      <AlertBanner type="error" message={error} onClose={() => setError("")} />

      {loading && !dashboard ? (
        <Spinner label="Loading branch summary..." />
      ) : dashboard ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <StatCard
            label="Today's check-ins"
            value={dashboard.todayAttendance ?? 0}
            icon={CalendarCheck}
          />
          <StatCard
            label="Total members"
            value={dashboard.totalMembers ?? 0}
            icon={Users}
          />
          <StatCard
            label="Active members"
            value={dashboard.activeMembers ?? 0}
            icon={UserCheck}
          />
          <StatCard
            label="Active subscriptions"
            value={dashboard.activeSubscriptions ?? 0}
            icon={CreditCard}
          />
          <StatCard
            label="Expiring within 7 days"
            value={dashboard.expiringSubscriptionsWithin7Days ?? 0}
            icon={Clock}
          />
          {details.showPayments && (
            <StatCard
              label="Today's collections"
              value={formatCurrency(dashboard.revenue?.today)}
              hint={`Pending subscriptions: ${dashboard.pendingSubscriptions ?? 0}`}
              icon={IndianRupee}
            />
          )}
        </div>
      ) : null}
    </div>
  );
};

export default OperationsDashboard;
