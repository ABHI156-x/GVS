import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  Settings,
  UserRound,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

const roleDisplayLabels = {
  super_admin: "Super Administrator",
  branch_manager: "Branch Manager",
  receptionist: "Receptionist",
  trainer: "Trainer",
  member: "Member",
};

const PortalLayout = ({
  panelTitle,
  basePath,
  navigation,
  notificationsPath,
  settingsPath,
}) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [recentNotifications, setRecentNotifications] = useState([]);

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const loadNotificationsSummary = async () => {
    try {
      const res = await api.get("/notifications", {
        params: { limit: 5 },
      });
      setUnreadCount(res.data.unreadCount || 0);
      setRecentNotifications(res.data.notifications || []);
    } catch {
      // Keep header resilient if notification fetch fails
    }
  };

  useEffect(() => {
    if (user) loadNotificationsSummary();
  }, [user]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleMarkRead = async (notificationId) => {
    try {
      await api.patch(`/notifications/${notificationId}/read`);
      await loadNotificationsSummary();
    } catch {
      // ignore
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/", { replace: true });
  };

  const branchSubtitle =
    user?.branch?.name ||
    (user?.role === "super_admin" ? "All Branches" : "GVS Fitness Management");

  return (
    <div className="min-h-screen bg-[#F5F0E8] text-[#34332F]">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        aria-label="Sidebar navigation"
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-[#76513F] text-white transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-white/15 px-6">
          <div>
            <h1 className="text-xl font-bold tracking-wide">GVS FITNESS</h1>
            <p className="mt-1 text-xs text-[#E8DED0]">Management System</p>
          </div>

          <button
            type="button"
            aria-label="Close menu"
            className="lg:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={22} />
          </button>
        </div>

        <div className="px-6 py-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#E8DED0]">
            Main Menu
          </p>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-5">
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === basePath}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? "bg-[#B96F50] text-white shadow-sm"
                      : "text-[#F5F0E8] hover:bg-white/10"
                  }`
                }
              >
                <Icon size={18} />
                <span className="truncate">{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-white/15 p-4">
          <div className="mb-3">
            <p className="truncate text-sm font-semibold">
              {user?.name || "Account"}
            </p>
            <p className="text-xs text-[#E8DED0]">
              {roleDisplayLabels[user?.role] || user?.role}
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-4 py-2.5 text-sm text-[#F5F0E8] transition hover:bg-white/10"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      <div className="min-h-screen lg:pl-64">
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-[#E5DBCE] bg-[#FFFDF9] px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open menu"
              className="rounded-lg p-1.5 text-[#76513F] hover:bg-[#F5F0E8] lg:hidden"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={24} />
            </button>

            <div>
              <h2 className="text-base font-bold sm:text-lg">{panelTitle}</h2>
              <p className="text-xs text-[#82796F]">{branchSubtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Notifications dropdown */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                aria-label="Notifications"
                onClick={() => {
                  const next = !notifOpen;
                  setNotifOpen(next);
                  setProfileOpen(false);
                  if (next) loadNotificationsSummary();
                }}
                className="relative rounded-xl border border-[#E5DBCE] bg-[#F5F0E8] p-2.5 text-[#76513F] hover:bg-[#E8DED0]"
              >
                <Bell size={18} />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#B96F50] px-1 text-[10px] font-bold text-white">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] shadow-xl">
                  <div className="flex items-center justify-between border-b border-[#E5DBCE] px-4 py-3">
                    <span className="text-sm font-bold text-[#34332F]">
                      Notifications ({unreadCount} unread)
                    </span>
                    {notificationsPath && (
                      <button
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          navigate(notificationsPath);
                        }}
                        className="text-xs font-semibold text-[#B96F50] hover:underline"
                      >
                        View all
                      </button>
                    )}
                  </div>

                  <div className="max-h-72 divide-y divide-[#E5DBCE] overflow-y-auto">
                    {recentNotifications.length === 0 ? (
                      <p className="p-6 text-center text-xs text-[#82796F]">
                        No notifications yet.
                      </p>
                    ) : (
                      recentNotifications.map((item) => (
                        <div
                          key={item._id}
                          className={`p-3.5 text-xs ${
                            item.isRead ? "bg-[#FFFDF9]" : "bg-[#FAF6F0]"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-semibold text-[#34332F]">
                              {item.title}
                            </p>
                            {!item.isRead && (
                              <button
                                type="button"
                                onClick={() => handleMarkRead(item._id)}
                                className="shrink-0 font-semibold text-[#B96F50] hover:underline"
                              >
                                Mark read
                              </button>
                            )}
                          </div>
                          <p className="mt-1 line-clamp-2 text-[#625A52]">
                            {item.message}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile dropdown */}
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(!profileOpen);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 rounded-xl border border-[#E5DBCE] bg-[#F5F0E8] px-3 py-2 text-left hover:bg-[#E8DED0]"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#B96F50] text-white">
                  <UserRound size={15} />
                </div>
                <div className="hidden sm:block">
                  <p className="max-w-[140px] truncate text-xs font-semibold text-[#34332F]">
                    {user?.name}
                  </p>
                  <p className="text-[11px] text-[#82796F]">
                    {roleDisplayLabels[user?.role] || user?.role}
                  </p>
                </div>
                <ChevronDown size={15} className="text-[#82796F]" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-2 shadow-xl">
                  <div className="border-b border-[#E5DBCE] px-3 py-2.5">
                    <p className="truncate text-sm font-semibold text-[#34332F]">
                      {user?.name}
                    </p>
                    <p className="truncate text-xs text-[#82796F]">
                      {user?.email}
                    </p>
                  </div>

                  {settingsPath && (
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        navigate(settingsPath);
                      }}
                      className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-[#34332F] hover:bg-[#F5F0E8]"
                    >
                      <Settings size={16} className="text-[#76513F]" />
                      Profile & Settings
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-red-700 hover:bg-red-50"
                  >
                    <LogOut size={16} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="p-4 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default PortalLayout;
