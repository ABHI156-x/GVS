
import { useEffect, useState } from "react";
import { X, Clock, CalendarDays } from "lucide-react";
import api from "../../services/api";

const MemberAttendanceModal = ({ member, onClose }) => {
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(
          `/attendance/member/${member._id}`
        );

        setAttendance(response.data.attendance || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Failed to load member attendance."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [member._id]);

  const formatDate = (value) =>
    new Date(value).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  const formatTime = (value) =>
    new Date(value).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-[85vh] w-full max-w-2xl overflow-hidden rounded-2xl bg-[#FFFDF9] shadow-xl">
        <div className="flex items-center justify-between border-b border-[#E5DBCE] p-5">
          <div>
            <h2 className="text-lg font-semibold text-[#34332F]">
              Attendance History
            </h2>
            <p className="mt-1 text-sm text-[#82796F]">
              {member.firstName} {member.lastName || ""} ·{" "}
              {member.memberId}
            </p>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-[#82796F] hover:bg-[#F5F0E8]"
          >
            <X size={20} />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-5">
          {loading ? (
            <p className="py-10 text-center text-sm text-[#82796F]">
              Loading attendance history...
            </p>
          ) : error ? (
            <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
              {error}
            </p>
          ) : attendance.length === 0 ? (
            <div className="py-10 text-center">
              <CalendarDays
                size={32}
                className="mx-auto mb-3 text-[#B9AA98]"
              />
              <p className="font-medium text-[#34332F]">
                No attendance history
              </p>
              <p className="mt-1 text-sm text-[#82796F]">
                This member has no recorded entries.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {attendance.map((record) => (
                <div
                  key={record._id}
                  className="flex items-center justify-between gap-4 rounded-xl border border-[#E5DBCE] p-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-[#F5E9DF] p-3 text-[#96563D]">
                      <CalendarDays size={19} />
                    </div>

                    <div>
                      <p className="font-medium text-[#34332F]">
                        {formatDate(record.entryAt)}
                      </p>
                      <p className="mt-1 flex items-center gap-1 text-xs text-[#82796F]">
                        <Clock size={13} />
                        {formatTime(record.entryAt)}
                      </p>
                    </div>
                  </div>

                  <span className="rounded-full bg-[#F5F0E8] px-3 py-1 text-xs font-medium capitalize text-[#76513F]">
                    {record.source || "manual"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border-t border-[#E5DBCE] p-4 text-right">
          <button
            onClick={onClose}
            className="rounded-lg bg-[#B96F50] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#96563D]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default MemberAttendanceModal;
