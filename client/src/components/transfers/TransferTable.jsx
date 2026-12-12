
import { Eye, ArrowRightLeft, UserRound } from "lucide-react";

const formatDate = (value) => {
  if (!value) return "—";

  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const TransferTable = ({ transfers, loading, onViewHistory }) => {
  if (loading) {
    return (
      <div className="rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-10 text-center text-[#82796F]">
        Loading branch transfers...
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9]">
      <div className="border-b border-[#E5DBCE] px-5 py-4">
        <h3 className="font-semibold text-[#34332F]">Transfer Records</h3>
        <p className="mt-1 text-sm text-[#82796F]">
          History of member branch movements
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[950px] text-left text-sm">
          <thead className="bg-[#F5F0E8] text-xs uppercase tracking-wide text-[#76513F]">
            <tr>
              <th className="px-5 py-4">Member</th>
              <th className="px-5 py-4">From Branch</th>
              <th className="px-5 py-4">To Branch</th>
              <th className="px-5 py-4">Transfer Date</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4">Transferred By</th>
              <th className="px-5 py-4 text-right">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#EEE6DC]">
            {transfers.length === 0 ? (
              <tr>
                <td colSpan="7" className="px-5 py-12 text-center">
                  <ArrowRightLeft
                    size={30}
                    className="mx-auto mb-2 text-[#B9AA98]"
                  />
                  <p className="font-medium text-[#34332F]">
                    No transfer records found
                  </p>
                  <p className="mt-1 text-sm text-[#82796F]">
                    Transfers will appear here after a member is moved.
                  </p>
                </td>
              </tr>
            ) : (
              transfers.map((transfer) => {
                const member =
                  transfer.memberId && typeof transfer.memberId === "object"
                    ? transfer.memberId
                    : null;

                return (
                  <tr
                    key={transfer._id}
                    className="transition hover:bg-[#FAF6F0]"
                  >
                    <td className="px-5 py-4">
                      <p className="font-medium text-[#34332F]">
                        {member
                          ? `${member.firstName || ""} ${member.lastName || ""}`.trim()
                          : "Member unavailable"}
                      </p>
                      <p className="mt-1 text-xs text-[#82796F]">
                        {member?.memberId || "—"}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-medium text-[#34332F]">
                        {transfer.fromBranchId?.name || "—"}
                      </p>
                      <p className="text-xs text-[#82796F]">
                        {transfer.fromBranchId?.branchCode || ""}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-medium text-[#34332F]">
                        {transfer.toBranchId?.name || "—"}
                      </p>
                      <p className="text-xs text-[#82796F]">
                        {transfer.toBranchId?.branchCode || ""}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-[#5E574F]">
                      {formatDate(transfer.effectiveAt || transfer.createdAt)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          transfer.status === "completed"
                            ? "bg-[#E8EDE4] text-[#526B4D]"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {transfer.status || "completed"}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-[#5E574F]">
                      {transfer.transferredBy?.name || "—"}
                    </td>

                    <td className="px-5 py-4 text-right">
                      {member?._id && (
                        <button
                          onClick={() => onViewHistory(member)}
                          title="View transfer history"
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

export default TransferTable;
