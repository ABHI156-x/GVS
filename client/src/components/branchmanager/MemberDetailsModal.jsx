
import { useEffect, useState } from "react";
import { X, UserRound, Phone, Mail, CalendarDays } from "lucide-react";
import api from "../../services/api";

const MemberDetailsModal = ({
  member,
  onClose,
  onStatusChanged,
}) => {
  const [details, setDetails] = useState(member);
  const [status, setStatus] = useState(member.status || "active");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const fetchDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/members/${member._id}`);

        if (!cancelled) {
          const data = response.data.member || response.data;
          setDetails(data);
          setStatus(data.status || "active");
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              "Unable to load member details."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchDetails();

    return () => {
      cancelled = true;
    };
  }, [member._id]);

  const handleStatusChange = async () => {
    if (status === details.status) return;

    try {
      setSaving(true);
      setError("");

      await api.patch(`/members/${member._id}/status`, {
        status,
      });

      const updated = {
        ...details,
        status,
      };

      setDetails(updated);
      onStatusChanged(updated);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update member status."
      );
    } finally {
      setSaving(false);
    }
  };

  const Info = ({ icon: Icon, label, value }) => (
    <div className="flex items-start gap-3 rounded-xl bg-[#FDF9F3] p-4">
      <Icon size={18} className="mt-0.5 text-[#B96F50]" />

      <div>
        <p className="text-xs text-[#82796F]">{label}</p>
        <p className="mt-1 break-words text-sm font-medium text-[#34332F]">
          {value || "—"}
        </p>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/40 p-4">
      <div className="my-auto w-full max-w-xl rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] shadow-xl">
        <div className="flex items-center justify-between border-b border-[#E5DBCE] px-6 py-5">
          <div>
            <h2 className="text-xl font-bold text-[#34332F]">
              Member Details
            </h2>

            <p className="mt-1 text-sm text-[#82796F]">
              View member profile and manage status.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-[#76513F] hover:bg-[#F5F0E8]"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-5 p-6">
          {loading ? (
            <p className="py-8 text-center text-sm text-[#82796F]">
              Loading member details...
            </p>
          ) : (
            <>
              <div className="flex items-center gap-4">
                <div className="rounded-2xl bg-[#F5E9DF] p-4 text-[#B96F50]">
                  <UserRound size={28} />
                </div>

                <div>
                  <h3 className="text-lg font-bold text-[#34332F]">
                    {details.firstName} {details.lastName || ""}
                  </h3>

                  <p className="text-sm text-[#82796F]">
                    {details.memberId || "Member"}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Info
                  icon={Phone}
                  label="Phone"
                  value={details.phone}
                />

                <Info
                  icon={Mail}
                  label="Email"
                  value={details.email}
                />

                <Info
                  icon={CalendarDays}
                  label="Date of Birth"
                  value={
                    details.dateOfBirth
                      ? new Date(details.dateOfBirth).toLocaleDateString("en-IN")
                      : "—"
                  }
                />

                <Info
                  icon={CalendarDays}
                  label="Joining Date"
                  value={
                    details.joiningDate
                      ? new Date(details.joiningDate).toLocaleDateString("en-IN")
                      : "—"
                  }
                />

                <Info
                  icon={UserRound}
                  label="Gender"
                  value={details.gender}
                />

                <Info
                  icon={Phone}
                  label="Emergency Contact"
                  value={details.emergencyContact}
                />
              </div>

              <div className="rounded-xl border border-[#E5DBCE] p-4">
                <label className="mb-2 block text-sm font-semibold text-[#76513F]">
                  Member Status
                </label>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="flex-1 rounded-xl border border-[#E5DBCE] bg-white px-4 py-3 text-sm outline-none focus:border-[#B96F50]"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="suspended">Suspended</option>
                  </select>

                  <button
                    type="button"
                    onClick={handleStatusChange}
                    disabled={saving || status === details.status}
                    className="rounded-xl bg-[#B96F50] px-5 py-3 text-sm font-semibold text-white hover:bg-[#96563D] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {saving ? "Updating..." : "Update Status"}
                  </button>
                </div>
              </div>
            </>
          )}

          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="flex justify-end border-t border-[#E5DBCE] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#E5DBCE] px-5 py-3 text-sm font-semibold text-[#76513F] hover:bg-[#F5F0E8]"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MemberDetailsModal;
