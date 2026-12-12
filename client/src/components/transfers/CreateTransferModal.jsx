
import { useState } from "react";
import { X, ArrowRightLeft } from "lucide-react";

const CreateTransferModal = ({
  members,
  branches,
  onClose,
  onSubmit,
  submitting,
}) => {
  const [memberId, setMemberId] = useState("");
  const [toBranchId, setToBranchId] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  const selectedMember = members.find(
    (member) => member._id === memberId
  );

  const availableBranches = branches.filter(
    (branch) =>
      branch.status === "active" &&
      branch._id !== selectedMember?.branchId
  );

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!memberId || !toBranchId || !reason.trim()) {
      setError("Please complete all required fields.");
      return;
    }

    setError("");

    try {
      await onSubmit({
        memberId,
        toBranchId,
        reason: reason.trim(),
      });
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to transfer member."
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-[#FFFDF9] shadow-xl">
        <div className="flex items-center justify-between border-b border-[#E5DBCE] p-5">
          <div>
            <div className="flex items-center gap-2">
              <ArrowRightLeft size={21} className="text-[#B96F50]" />
              <h2 className="text-lg font-semibold text-[#34332F]">
                Transfer Member
              </h2>
            </div>
            <p className="mt-1 text-sm text-[#82796F]">
              Move a member to another active branch.
            </p>
          </div>

          <button
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg p-2 text-[#82796F] hover:bg-[#F5F0E8]"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-[#5E574F]">
              Select Member *
            </label>
            <select
              value={memberId}
              onChange={(e) => {
                setMemberId(e.target.value);
                setToBranchId("");
              }}
              required
              className="w-full rounded-lg border border-[#E5DBCE] bg-white px-3 py-3 text-sm outline-none focus:border-[#B96F50]"
            >
              <option value="">Choose a member</option>
              {members.map((member) => (
                <option key={member._id} value={member._id}>
                  {member.firstName} {member.lastName || ""} —{" "}
                  {member.memberId}
                </option>
              ))}
            </select>
            {members.length === 0 && (
              <p className="mt-2 text-xs text-[#96563D]">
                No members are available in the loaded member list.
              </p>
            )}
          </div>

          {selectedMember && (
            <div className="rounded-lg bg-[#F5F0E8] p-3">
              <p className="text-xs text-[#82796F]">Current branch</p>
              <p className="mt-1 font-medium text-[#34332F]">
                {branches.find(
                  (branch) => branch._id === selectedMember.branchId
                )?.name || selectedMember.branchId?.name || "Current branch"}
              </p>
            </div>
          )}

          <div>
            <label className="mb-2 block text-sm font-medium text-[#5E574F]">
              Destination Branch *
            </label>
            <select
              value={toBranchId}
              onChange={(e) => setToBranchId(e.target.value)}
              required
              disabled={!memberId}
              className="w-full rounded-lg border border-[#E5DBCE] bg-white px-3 py-3 text-sm outline-none focus:border-[#B96F50] disabled:opacity-50"
            >
              <option value="">Choose destination branch</option>
              {availableBranches.map((branch) => (
                <option key={branch._id} value={branch._id}>
                  {branch.name} ({branch.branchCode})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#5E574F]">
              Transfer Reason *
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              maxLength={500}
              required
              placeholder="Explain why the member is being transferred..."
              className="w-full resize-none rounded-lg border border-[#E5DBCE] bg-white px-3 py-3 text-sm outline-none focus:border-[#B96F50]"
            />
          </div>

          <div className="rounded-lg border border-[#E8D5C5] bg-[#FAF3EC] p-3 text-xs leading-5 text-[#76513F]">
            Transfers are completed immediately. Members with pending
            subscription payments or active/upcoming paid subscriptions
            cannot be transferred.
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-lg border border-[#E5DBCE] px-4 py-2.5 text-sm font-medium text-[#76513F] hover:bg-[#F5F0E8]"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting || !members.length || !branches.length}
              className="rounded-lg bg-[#B96F50] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#96563D] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? "Transferring..." : "Confirm Transfer"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateTransferModal;
