
import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Building2,
  Users,
  UserRoundCog,
  Layers,
  CreditCard,
  Wallet,
  ClipboardCheck,
  FileBarChart,
  Bell,
  Settings,
  Menu,
  X,
  LogOut,
  Dumbbell,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

const navigation = [
  {
    name: "Dashboard",
    path: "/branch-manager",
    icon: LayoutDashboard,
    end: true,
  },
  {
    name: "Branch Profile",
    path: "/branch-manager/branch",
    icon: Building2,
  },
  {
    name: "Members",
    path: "/branch-manager/members",
    icon: Users,
  },
  {
    name: "Staff",
    path: "/branch-manager/staff",
    icon: UserRoundCog,
  },
  {
    name: "Plans",
    path: "/branch-manager/plans",
    icon: Layers,
  },
  {
    name: "Subscriptions",
    path: "/branch-manager/subscriptions",
    icon: CreditCard,
  },
  {
    name: "Payments",
    path: "/branch-manager/payments",
    icon: Wallet,
  },
  {
    name: "Attendance",
    path: "/branch-manager/attendance",
    icon: ClipboardCheck,
  },
  {
    name: "Reports",
    path: "/branch-manager/reports",
    icon: FileBarChart,
  },
  {
    name: "Notifications",
    path: "/branch-manager/notifications",
    icon: Bell,
  },
  {
    name: "Settings",
    path: "/branch-manager/settings",
    icon: Settings,
  },
];

const BranchManagerLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F0E8]">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/30 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-[#E5DBCE] bg-[#FFFDF9] transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-[#E5DBCE] px-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#B96F50] p-2 text-white">
              <Dumbbell size={23} />
            </div>

            <div>
              <h2 className="font-bold tracking-wide text-[#34332F]">
                GVS FITNESS
              </h2>

              <p className="text-[10px] tracking-widest text-[#82796F]">
                BRANCH MANAGEMENT
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-2 text-[#76513F] hover:bg-[#F5F0E8] lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <div className="border-b border-[#E5DBCE] px-6 py-5">
          <p className="text-xs text-[#82796F]">SIGNED IN AS</p>

          <p className="mt-1 font-semibold text-[#34332F]">
            {user?.name || "Branch Manager"}
          </p>

          <p className="mt-1 text-xs capitalize text-[#B96F50]">
            {user?.role?.replace("_", " ") || "Branch Manager"}
          </p>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-4">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                    isActive
                      ? "bg-[#F5E9DF] text-[#96563D]"
                      : "text-[#76513F] hover:bg-[#F5F0E8]"
                  }`
                }
              >
                <Icon size={19} />
                {item.name}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-[#E5DBCE] p-4">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-[#A45F4D] transition hover:bg-[#F8EAE5]"
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>

      <div className="min-h-screen lg:pl-72">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E5DBCE] bg-[#FFFDF9]/95 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-[#76513F] hover:bg-[#F5F0E8] lg:hidden"
            >
              <Menu size={22} />
            </button>

            <span className="text-sm font-semibold text-[#34332F]">
              Branch Manager Portal
            </span>
          </div>

          <span className="text-sm text-[#82796F]">
            {user?.name || "Branch Manager"}
          </span>
        </header>

        <main className="mx-auto max-w-[1600px] p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default BranchManagerLayout;
