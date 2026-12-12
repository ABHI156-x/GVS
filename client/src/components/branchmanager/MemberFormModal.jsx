
import { useEffect, useState } from "react";
import { X } from "lucide-react";

const initialForm = {
  firstName: "",
  lastName: "",
  phone: "",
  email: "",
  gender: "",
  dateOfBirth: "",
  joiningDate: "",
  emergencyContact: "",
};

const MemberFormModal = ({
  member,
  onClose,
  onSubmit,
  submitting,
}) => {
  const isEditing = Boolean(member?._id);

  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!member) {
      setForm({
        ...initialForm,
        joiningDate: new Date().toISOString().split("T")[0],
      });
      return;
    }

    setForm({
      firstName: member.firstName || "",
      lastName: member.lastName || "",
      phone: member.phone || "",
      email: member.email || "",
      gender: member.gender || "",
      dateOfBirth: member.dateOfBirth
        ? new Date(member.dateOfBirth).toISOString().split("T")[0]
        : "",
      joiningDate: member.joiningDate
        ? new Date(member.joiningDate).toISOString().split("T")[0]
        : "",
      emergencyContact: member.emergencyContact || "",
    });
  }, [member]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.firstName.trim() || !form.phone.trim()) {
      setError("First name and phone number are required.");
      return;
    }

    try {
      const payload = {
        ...form,
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        emergencyContact: form.emergencyContact.trim(),
        gender: form.gender || null,
        dateOfBirth: form.dateOfBirth || null,
      };

      // Joining date is only sent during registration.
      if (isEditing) {
        delete payload.joiningDate;
      }

      await onSubmit(payload);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to save member."
      );
    }
  };

  const fields = [
    {
      name: "firstName",
      label: "First Name",
      required: true,
    },
    {
      name: "lastName",
      label: "Last Name",
    },
    {
      name: "phone",
      label: "Phone Number",
      required: true,
    },
    {
      name: "email",
      label: "Email Address",
      type: "email",
    },
    {
      name: "emergencyContact",
      label: "Emergency Contact",
    },
  ];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/40 p-4">
      <div className="my-auto w-full max-w-2xl rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] shadow-xl">
        <div className="flex items-center justify-between border-b border-[#E5DBCE] px-6 py-5">
          <div>
            <h2 className="text-xl font-bold text-[#34332F]">
              {isEditing ? "Edit Member" : "Register Member"}
            </h2>

            <p className="mt-1 text-sm text-[#82796F]">
              {isEditing
                ? "Update the member's information."
                : "Register a new member in your branch."}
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

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {fields.map((field) => (
              <div key={field.name}>
                <label className="mb-2 block text-sm font-medium text-[#76513F]">
                  {field.label}
                  {field.required && (
                    <span className="text-red-500"> *</span>
                  )}
                </label>

                <input
                  name={field.name}
                  type={field.type || "text"}
                  value={form[field.name]}
                  onChange={handleChange}
                  required={field.required}
                  className="w-full rounded-xl border border-[#E5DBCE] bg-white px-4 py-3 text-sm outline-none focus:border-[#B96F50]"
                />
              </div>
            ))}

            <div>
              <label className="mb-2 block text-sm font-medium text-[#76513F]">
                Gender
              </label>

              <select
                name="gender"
                value={form.gender}
                onChange={handleChange}
                className="w-full rounded-xl border border-[#E5DBCE] bg-white px-4 py-3 text-sm outline-none focus:border-[#B96F50]"
              >
                <option value="">Select gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[#76513F]">
                Date of Birth
              </label>

              <input
                type="date"
                name="dateOfBirth"
                value={form.dateOfBirth}
                onChange={handleChange}
                className="w-full rounded-xl border border-[#E5DBCE] bg-white px-4 py-3 text-sm outline-none focus:border-[#B96F50]"
              />
            </div>

            {!isEditing && (
              <div>
                <label className="mb-2 block text-sm font-medium text-[#76513F]">
                  Joining Date
                </label>

                <input
                  type="date"
                  name="joiningDate"
                  value={form.joiningDate}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-[#E5DBCE] bg-white px-4 py-3 text-sm outline-none focus:border-[#B96F50]"
                />
              </div>
            )}
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 border-t border-[#E5DBCE] pt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-xl border border-[#E5DBCE] px-5 py-3 text-sm font-semibold text-[#76513F] hover:bg-[#F5F0E8]"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-[#B96F50] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#96563D] disabled:opacity-50"
            >
              {submitting
                ? "Saving..."
                : isEditing
                  ? "Save Changes"
                  : "Register Member"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MemberFormModal;
