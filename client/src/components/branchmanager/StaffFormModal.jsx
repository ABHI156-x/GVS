
import { useState } from "react";
import { X, UserPlus } from "lucide-react";

const initialForm = {
  name: "",
  email: "",
  password: "",
  role: "receptionist",
};

const inputClass =
  "mt-1 w-full rounded-xl border border-[#E8DED0] bg-white px-4 py-3 text-sm text-[#34332F] outline-none focus:border-[#B96F50]";

export default function StaffFormModal({
  onClose,
  onSubmit,
  submitting = false,
}) {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (form.name.trim().length < 2) {
      setError("Please enter a valid staff name.");
      return;
    }

    if (form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    try {
      await onSubmit({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        role: form.role,
      });
    } catch (err) {
      setError(err.message || "Unable to create staff account.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-[#FCFAF7] shadow-xl">
        <div className="flex items-center justify-between border-b border-[#E8DED0] px-6 py-5">
          <div>
            <div className="flex items-center gap-2">
              <UserPlus size={20} className="text-[#B96F50]" />
              <h2 className="text-lg font-bold text-[#34332F]">
                Add Staff Member
              </h2>
            </div>
            <p className="mt-1 text-sm text-[#918477]">
              Create a receptionist or trainer account.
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

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div>
            <label className="text-sm font-medium text-[#34332F]">
              Full name
            </label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              className={inputClass}
              placeholder="Enter staff name"
              required
              minLength={2}
            />
          </div>

          <div>
            <label className="text-sm font-medium text-[#34332F]">
              Email address
            </label>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              className={inputClass}
              placeholder="staff@example.com"
              required
            />
          </div>

          <div>
            <label className="text-sm font-medium text-[#34332F]">
              Temporary password
            </label>
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              className={inputClass}
              placeholder="Minimum 8 characters"
              minLength={8}
              required
            />
            <p className="mt-1 text-xs text-[#918477]">
              The password must be at least 8 characters long.
            </p>
          </div>

          <div>
            <label className="text-sm font-medium text-[#34332F]">
              Staff role
            </label>
            <select
              name="role"
              value={form.role}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="receptionist">Receptionist</option>
              <option value="trainer">Trainer</option>
            </select>
          </div>

          <div className="rounded-xl bg-[#F5F0E8] p-3 text-xs text-[#76513F]">
            This account will automatically be assigned to your branch.
          </div>

          {error && (
            <p className="rounded-lg bg-[#F8E9E4] px-3 py-2 text-sm text-[#A6533C]">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-xl border border-[#E8DED0] px-4 py-2.5 text-sm font-medium text-[#76513F] hover:bg-[#F5F0E8] disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-[#B96F50] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#A65E42] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Creating..." : "Create Staff"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
