import {
  LayoutDashboard,
  UserRound,
  CreditCard,
  Wallet,
  ClipboardCheck,
  Building2,
  Bell,
  Settings,
} from "lucide-react";
import PortalLayout from "./PortalLayout";

const navigation = [
  { name: "Dashboard", path: "/member", icon: LayoutDashboard },
  { name: "My Profile", path: "/member/profile", icon: UserRound },
  { name: "My Membership", path: "/member/membership", icon: CreditCard },
  { name: "My Payments", path: "/member/payments", icon: Wallet },
  { name: "My Attendance", path: "/member/attendance", icon: ClipboardCheck },
  { name: "My Branch", path: "/member/branch", icon: Building2 },
  { name: "Notifications", path: "/member/notifications", icon: Bell },
  { name: "Settings", path: "/member/settings", icon: Settings },
];

const MemberLayout = () => (
  <PortalLayout
    panelTitle="Member Portal"
    basePath="/member"
    navigation={navigation}
    notificationsPath="/member/notifications"
    settingsPath="/member/settings"
  />
);

export default MemberLayout;
