
import { Eye, Pencil } from "lucide-react";

const statusStyles = {
  active: "bg-[#E8EDE4] text-[#526B4D]",
  inactive: "bg-[#F1EAE2] text-[#82796F]",
  suspended: "bg-[#F8EAE5] text-[#A45F4D]",
};

const MemberTable = ({
  members,
  loading,
  onView,
  onEdit,
  page,
  totalPages,
  onPageChange,
}) => {
  if (loading) {
    return (
      <div className="rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-10 text-center text-sm text-[#82796F]">
        Loading members...
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[850px] text-left">
          <thead className="bg-[#F5F0E8] text-xs uppercase tracking-wide text-[#76513F]">
            <tr>
              <th className="px-5 py-4">Member</th>
              <th className="px-5 py-4">Phone</th>
              <th className="px-5 py-4">Email</th>
              <th className="px-5 py-4">Joining Date</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#E5DBCE]">
            {members.length === 0 ? (
              <tr>
                <td
                  colSpan="6"
                  className="px-5 py-12 text-center text-sm text-[#82796F]"
                >
                  No members found.
                </td>
              </tr>
            ) : (
              members.map((member) => (
                <tr
                  key={member._id}
                  className="transition hover:bg-[#FDF9F3]"
                >
                  <td className="px-5 py-4">
                    <p className="font-semibold text-[#34332F]">
                      {member.firstName} {member.lastName || ""}
                    </p>

                    <p className="mt-1 text-xs text-[#82796F]">
                      {member.memberId || "Member ID unavailable"}
                    </p>
                  </td>

                  <td className="px-5 py-4 text-sm text-[#76513F]">
                    {member.phone || "—"}
                  </td>

                  <td className="px-5 py-4 text-sm text-[#76513F]">
                    {member.email || "—"}
                  </td>

                  <td className="px-5 py-4 text-sm text-[#76513F]">
                    {member.joiningDate
                      ? new Date(member.joiningDate).toLocaleDateString("en-IN")
                      : "—"}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                        statusStyles[member.status] ||
                        "bg-[#F1EAE2] text-[#82796F]"
                      }`}
                    >
                      {member.status || "Unknown"}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => onView(member)}
                        title="View member"
                        className="rounded-lg border border-[#E5DBCE] p-2 text-[#76513F] hover:bg-[#F5F0E8]"
                      >
                        <Eye size={17} />
                      </button>

                      <button
                        type="button"
                        onClick={() => onEdit(member)}
                        title="Edit member"
                        className="rounded-lg border border-[#E5DBCE] p-2 text-[#B96F50] hover:bg-[#F5E9DF]"
                      >
                        <Pencil size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col items-center justify-between gap-3 border-t border-[#E5DBCE] px-5 py-4 sm:flex-row">
        <p className="text-xs text-[#82796F]">
          Page {page} of {Math.max(totalPages, 1)}
        </p>

        <div className="flex gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            className="rounded-lg border border-[#E5DBCE] px-4 py-2 text-sm text-[#76513F] hover:bg-[#F5F0E8] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Previous
          </button>

          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            className="rounded-lg border border-[#E5DBCE] px-4 py-2 text-sm text-[#76513F] hover:bg-[#F5F0E8] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

export default MemberTable;
