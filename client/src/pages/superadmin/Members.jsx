
import { useEffect, useState } from "react";
import {
  Plus, Search, RefreshCw, Eye, Pencil, Power, X,
  Users, Phone, Mail, KeyRound, UserRound
} from "lucide-react";

import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

const emptyForm = {
  branchId: "",
  firstName: "",
  lastName: "",
  phone: "",
  email: "",
  gender: "",
  dateOfBirth: "",
  joiningDate: new Date().toISOString().split("T")[0],
  emergencyName: "",
  emergencyPhone: "",
  emergencyRelation: "",
};

const Members = () => {
  const { user } = useAuth();
  const isSuperAdmin = user?.role === "super_admin";
  const canEditMembers = ["super_admin", "branch_manager", "receptionist"].includes(user?.role);
  const canChangeStatus = ["super_admin", "branch_manager"].includes(user?.role);

  const [members, setMembers] = useState([]);
  const [accountMember, setAccountMember] = useState(null);
  const [accountPassword, setAccountPassword] = useState("");
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [branchFilter, setBranchFilter] = useState("");

  const [modal, setModal] = useState(null);
  const [selectedMember, setSelectedMember] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // LOAD BRANCHES
  const fetchBranches = async () => {
    try {
      const response = await api.get("/branches");
      setBranches(response.data.branches || []);
    } catch (err) {
      console.error("Branch loading error:", err);
    }
  };

  // LOAD MEMBERS
  const fetchMembers = async () => {
    try {
      setLoading(true);
      setError("");

      const params = {
        limit: 100,
        search: search.trim() || undefined,
        status: statusFilter || undefined,
        branchId: branchFilter || undefined,
      };

      const response = await api.get("/members", { params });
      setMembers(response.data.members || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load members."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isSuperAdmin) fetchBranches();
  }, [isSuperAdmin]);

  useEffect(() => {
    fetchMembers();
  }, [search, statusFilter, branchFilter]);

  // INPUT HANDLER
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // OPEN CREATE MODAL
  const openCreate = () => {
    setForm({
      ...emptyForm,
      branchId: branches[0]?._id || "",
    });

    setSelectedMember(null);
    setError("");
    setModal("create");
  };

  // OPEN EDIT MODAL
  const openEdit = (member) => {
    setSelectedMember(member);

    setForm({
      branchId: member.branchId?._id || "",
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
      emergencyName: member.emergencyContact?.name || "",
      emergencyPhone: member.emergencyContact?.phone || "",
      emergencyRelation: member.emergencyContact?.relation || "",
    });

    setError("");
    setModal("edit");
  };

  // CREATE / UPDATE MEMBER
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.firstName.trim() || !form.phone.trim()) {
      setError("First name and phone are required.");
      return;
    }

    if (form.phone.trim().length < 10) {
      setError("Please enter a valid phone number.");
      return;
    }

    if (modal === "create" && isSuperAdmin && !form.branchId) {
      setError("Please select a branch.");
      return;
    }

    const payload = {
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      gender: form.gender || undefined,
      dateOfBirth: form.dateOfBirth || undefined,
      emergencyContact: {
        name: form.emergencyName.trim(),
        phone: form.emergencyPhone.trim(),
        relation: form.emergencyRelation.trim(),
      },
    };

    try {
      setSaving(true);

      if (modal === "create") {
        await api.post("/members", {
          ...payload,
          branchId: isSuperAdmin ? form.branchId : undefined,
          joiningDate: form.joiningDate || undefined,
        });

        setSuccess("Member registered successfully.");
      } else {
        await api.patch(
          `/members/${selectedMember._id}`,
          payload
        );

        setSuccess("Member updated successfully.");
      }

      setModal(null);
      await fetchMembers();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save member. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // CHANGE MEMBER STATUS
  const handleStatusChange = async (member) => {
    const nextStatus = window.prompt(
      `Current status: ${member.status}\nEnter new status: active, inactive, or suspended`,
      member.status === "active" ? "inactive" : "active"
    );

    if (nextStatus === null) return;

    const status = nextStatus.trim().toLowerCase();

    if (!["active", "inactive", "suspended"].includes(status)) {
      window.alert("Please enter active, inactive, or suspended.");
      return;
    }

    try {
      setError("");
      setSuccess("");

      await api.patch(`/members/${member._id}/status`, {
        status,
      });

      setSuccess(`Member status changed to ${status}.`);
      await fetchMembers();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update member status."
      );
    }
  };

  // VIEW MEMBER PROFILE
  const openView = async (member) => {
    setError("");

    try {
      const response = await api.get(`/members/${member._id}`);
      setSelectedMember(response.data.member);
      setModal("view");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load member profile."
      );
    }
  };

  const closeModal = () => {
    setModal(null);
    setSelectedMember(null);
    setError("");
  };

  const activeCount = members.filter(
    (member) => member.status === "active"
  ).length;

  const inactiveCount = members.filter(
    (member) => member.status === "inactive"
  ).length;

  const suspendedCount = members.filter(
    (member) => member.status === "suspended"
  ).length;

  const statusStyle = (status) => {
    if (status === "active") return "bg-green-100 text-green-700";
    if (status === "suspended") return "bg-red-100 text-red-700";
    return "bg-gray-100 text-gray-600";
  };

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#34332F]">
            Member Management
          </h1>
          <p className="mt-1 text-sm text-[#82796F]">
            Register, manage and monitor GVS Fitness members.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={fetchMembers}
            className="flex items-center gap-2 rounded-lg border border-[#E5DBCE] bg-white px-4 py-2.5 text-sm font-medium text-[#76513F]"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          {canEditMembers && (
            <button
              onClick={openCreate}
              className="flex items-center gap-2 rounded-lg bg-[#B96F50] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#96563D]"
            >
              <Plus size={17} />
              Add Member
            </button>
          )}
        </div>
      </div>

      {/* ALERTS */}
      {error && !modal && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          {success}
        </div>
      )}

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Loaded Members", value: members.length, icon: Users },
          { label: "Active", value: activeCount, icon: UserRound },
          { label: "Inactive", value: inactiveCount, icon: UserRound },
          { label: "Suspended", value: suspendedCount, icon: UserRound },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-xl border border-[#E5DBCE] bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-[#82796F]">
                  {item.label}
                </p>
                <Icon size={21} className="text-[#B96F50]" />
              </div>

              <h2 className="mt-3 text-2xl font-bold text-[#34332F]">
                {item.value}
              </h2>
            </div>
          );
        })}
      </div>

      {/* FILTERS */}
      <div className="grid gap-3 rounded-xl border border-[#E5DBCE] bg-white p-4 md:grid-cols-3">
        <div className="flex items-center gap-2 rounded-lg border border-[#E5DBCE] px-3">
          <Search size={18} className="text-[#82796F]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, ID or phone..."
            className="w-full py-2.5 text-sm outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-[#E5DBCE] bg-white px-3 py-2.5 text-sm outline-none"
        >
          <option value="">Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="suspended">Suspended</option>
        </select>

        {isSuperAdmin && (
          <select
            value={branchFilter}
            onChange={(e) => setBranchFilter(e.target.value)}
            className="rounded-lg border border-[#E5DBCE] bg-white px-3 py-2.5 text-sm outline-none"
          >
            <option value="">All Branches</option>
            {branches.map((branch) => (
              <option key={branch._id} value={branch._id}>
                {branch.branchCode} - {branch.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* MEMBERS TABLE */}
      <div className="overflow-hidden rounded-xl border border-[#E5DBCE] bg-white">
        <div className="border-b border-[#E5DBCE] px-5 py-4">
          <h2 className="font-semibold text-[#34332F]">
            All Members
          </h2>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-[#82796F]">
            Loading members...
          </div>
        ) : members.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#82796F]">
            No members found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-[#F5F0E8] text-[#76513F]">
                <tr>
                  <th className="px-5 py-4">Member</th>
                  <th className="px-5 py-4">Contact</th>
                  <th className="px-5 py-4">Branch</th>
                  <th className="px-5 py-4">Joining Date</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#E5DBCE]">
                {members.map((member) => (
                  <tr key={member._id} className="hover:bg-[#FCFAF6]">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-[#34332F]">
                        {member.firstName} {member.lastName}
                      </p>
                      <p className="mt-1 text-xs text-[#82796F]">
                        {member.memberId}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-[#625A52]">
                      <p className="flex items-center gap-2">
                        <Phone size={14} />
                        {member.phone}
                      </p>
                      <p className="mt-1 flex items-center gap-2 text-xs">
                        <Mail size={14} />
                        {member.email || "-"}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-[#625A52]">
                      <p>{member.branchId?.name || "-"}</p>
                      <p className="mt-1 text-xs text-[#82796F]">
                        {member.branchId?.branchCode || ""}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-[#625A52]">
                      {member.joiningDate
                        ? new Date(member.joiningDate).toLocaleDateString()
                        : "-"}
                    </td>

                    <td className="px-5 py-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(member.status)}`}>
                        {member.status || "active"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          title="View profile"
                          onClick={() => openView(member)}
                          className="rounded-lg p-2 text-[#76513F] hover:bg-[#F5F0E8]"
                        >
                          <Eye size={17} />
                        </button>

                        {canEditMembers && (
                          <button
                            title="Edit member"
                            onClick={() => openEdit(member)}
                            className="rounded-lg p-2 text-blue-700 hover:bg-blue-50"
                          >
                            <Pencil size={17} />
                          </button>
                        )}

                        {canEditMembers && !member.userId && (
                          <button
                            title="Create portal login"
                            onClick={() => {
                              setAccountMember(member);
                              setAccountPassword("");
                              setError("");
                              setSuccess("");
                              setModal("account");
                            }}
                            className="rounded-lg p-2 text-[#B96F50] hover:bg-[#F5F0E8]"
                          >
                            <KeyRound size={17} />
                          </button>
                        )}

                        {canChangeStatus && (
                          <button
                            title="Change member status"
                            onClick={() => handleStatusChange(member)}
                            className="rounded-lg p-2 text-[#71836B] hover:bg-green-50"
                          >
                            <Power size={17} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CREATE / EDIT MODAL */}
      {(modal === "create" || modal === "edit") && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4">
          <div className="my-auto w-full max-w-3xl rounded-2xl bg-[#FFFDFA] shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E5DBCE] p-5">
              <div>
                <h2 className="text-xl font-bold text-[#34332F]">
                  {modal === "create" ? "Register New Member" : "Edit Member"}
                </h2>
                <p className="mt-1 text-sm text-[#82796F]">
                  Enter the member's personal and contact information.
                </p>
              </div>

              <button onClick={closeModal} className="rounded-lg p-2 text-[#82796F] hover:bg-[#F5F0E8]">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-5">
              {error && (
                <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              {modal === "create" && isSuperAdmin && (
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[#625A52]">
                    Branch *
                  </label>
                  <select
                    name="branchId"
                    value={form.branchId}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-[#E5DBCE] bg-white px-3 py-2.5 outline-none focus:border-[#B96F50]"
                  >
                    <option value="">Select Branch</option>
                    {branches.filter((b) => b.status === "active").map((branch) => (
                      <option key={branch._id} value={branch._id}>
                        {branch.branchCode} - {branch.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <h3 className="mb-3 font-semibold text-[#76513F]">
                  Personal Information
                </h3>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-[#625A52]">
                      First Name *
                    </label>
                    <input
                      name="firstName"
                      value={form.firstName}
                      onChange={handleChange}
                      required
                      className="w-full rounded-lg border border-[#E5DBCE] px-3 py-2.5 outline-none focus:border-[#B96F50]"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-[#625A52]">
                      Last Name
                    </label>
                    <input
                      name="lastName"
                      value={form.lastName}
                      onChange={handleChange}
                      className="w-full rounded-lg border border-[#E5DBCE] px-3 py-2.5 outline-none focus:border-[#B96F50]"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-[#625A52]">
                      Phone *
                    </label>
                    <input
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      required
                      className="w-full rounded-lg border border-[#E5DBCE] px-3 py-2.5 outline-none focus:border-[#B96F50]"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-[#625A52]">
                      Email
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      className="w-full rounded-lg border border-[#E5DBCE] px-3 py-2.5 outline-none focus:border-[#B96F50]"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-[#625A52]">
                      Gender
                    </label>
                    <select
                      name="gender"
                      value={form.gender}
                      onChange={handleChange}
                      className="w-full rounded-lg border border-[#E5DBCE] bg-white px-3 py-2.5 outline-none focus:border-[#B96F50]"
                    >
                      <option value="">Not specified</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-[#625A52]">
                      Date of Birth
                    </label>
                    <input
                      type="date"
                      name="dateOfBirth"
                      value={form.dateOfBirth}
                      onChange={handleChange}
                      className="w-full rounded-lg border border-[#E5DBCE] px-3 py-2.5 outline-none focus:border-[#B96F50]"
                    />
                  </div>

                  {modal === "create" && (
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-[#625A52]">
                        Joining Date
                      </label>
                      <input
                        type="date"
                        name="joiningDate"
                        value={form.joiningDate}
                        onChange={handleChange}
                        className="w-full rounded-lg border border-[#E5DBCE] px-3 py-2.5 outline-none focus:border-[#B96F50]"
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="border-t border-[#E5DBCE] pt-4">
                <h3 className="mb-3 font-semibold text-[#76513F]">
                  Emergency Contact
                </h3>

                <div className="grid gap-4 sm:grid-cols-3">
                  <input
                    name="emergencyName"
                    value={form.emergencyName}
                    onChange={handleChange}
                    placeholder="Contact Name"
                    className="rounded-lg border border-[#E5DBCE] px-3 py-2.5 outline-none focus:border-[#B96F50]"
                  />

                  <input
                    name="emergencyPhone"
                    value={form.emergencyPhone}
                    onChange={handleChange}
                    placeholder="Contact Phone"
                    className="rounded-lg border border-[#E5DBCE] px-3 py-2.5 outline-none focus:border-[#B96F50]"
                  />

                  <input
                    name="emergencyRelation"
                    value={form.emergencyRelation}
                    onChange={handleChange}
                    placeholder="Relationship"
                    className="rounded-lg border border-[#E5DBCE] px-3 py-2.5 outline-none focus:border-[#B96F50]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-[#E5DBCE] pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-lg border border-[#E5DBCE] px-5 py-2.5 text-sm font-medium text-[#76513F]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#B96F50] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#96563D] disabled:opacity-60"
                >
                  {saving ? "Saving..." : modal === "create" ? "Register Member" : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE PORTAL ACCOUNT MODAL */}
      {modal === "account" && accountMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4">
          <div className="my-auto w-full max-w-md rounded-2xl bg-[#FFFDFA] shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E5DBCE] p-5">
              <div>
                <h2 className="text-lg font-bold text-[#34332F]">Create Portal Login</h2>
                <p className="text-xs text-[#82796F]">
                  {accountMember.firstName} {accountMember.lastName} ({accountMember.email || "No email on profile"})
                </p>
              </div>
              <button onClick={closeModal} className="rounded-lg p-2 text-[#82796F] hover:bg-[#F5F0E8]">
                <X size={20} />
              </button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setError("");
                setSuccess("");
                if (!accountPassword || accountPassword.length < 8) {
                  setError("Password must be at least 8 characters.");
                  return;
                }
                try {
                  setSaving(true);
                  await api.post(`/member-portal/accounts/${accountMember._id}`, {
                    password: accountPassword,
                  });
                  setSuccess("Member portal login account created.");
                  setModal(null);
                  setAccountMember(null);
                  await fetchMembers();
                } catch (err) {
                  setError(err.response?.data?.message || "Unable to create member login.");
                } finally {
                  setSaving(false);
                }
              }}
              className="space-y-4 p-5"
            >
              {error && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-[#625A52]">Initial Password *</label>
                <input
                  type="password"
                  minLength={8}
                  required
                  value={accountPassword}
                  onChange={(e) => setAccountPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full rounded-lg border border-[#E5DBCE] px-3 py-2.5 outline-none focus:border-[#B96F50]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={closeModal} className="rounded-lg border border-[#E5DBCE] px-4 py-2 text-sm text-[#76513F]">Cancel</button>
                <button type="submit" disabled={saving} className="rounded-lg bg-[#B96F50] px-4 py-2 text-sm font-semibold text-white hover:bg-[#96563D] disabled:opacity-60">
                  {saving ? "Creating..." : "Create Account"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW MEMBER PROFILE */}
      {modal === "view" && selectedMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4">
          <div className="my-auto w-full max-w-xl rounded-2xl bg-[#FFFDFA] shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E5DBCE] p-5">
              <div>
                <h2 className="text-xl font-bold text-[#34332F]">
                  Member Profile
                </h2>
                <p className="text-sm text-[#82796F]">
                  {selectedMember.memberId}
                </p>
              </div>

              <button onClick={closeModal} className="rounded-lg p-2 text-[#82796F] hover:bg-[#F5F0E8]">
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#E8DED0] text-[#76513F]">
                  <UserRound size={27} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#34332F]">
                    {selectedMember.firstName} {selectedMember.lastName}
                  </h3>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(selectedMember.status)}`}>
                    {selectedMember.status}
                  </span>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-[#82796F]">Phone</p>
                  <p className="text-sm font-medium text-[#34332F]">
                    {selectedMember.phone || "-"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-[#82796F]">Email</p>
                  <p className="text-sm font-medium text-[#34332F]">
                    {selectedMember.email || "-"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-[#82796F]">Gender</p>
                  <p className="text-sm font-medium capitalize text-[#34332F]">
                    {selectedMember.gender || "-"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-[#82796F]">Date of Birth</p>
                  <p className="text-sm font-medium text-[#34332F]">
                    {selectedMember.dateOfBirth
                      ? new Date(selectedMember.dateOfBirth).toLocaleDateString()
                      : "-"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-[#82796F]">Branch</p>
                  <p className="text-sm font-medium text-[#34332F]">
                    {selectedMember.branchId?.name || "-"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-[#82796F]">Joining Date</p>
                  <p className="text-sm font-medium text-[#34332F]">
                    {selectedMember.joiningDate
                      ? new Date(selectedMember.joiningDate).toLocaleDateString()
                      : "-"}
                  </p>
                </div>
              </div>

              <div className="border-t border-[#E5DBCE] pt-4">
                <h3 className="mb-3 font-semibold text-[#76513F]">
                  Emergency Contact
                </h3>

                <p className="text-sm text-[#34332F]">
                  {selectedMember.emergencyContact?.name || "-"}
                </p>
                <p className="mt-1 text-sm text-[#625A52]">
                  {selectedMember.emergencyContact?.phone || "-"}
                </p>
                <p className="mt-1 text-sm capitalize text-[#625A52]">
                  {selectedMember.emergencyContact?.relation || "-"}
                </p>
              </div>
            </div>

            <div className="flex justify-end border-t border-[#E5DBCE] p-5">
              <button
                onClick={closeModal}
                className="rounded-lg bg-[#B96F50] px-5 py-2.5 text-sm font-semibold text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Members;
