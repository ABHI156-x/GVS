
import { Link } from "react-router-dom";
import {
  Users,
  ClipboardCheck,
  CreditCard,
  Wallet,
  UserPlus,
  ArrowRight,
} from "lucide-react";

const actions = [
  {
    title: "Manage Members",
    description: "View and manage branch members.",
    path: "/branch-manager/members",
    icon: Users,
  },
  {
    title: "Record Attendance",
    description: "Record member check-ins.",
    path: "/branch-manager/attendance",
    icon: ClipboardCheck,
  },
  {
    title: "Subscriptions",
    description: "Manage member subscriptions.",
    path: "/branch-manager/subscriptions",
    icon: CreditCard,
  },
  {
    title: "Payments",
    description: "View and record payments.",
    path: "/branch-manager/payments",
    icon: Wallet,
  },
  {
    title: "Manage Staff",
    description: "Manage your branch staff.",
    path: "/branch-manager/staff",
    icon: UserPlus,
  },
];

const BranchManagerQuickActions = () => {
  return (
    <section className="rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-5">
      <div className="mb-5">
        <h2 className="text-lg font-bold text-[#34332F]">
          Quick Actions
        </h2>

        <p className="mt-1 text-sm text-[#82796F]">
          Access common branch management operations.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {actions.map((action) => {
          const Icon = action.icon;

          return (
            <Link
              key={action.title}
              to={action.path}
              className="group flex items-center justify-between rounded-xl border border-[#E5DBCE] bg-[#FDF9F3] p-4 transition hover:border-[#B96F50] hover:bg-[#F8EFE7]"
            >
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-[#F1E2D7] p-3 text-[#B96F50]">
                  <Icon size={20} />
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-[#34332F]">
                    {action.title}
                  </h3>

                  <p className="mt-1 text-xs text-[#82796F]">
                    {action.description}
                  </p>
                </div>
              </div>

              <ArrowRight
                size={17}
                className="text-[#82796F] transition group-hover:translate-x-1 group-hover:text-[#B96F50]"
              />
            </Link>
          );
        })}
      </div>
    </section>
  );
};

export default BranchManagerQuickActions;
