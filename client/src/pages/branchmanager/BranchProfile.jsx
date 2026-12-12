import { useEffect, useState } from "react";
import api from "../../services/api";
import {
  AlertBanner,
  EmptyState,
  PageHeader,
  Spinner,
  StatusBadge,
} from "../../components/CommonUI";
import { formatAddress } from "../../utils/format";

const emptyForm = {
  name: "",
  phone: "",
  email: "",
  street: "",
  city: "",
  state: "",
  pincode: "",
};

const BranchProfile = () => {
  const [branch, setBranch] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const applyBranch = (record) => {
    setBranch(record);
    setForm({
      name: record?.name || "",
      phone: record?.phone || "",
      email: record?.email || "",
      street: record?.address?.street || "",
      city: record?.address?.city || "",
      state: record?.address?.state || "",
      pincode: record?.address?.pincode || "",
    });
  };

  const fetchBranch = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await api.get("/branches");
      const record = (response.data.branches || [])[0] || null;
      if (!record) {
        setBranch(null);
        return;
      }
      applyBranch(record);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load your branch.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBranch();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!branch?._id) return;

    try {
      setSaving(true);
      setError("");
      setSuccess("");
      const response = await api.patch(`/branches/${branch._id}`, {
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        address: {
          street: form.street.trim(),
          city: form.city.trim(),
          state: form.state.trim(),
          pincode: form.pincode.trim(),
        },
      });
      applyBranch(response.data.branch || branch);
      setSuccess(response.data.message || "Branch details saved.");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update branch details.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner label="Loading branch profile..." />;

  if (!branch) {
    return (
      <EmptyState
        title="No branch assigned"
        description="Your account is not linked to a branch yet."
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={branch.name}
        description={`${branch.branchCode || "Branch"} · contact and address for your assigned branch.`}
        actions={<StatusBadge status={branch.status} />}
      />

      <AlertBanner type="error" message={error} onClose={() => setError("")} />
      <AlertBanner type="success" message={success} onClose={() => setSuccess("")} />

      <div className="rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-5 text-sm text-[#625A52]">
        Current address: {formatAddress(branch.address)}
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-4 rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-5 sm:grid-cols-2"
      >
        {[
          ["name", "Branch name"],
          ["phone", "Phone"],
          ["email", "Email"],
          ["street", "Street"],
          ["city", "City"],
          ["state", "State"],
          ["pincode", "Pincode"],
        ].map(([name, label]) => (
          <label key={name} className="text-sm font-medium text-[#34332F]">
            {label}
            <input
              name={name}
              value={form[name]}
              onChange={handleChange}
              className="mt-1 w-full rounded-xl border border-[#E5DBCE] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#B96F50]"
            />
          </label>
        ))}

        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-[#B96F50] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#96563D] disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save branch details"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default BranchProfile;
