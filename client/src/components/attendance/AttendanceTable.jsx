
import { Eye, UserRound } from "lucide-react";

const formatDate = (value) => {
  if (!value) return "—";

  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatTime = (value) => {
  if (!value) return "—";

  return new Date(value).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const AttendanceTable = ({ attendance, loading, onViewMember }) => {
  if (loading) {
    return (
      <div className="rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-10 text-center text-[#82796F]">
        Loading attendance records...
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9]">
      <div className="border-b border-[#E5DBCE] px-5 py-4">
        <h3 className="font-semibold text-[#34332F]">Attendance Records</h3>
        <p className="mt-1 text-sm text-[#82796F]">
          Member entry history
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[850px] text-left text-sm">
          <thead className="bg-[#F5F0E8] text-xs uppercase tracking-wide text-[#76513F]">
            <tr>
              <th className="px-5 py-4">Member</th>
              <th className="px-5 py-4">Member ID</th>
              <th className="px-5 py-4">Entry Date</th>
              <th className="px-5 py-4">Entry Time</th>
              <th className="px-5 py-4">Source</th>
              <th className="px-5 py-4">Recorded By</th>
              <th className="px-5 py-4 text-right">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#EEE6DC]">
            {attendance.length === 0 ? (
              <tr>
                <td colSpan="7" className="px-5 py-12 text-center">
                  <UserRound
                    size={30}
                    className="mx-auto mb-2 text-[#B9AA98]"
                  />
                  <p className="font-medium text-[#34332F]">
                    No attendance records found
                  </p>
                  <p className="mt-1 text-sm text-[#82796F]">
                    Try changing your filters or recording a new entry.
                  </p>
                </td>
              </tr>
            ) : (
              attendance.map((record) => {
                const member =
                  record.memberId && typeof record.memberId === "object"
                    ? record.memberId
                    : null;

                return (
                  <tr
                    key={record._id}
                    className="transition hover:bg-[#FAF6F0]"
                  >
                    <td className="px-5 py-4">
                      <p className="font-medium text-[#34332F]">
                        {member
                          ? `${member.firstName || ""} ${member.lastName || ""}`.trim()
                          : "Member unavailable"}
                      </p>
                      <p className="mt-1 text-xs text-[#82796F]">
                        {member?.phone || ""}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-[#5E574F]">
                      {member?.memberId || "—"}
                    </td>

                    <td className="px-5 py-4 text-[#5E574F]">
                      {formatDate(record.entryAt)}
                    </td>

                    <td className="px-5 py-4 font-medium text-[#34332F]">
                      {formatTime(record.entryAt)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          record.source === "device"
                            ? "bg-blue-50 text-blue-700"
                            : "bg-[#F5E9DF] text-[#96563D]"
                        }`}
                      >
                        {record.source || "manual"}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-[#5E574F]">
                      {record.recordedBy?.name || "—"}
                    </td>

                    <td className="px-5 py-4 text-right">
                      {member?._id && (
                        <button
                          onClick={() => onViewMember(member)}
                          title="View member attendance"
                          className="rounded-lg p-2 text-[#96563D] hover:bg-[#F5E9DF]"
                        >
                          <Eye size={17} />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AttendanceTable;
