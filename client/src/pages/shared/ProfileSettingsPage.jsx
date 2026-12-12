import { useEffect, useState } from "react";
import { ShieldCheck, UserRound, Mail, Briefcase, Building2, Phone } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

const ProfileSettingsPage = () => {
  const { user } = useAuth();
  const [memberProfile, setMemberProfile] = useState(null);

  useEffect(() => {
    if (user?.role === "member") {
      api
        .get("/member-portal/me/profile")
        .then((res) => setMemberProfile(res.data.member || null))
        .catch(() => setMemberProfile(null));
    }
  }, [user]);

  const branchName =
    user?.branch?.name ||
    user?.branchId?.name ||
    memberProfile?.branchId?.name ||
    (user?.role === "super_admin" ? "All Branches" : "Not assigned");

  const details = [
    { label: "Full Name", value: user?.name, icon: UserRound },
    { label: "Email Address", value: user?.email, icon: Mail },
    { label: "Account Role", value: user?.role?.replace(/_/g, " "), icon: Briefcase },
    { label: "Branch Assignment", value: branchName, icon: Building2 },
  ];

  if (memberProfile) {
    details.push(
      { label: "Member ID", value: memberProfile.memberId, icon: ShieldCheck },
      { label: "Phone", value: memberProfile.phone, icon: Phone }
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#34332F]">Profile & Settings</h1>
        <p className="mt-1 text-sm text-[#82796F]">
          View your account information, branch assignment, and session security.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-[#E5DBCE] bg-[#FFFDF9] p-6 shadow-sm">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#E8DED0] text-[#96563D]">
            <UserRound size={30} />
          </div>

          <h2 className="mt-5 text-xl font-bold text-[#34332F]">
            {user?.name || "Account"}
          </h2>
          <p className="mt-1 text-sm text-[#82796F]">{user?.email}</p>

          <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#71836B]/10 px-3 py-1.5 text-xs font-semibold text-[#71836B]">
            <ShieldCheck size={15} />
            Active Session
          </div>
        </div>

        <div className="rounded-xl border border-[#E5DBCE] bg-[#FFFDF9] p-6 shadow-sm lg:col-span-2">
          <h2 className="text-lg font-bold text-[#34332F]">Account Information</h2>
          <p className="mt-1 text-sm text-[#82796F]">
            Your verified account and role details.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
            {details.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="rounded-lg border border-[#E5DBCE] bg-[#F5F0E8] p-4"
                >
                  <div className="flex items-center gap-2 text-[#82796F]">
                    <Icon size={17} />
                    <span className="text-xs font-medium">{item.label}</span>
                  </div>
                  <p className="mt-3 break-words text-sm font-semibold capitalize text-[#34332F]">
                    {item.value || "Not available"}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-[#E5DBCE] bg-[#FFFDF9] p-5">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-1 text-[#71836B]" size={22} />
          <div>
            <h3 className="font-semibold text-[#34332F]">Account Security</h3>
            <p className="mt-1 text-sm leading-6 text-[#82796F]">
              Your account uses authenticated JWT access and a protected HTTP-only
              refresh-token session. Contact your branch manager or system
              administrator if you need profile or permission updates.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileSettingsPage;
