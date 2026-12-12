import {
  LayoutDashboard,
  Building2,
  Users,
  Dumbbell,
  CreditCard,
  ClipboardList,
  IndianRupee,
  CalendarCheck,
  ArrowLeftRight,
  BarChart3,
  ShieldCheck,
  Bell,
  Settings,
} from "lucide-react";
import PortalLayout from "./PortalLayout";

const navigation = [
  { name: "Dashboard", path: "/super-admin", icon: LayoutDashboard },
  { name: "Branches", path: "/super-admin/branches", icon: Building2 },
  { name: "Members", path: "/super-admin/members", icon: Users },
  { name: "Staff", path: "/super-admin/staff", icon: Dumbbell },
  { name: "Membership Plans", path: "/super-admin/plans", icon: CreditCard },
  { name: "Subscriptions", path: "/super-admin/subscriptions", icon: ClipboardList },
  { name: "Payments", path: "/super-admin/payments", icon: IndianRupee },
  { name: "Attendance", path: "/super-admin/attendance", icon: CalendarCheck },
  { name: "Branch Transfers", path: "/super-admin/branch-transfers", icon: ArrowLeftRight },
  { name: "Reports", path: "/super-admin/reports", icon: BarChart3 },
  { name: "Audit Logs", path: "/super-admin/audit-logs", icon: ShieldCheck },
  { name: "Notifications", path: "/super-admin/notifications", icon: Bell },
  { name: "Settings", path: "/super-admin/settings", icon: Settings },
];

const SuperAdminLayout = () => (
  <PortalLayout
    panelTitle="Super Admin Panel"
    basePath="/super-admin"
    navigation={navigation}
    notificationsPath="/super-admin/notifications"
    settingsPath="/super-admin/settings"
  />
);

export default SuperAdminLayout;
