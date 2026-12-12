import {
  LayoutDashboard,
  Users,
  CreditCard,
  ClipboardCheck,
  Bell,
  Settings,
} from "lucide-react";
import PortalLayout from "./PortalLayout";

const navigation = [
  { name: "Dashboard", path: "/trainer", icon: LayoutDashboard },
  { name: "Members", path: "/trainer/members", icon: Users },
  { name: "Memberships", path: "/trainer/subscriptions", icon: CreditCard },
  { name: "Attendance", path: "/trainer/attendance", icon: ClipboardCheck },
  { name: "Notifications", path: "/trainer/notifications", icon: Bell },
  { name: "Settings", path: "/trainer/settings", icon: Settings },
];

const TrainerLayout = () => (
  <PortalLayout
    panelTitle="Trainer Portal"
    basePath="/trainer"
    navigation={navigation}
    notificationsPath="/trainer/notifications"
    settingsPath="/trainer/settings"
  />
);

export default TrainerLayout;
