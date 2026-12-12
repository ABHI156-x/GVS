
import { useEffect, useState } from "react";
import { X, UserRound, Mail, ShieldCheck, CalendarDays } from "lucide-react";
import api from "../../services/api";

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

export default function StaffDetailsModal({
  staff,
  onClose,
  onStatusChanged,
}) {
  const [details, setDetails] = useState(staff);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const fetchDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const staffId = staff?._id || staff?.id;
        const response = await api.get(`/staff/${staffId}`);

        if (active) {
          setDetails(response.data.staff);
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message || "Unable to load staff details."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    if (staff?._id || staff?.id) fetchDetails();

    return () => {
      active = false;
    };
  }, [staff]);

  const InfoRow = ({ icon: Icon, label, value }) => (
    <div className="flex items-start gap-3 rounded-xl bg-[#F5F0E8] p-3">
      <Icon size={18} className="mt-0.5 text-[#B96F50]" />
      <div className="min-w-0">
        <p className="text-xs text-[#918477]">{label}</p>
        <p className="break-words text-sm font-medium text-[#34332F]">
          {value || "—"}
        </p>
      </div>
    </div>
  );

  const branch = details?.branchId;
  const branchName =
    typeof branch === "object"
      ? `${branch?.name || ""}${branch?.branchCode ? ` (${branch.branchCode})` : ""}`
      : "Assigned branch";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-[#FCFAF7] shadow-xl">
        <div className="flex items-center justify-between border-b border-[#E8DED0] px-6 py-5">
          <div>
            <h2 className="text-lg font-bold text-[#34332F]">
              Staff Details
            </h2>
            <p className="mt-1 text-sm text-[#918477]">
              Account information
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-[#76513F] hover:bg-[#F0E9E0]"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-4 p-6">
          {loading && (
            <p className="text-center text-sm text-[#76513F]">
              Loading staff details...
            </p>
          )}

          {error && (
            <p className="rounded-lg bg-[#F8E9E4] p-3 text-sm text-[#A6533C]">
              {error}
            </p>
          )}

          {!loading && details && (
            <>
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E8DED0] text-[#76513F]">
                  <UserRound size={23} />
                </div>

                <div>
                  <h3 className="font-bold text-[#34332F]">
                    {details.name}
                  </h3>
                  <p className="text-sm capitalize text-[#918477]">
                    {details.role?.replace("_", " ")}
                  </p>
                </div>

                <span
                  className={`ml-auto rounded-full px-3 py-1 text-xs font-semibold ${
                    details.isActive
                      ? "bg-[#EAF1E7] text-[#526B4B]"
                      : "bg-[#F8E9E4] text-[#A6533C]"
                  }`}
                >
                  {details.isActive ? "Active" : "Inactive"}
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <InfoRow
                  icon={Mail}
                  label="Email"
                  value={details.email}
                />
                <InfoRow
                  icon={ShieldCheck}
                  label="Role"
                  value={details.role?.replace("_", " ")}
                />
                <InfoRow
                  icon={UserRound}
                  label="Branch"
                  value={branchName}
                />
                <InfoRow
                  icon={CalendarDays}
                  label="Account created"
                  value={formatDate(details.createdAt)}
                />
                <InfoRow
                  icon={CalendarDays}
                  label="Last login"
                  value={formatDate(details.lastLoginAt)}
                />
              </div>
            </>
          )}

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={() => {
                onStatusChanged?.();
                onClose();
              }}
              className="rounded-xl bg-[#B96F50] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#A65E42]"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
