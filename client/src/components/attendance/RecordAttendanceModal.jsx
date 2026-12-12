
import { useState } from "react";
import { X, ClipboardCheck } from "lucide-react";

const RecordAttendanceModal = ({
  members,
  onClose,
  onSubmit,
  submitting,
}) => {
  const [memberId, setMemberId] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!memberId) {
      setError("Please select a member.");
      return;
    }

    setError("");

    try {
      await onSubmit({ memberId, notes });
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to record attendance."
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-[#FFFDF9] shadow-xl">
        <div className="flex items-center justify-between border-b border-[#E5DBCE] p-5">
          <div>
            <div className="flex items-center gap-2">
              <ClipboardCheck className="text-[#B96F50]" size={21} />
              <h2 className="text-lg font-semibold text-[#34332F]">
                Record Attendance
              </h2>
            </div>
            <p className="mt-1 text-sm text-[#82796F]">
              Record a member's gym entry.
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
              onChange={(e) => setMemberId(e.target.value)}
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
                No members are currently available in the loaded member list.
              </p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#5E574F]">
              Notes
            </label>

            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              maxLength={500}
              placeholder="Optional attendance notes..."
              className="w-full resize-none rounded-lg border border-[#E5DBCE] bg-white px-3 py-3 text-sm outline-none focus:border-[#B96F50]"
            />
          </div>

          <div className="rounded-lg bg-[#F5F0E8] p-3 text-xs leading-5 text-[#76513F]">
            Attendance can only be recorded for active members with a valid,
            paid membership. Duplicate entries within 60 seconds are rejected.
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
              disabled={submitting || members.length === 0}
              className="rounded-lg bg-[#B96F50] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#96563D] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? "Recording..." : "Record Entry"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RecordAttendanceModal;
