import {
  LayoutDashboard,
  Users,
  Layers,
  CreditCard,
  Wallet,
  ClipboardCheck,
  Bell,
  Settings,
} from "lucide-react";
import PortalLayout from "./PortalLayout";

const navigation = [
  { name: "Dashboard", path: "/receptionist", icon: LayoutDashboard },
  { name: "Members", path: "/receptionist/members", icon: Users },
  { name: "Plans", path: "/receptionist/plans", icon: Layers },
  { name: "Subscriptions", path: "/receptionist/subscriptions", icon: CreditCard },
  { name: "Payments", path: "/receptionist/payments", icon: Wallet },
  { name: "Attendance", path: "/receptionist/attendance", icon: ClipboardCheck },
  { name: "Notifications", path: "/receptionist/notifications", icon: Bell },
  { name: "Settings", path: "/receptionist/settings", icon: Settings },
];

const ReceptionistLayout = () => (
  <PortalLayout
    panelTitle="Reception Desk"
    basePath="/receptionist"
    navigation={navigation}
    notificationsPath="/receptionist/notifications"
    settingsPath="/receptionist/settings"
  />
);

export default ReceptionistLayout;
