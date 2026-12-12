
import { useEffect, useState } from "react";
import { X, ArrowRightLeft, CalendarDays } from "lucide-react";
import api from "../../services/api";

const TransferHistoryModal = ({ member, onClose }) => {
  const [transfers, setTransfers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(
          `/branch-transfers/member/${member._id}`
        );

        setTransfers(response.data.transfers || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Failed to load transfer history."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [member._id]);

  const formatDate = (value) => {
    if (!value) return "—";

    return new Date(value).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-[85vh] w-full max-w-2xl overflow-hidden rounded-2xl bg-[#FFFDF9] shadow-xl">
        <div className="flex items-center justify-between border-b border-[#E5DBCE] p-5">
          <div>
            <h2 className="text-lg font-semibold text-[#34332F]">
              Branch Transfer History
            </h2>
            <p className="mt-1 text-sm text-[#82796F]">
              {member.firstName} {member.lastName || ""} · {member.memberId}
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
              Loading transfer history...
            </p>
          ) : error ? (
            <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
              {error}
            </p>
          ) : transfers.length === 0 ? (
            <div className="py-10 text-center">
              <ArrowRightLeft
                size={32}
                className="mx-auto mb-3 text-[#B9AA98]"
              />
              <p className="font-medium text-[#34332F]">
                No transfer history
              </p>
              <p className="mt-1 text-sm text-[#82796F]">
                This member has not been transferred between branches.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {transfers.map((transfer) => (
                <div
                  key={transfer._id}
                  className="rounded-xl border border-[#E5DBCE] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-sm font-semibold text-[#34332F]">
                      <CalendarDays size={16} className="text-[#B96F50]" />
                      {formatDate(
                        transfer.effectiveAt || transfer.createdAt
                      )}
                    </span>

                    <span className="rounded-full bg-[#E8EDE4] px-3 py-1 text-xs font-medium text-[#526B4D]">
                      {transfer.status}
                    </span>
                  </div>

                  <div className="mt-4 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
                    <div className="flex-1 rounded-lg bg-[#F5F0E8] p-3">
                      <p className="text-xs text-[#82796F]">From</p>
                      <p className="mt-1 font-semibold text-[#34332F]">
                        {transfer.fromBranchId?.name || "—"}
                      </p>
                      <p className="text-xs text-[#82796F]">
                        {transfer.fromBranchId?.branchCode || ""}
                      </p>
                    </div>

                    <ArrowRightLeft
                      size={20}
                      className="text-[#B96F50]"
                    />

                    <div className="flex-1 rounded-lg bg-[#F5F0E8] p-3">
                      <p className="text-xs text-[#82796F]">To</p>
                      <p className="mt-1 font-semibold text-[#34332F]">
                        {transfer.toBranchId?.name || "—"}
                      </p>
                      <p className="text-xs text-[#82796F]">
                        {transfer.toBranchId?.branchCode || ""}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 border-t border-[#EEE6DC] pt-3">
                    <p className="text-xs text-[#82796F]">Reason</p>
                    <p className="mt-1 text-sm text-[#5E574F]">
                      {transfer.reason || "—"}
                    </p>
                    <p className="mt-2 text-xs text-[#82796F]">
                      Transferred by: {transfer.transferredBy?.name || "—"}
                    </p>
                  </div>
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

export default TransferHistoryModal;
