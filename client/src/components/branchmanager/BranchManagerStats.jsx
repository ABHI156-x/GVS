
import {
  Users,
  UserCheck,
  UserX,
  ClipboardCheck,
  CreditCard,
  CalendarClock,
  AlertCircle,
  IndianRupee,
} from "lucide-react";

const formatCurrency = (amount = 0) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

const BranchManagerStats = ({ dashboard }) => {
  const stats = [
    {
      title: "Total Members",
      value: dashboard?.totalMembers ?? 0,
      icon: Users,
      color: "bg-[#F5E9DF] text-[#B96F50]",
    },
    {
      title: "Active Members",
      value: dashboard?.activeMembers ?? 0,
      icon: UserCheck,
      color: "bg-[#E8EDE4] text-[#71836B]",
    },
    {
      title: "Inactive / Suspended",
      value: dashboard?.inactiveMembers ?? 0,
      icon: UserX,
      color: "bg-[#F3E9E5] text-[#A45F4D]",
    },
    {
      title: "Today's Attendance",
      value: dashboard?.todayAttendance ?? 0,
      icon: ClipboardCheck,
      color: "bg-[#EEE8F3] text-[#79618F]",
    },
    {
      title: "Active Subscriptions",
      value: dashboard?.activeSubscriptions ?? 0,
      icon: CreditCard,
      color: "bg-[#E7EEF2] text-[#55788A]",
    },
    {
      title: "Expiring in 7 Days",
      value: dashboard?.expiringSubscriptionsWithin7Days ?? 0,
      icon: CalendarClock,
      color: "bg-[#F5EFE0] text-[#A17B38]",
    },
    {
      title: "Pending Subscriptions",
      value: dashboard?.pendingSubscriptions ?? 0,
      icon: AlertCircle,
      color: "bg-[#F4E8E4] text-[#A45F4D]",
    },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-[#82796F]">
                    {item.title}
                  </p>

                  <h3 className="mt-3 text-2xl font-bold text-[#34332F]">
                    {item.value}
                  </h3>
                </div>

                <div className={`rounded-xl p-3 ${item.color}`}>
                  <Icon size={23} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#F5E9DF] p-3 text-[#B96F50]">
              <IndianRupee size={23} />
            </div>

            <div>
              <p className="text-sm text-[#82796F]">
                Today's Revenue
              </p>

              <h3 className="mt-1 text-2xl font-bold text-[#34332F]">
                {formatCurrency(dashboard?.revenue?.today)}
              </h3>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#E8EDE4] p-3 text-[#71836B]">
              <IndianRupee size={23} />
            </div>

            <div>
              <p className="text-sm text-[#82796F]">
                This Month's Revenue
              </p>

              <h3 className="mt-1 text-2xl font-bold text-[#34332F]">
                {formatCurrency(dashboard?.revenue?.thisMonth)}
              </h3>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BranchManagerStats;
