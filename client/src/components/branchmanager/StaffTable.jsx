
import { Eye, UserCheck, UserX } from "lucide-react";

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function StaffTable({
  staff = [],
  loading,
  onView,
  onToggleStatus,
  currentUserId,
}) {
  if (loading) {
    return (
      <div className="rounded-2xl border border-[#E8DED0] bg-white p-10 text-center text-sm text-[#76513F]">
        Loading staff members...
      </div>
    );
  }

  if (staff.length === 0) {
    return (
      <div className="rounded-2xl border border-[#E8DED0] bg-white p-10 text-center">
        <p className="font-semibold text-[#34332F]">No staff members found</p>
        <p className="mt-1 text-sm text-[#918477]">
          Try changing your filters or add a new staff account.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-[#E8DED0] bg-white">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[850px] text-left text-sm">
          <thead className="bg-[#F5F0E8] text-xs uppercase tracking-wide text-[#76513F]">
            <tr>
              <th className="px-5 py-4 font-semibold">Staff member</th>
              <th className="px-5 py-4 font-semibold">Email</th>
              <th className="px-5 py-4 font-semibold">Role</th>
              <th className="px-5 py-4 font-semibold">Joined</th>
              <th className="px-5 py-4 font-semibold">Status</th>
              <th className="px-5 py-4 text-right font-semibold">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#F0E9E0]">
            {staff.map((person) => (
              <tr key={person._id || person.id} className="hover:bg-[#FCFAF7]">
                <td className="px-5 py-4">
                  <p className="font-semibold text-[#34332F]">
                    {person.name || "Unnamed"}
                  </p>
                </td>

                <td className="px-5 py-4 text-[#76513F]">
                  {person.email}
                </td>

                <td className="px-5 py-4">
                  <span className="rounded-full bg-[#F5F0E8] px-3 py-1 text-xs font-medium capitalize text-[#76513F]">
                    {person.role?.replace("_", " ")}
                  </span>
                </td>

                <td className="px-5 py-4 text-[#76513F]">
                  {formatDate(person.createdAt)}
                </td>

                <td className="px-5 py-4">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      person.isActive
                        ? "bg-[#EAF1E7] text-[#526B4B]"
                        : "bg-[#F8E9E4] text-[#A6533C]"
                    }`}
                  >
                    {person.isActive ? "Active" : "Inactive"}
                  </span>
                </td>

                <td className="px-5 py-4">
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onView(person)}
                      title="View details"
                      className="rounded-lg border border-[#E8DED0] p-2 text-[#76513F] hover:bg-[#F5F0E8]"
                    >
                      <Eye size={16} />
                    </button>

                    {String(person._id || person.id) !== String(currentUserId) && (
                      <button
                        type="button"
                        onClick={() => onToggleStatus(person)}
                        title={person.isActive ? "Deactivate staff" : "Activate staff"}
                        className={`rounded-lg border p-2 ${
                          person.isActive
                            ? "border-[#E8DED0] text-[#A6533C] hover:bg-[#F8E9E4]"
                            : "border-[#DCE7D7] text-[#526B4B] hover:bg-[#EAF1E7]"
                        }`}
                      >
                        {person.isActive ? (
                          <UserX size={16} />
                        ) : (
                          <UserCheck size={16} />
                        )}
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="border-t border-[#F0E9E0] px-5 py-3 text-xs text-[#918477]">
        Showing {staff.length} staff member{staff.length === 1 ? "" : "s"}
      </div>
    </div>
  );
}
