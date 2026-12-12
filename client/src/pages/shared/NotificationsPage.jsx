import { useEffect, useState } from "react";
import { Bell, Check, Plus, RefreshCw } from "lucide-react";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { AlertBanner, PageHeader, Pagination, StatCard } from "../../components/CommonUI";
import Modal from "../../components/Modal";

const notificationTypes = [
  { value: "general", label: "General" },
  { value: "payment", label: "Payment" },
  { value: "membership", label: "Membership" },
  { value: "attendance", label: "Attendance" },
  { value: "account", label: "Account" },
];

const NotificationsPage = () => {
  const { user } = useAuth();
  const canSend = ["super_admin", "branch_manager", "receptionist"].includes(user?.role);

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [unreadOnly, setUnreadOnly] = useState(false);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showSendModal, setShowSendModal] = useState(false);
  const [members, setMembers] = useState([]);
  const [form, setForm] = useState({
    memberId: "",
    type: "general",
    title: "",
    message: "",
  });

  const fetchNotifications = async (selectedPage = 1) => {
    try {
      setLoading(true);
      setError("");
      const res = await api.get("/notifications", {
        params: {
          page: selectedPage,
          limit: 20,
          unread: unreadOnly ? "true" : undefined,
        },
      });
      setNotifications(res.data.notifications || []);
      setUnreadCount(res.data.unreadCount || 0);
      setPagination(res.data.pagination || null);
      setPage(selectedPage);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load notifications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications(1);
  }, [unreadOnly]);

  const openSendModal = async () => {
    setError("");
    setSuccess("");
    setShowSendModal(true);
    try {
      const res = await api.get("/members", { params: { limit: 100 } });
      const withPortal = (res.data.members || []).filter((m) => Boolean(m.userId));
      setMembers(withPortal);
    } catch {
      setMembers([]);
    }
  };

  const handleMarkRead = async (id) => {
    try {
      setError("");
      await api.patch(`/notifications/${id}/read`);
      await fetchNotifications(page);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to mark notification as read.");
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.memberId || !form.title.trim() || !form.message.trim()) {
      setError("Member, title, and message are required.");
      return;
    }

    try {
      setSubmitting(true);
      await api.post("/notifications", {
        memberId: form.memberId,
        type: form.type,
        title: form.title.trim(),
        message: form.message.trim(),
      });
      setShowSendModal(false);
      setForm({ memberId: "", type: "general", title: "", message: "" });
      setSuccess("Notification sent successfully.");
      await fetchNotifications(1);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to send notification.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        description="View your alerts and send announcements to member portal accounts."
        actions={
          <>
            <button
              type="button"
              onClick={() => fetchNotifications(page)}
              className="flex items-center gap-2 rounded-xl border border-[#E5DBCE] bg-[#FFFDF9] px-4 py-2.5 text-sm font-medium text-[#76513F] hover:bg-[#F5F0E8]"
            >
              <RefreshCw size={16} />
              Refresh
            </button>
            {canSend && (
              <button
                type="button"
                onClick={openSendModal}
                className="flex items-center gap-2 rounded-xl bg-[#B96F50] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#96563D]"
              >
                <Plus size={17} />
                Send Notification
              </button>
            )}
          </>
        }
      />

      <AlertBanner type="error" message={error} onClose={() => setError("")} />
      <AlertBanner type="success" message={success} onClose={() => setSuccess("")} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <StatCard label="Unread Notifications" value={unreadCount} icon={Bell} />
        <StatCard
          label="Total Loaded"
          value={pagination?.total ?? notifications.length}
          icon={Check}
          valueClass="text-[#71836B]"
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5DBCE] p-5">
          <h2 className="font-semibold text-[#34332F]">Inbox</h2>
          <label className="flex cursor-pointer items-center gap-2 text-sm text-[#5D554D]">
            <input
              type="checkbox"
              checked={unreadOnly}
              onChange={(e) => setUnreadOnly(e.target.checked)}
              className="accent-[#B96F50]"
            />
            Unread only
          </label>
        </div>

        {loading ? (
          <div className="p-12 text-center text-sm text-[#82796F]">
            Loading notifications...
          </div>
        ) : notifications.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#82796F]">
            No notifications found.
          </div>
        ) : (
          <div className="divide-y divide-[#E5DBCE]">
            {notifications.map((item) => (
              <div
                key={item._id}
                className={`flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center ${
                  item.isRead ? "bg-[#FFFDF9]" : "bg-[#FAF6F0]"
                }`}
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#E8DED0] px-2.5 py-0.5 text-xs font-semibold capitalize text-[#76513F]">
                      {item.type}
                    </span>
                    {!item.isRead && (
                      <span className="rounded-full bg-[#B96F50] px-2 py-0.5 text-[10px] font-bold text-white">
                        NEW
                      </span>
                    )}
                    <span className="text-xs text-[#82796F]">
                      {new Date(item.createdAt).toLocaleString("en-IN")}
                    </span>
                  </div>
                  <h3 className="font-semibold text-[#34332F]">{item.title}</h3>
                  <p className="text-sm text-[#5D554D]">{item.message}</p>
                </div>

                {!item.isRead && (
                  <button
                    type="button"
                    onClick={() => handleMarkRead(item._id)}
                    className="shrink-0 self-start rounded-xl border border-[#E5DBCE] px-3.5 py-2 text-xs font-semibold text-[#76513F] hover:bg-[#E8DED0] sm:self-center"
                  >
                    Mark as Read
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        <Pagination
          page={page}
          totalPages={pagination?.totalPages}
          total={pagination?.total}
          onPageChange={(p) => fetchNotifications(p)}
          loading={loading}
        />
      </div>

      <Modal
        open={showSendModal}
        onClose={() => setShowSendModal(false)}
        title="Send Notification"
        subtitle="Send a notification to a member with an active portal account."
      >
        <form onSubmit={handleSend} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#5D554D]">
              Member *
            </label>
            <select
              value={form.memberId}
              onChange={(e) => setForm((p) => ({ ...p, memberId: e.target.value }))}
              required
              className="w-full rounded-xl border border-[#E5DBCE] bg-[#F5F0E8] px-3 py-2.5 text-sm outline-none focus:border-[#B96F50]"
            >
              <option value="">
                {members.length
                  ? "Select member with portal account"
                  : "No members with portal accounts found"}
              </option>
              {members.map((m) => (
                <option key={m._id} value={m._id}>
                  {m.firstName} {m.lastName} ({m.memberId})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#5D554D]">
              Type *
            </label>
            <select
              value={form.type}
              onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}
              className="w-full rounded-xl border border-[#E5DBCE] bg-[#F5F0E8] px-3 py-2.5 text-sm outline-none focus:border-[#B96F50]"
            >
              {notificationTypes.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#5D554D]">
              Title *
            </label>
            <input
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              maxLength={120}
              required
              placeholder="Notification title"
              className="w-full rounded-xl border border-[#E5DBCE] bg-[#F5F0E8] px-3 py-2.5 text-sm outline-none focus:border-[#B96F50]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#5D554D]">
              Message *
            </label>
            <textarea
              rows={3}
              value={form.message}
              onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
              maxLength={1000}
              required
              placeholder="Write your message..."
              className="w-full resize-none rounded-xl border border-[#E5DBCE] bg-[#F5F0E8] px-3 py-2.5 text-sm outline-none focus:border-[#B96F50]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowSendModal(false)}
              className="rounded-xl border border-[#E5DBCE] px-4 py-2.5 text-sm font-medium text-[#76513F]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || !members.length}
              className="rounded-xl bg-[#B96F50] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#96563D] disabled:opacity-50"
            >
              {submitting ? "Sending..." : "Send"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default NotificationsPage;
