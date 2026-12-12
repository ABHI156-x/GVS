
import { useEffect, useMemo, useState } from "react";
import {
  UserPlus,
  Users,
  Search,
  RefreshCw,
  Eye,
  UserCheck,
  UserX,
  X,
  Building2,
  Mail,
  Shield,
  LoaderCircle,
} from "lucide-react";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

const initialForm = {
  name: "",
  email: "",
  password: "",
  role: "receptionist",
  branchId: "",
};

const roleLabels = {
  branch_manager: "Branch Manager",
  receptionist: "Receptionist",
  trainer: "Trainer",
};

const getStaffId = (staff) => staff?._id || staff?.id;

const getBranchId = (staff) =>
  typeof staff?.branchId === "object"
    ? staff.branchId?._id
    : staff?.branchId;

const Staff = () => {
  const { user } = useAuth();
  const isSuperAdmin = user?.role === "super_admin";
  const [staffList, setStaffList] = useState([]);
  const [branches, setBranches] = useState([]);

  const [loading, setLoading] = useState(true);
  const [branchesLoading, setBranchesLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [branchFilter, setBranchFilter] = useState("");

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);

  const [selectedStaff, setSelectedStaff] = useState(null);
  const [form, setForm] = useState(initialForm);

  const fetchBranches = async () => {
    try {
      setBranchesLoading(true);

      const response = await api.get("/branches");

      const activeBranches = (response.data.branches || []).filter(
        (branch) => branch.status === "active"
      );

      setBranches(activeBranches);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load branches."
      );
    } finally {
      setBranchesLoading(false);
    }
  };

  const fetchStaff = async () => {
    try {
      setLoading(true);
      setError("");

      const params = {
        role: roleFilter || undefined,
        status: statusFilter || undefined,
        branchId: branchFilter || undefined,
      };

      const response = await api.get("/staff", { params });

      setStaffList(response.data.staff || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load staff members."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isSuperAdmin) {
      fetchBranches();
    } else {
      setBranchesLoading(false);
    }
  }, [isSuperAdmin]);

  useEffect(() => {
    fetchStaff();
  }, [roleFilter, statusFilter, branchFilter]);

  const filteredStaff = useMemo(() => {
    const searchValue = search.toLowerCase().trim();

    if (!searchValue) return staffList;

    return staffList.filter((staff) => {
      const name = staff.name || "";
      const email = staff.email || "";
      const role = roleLabels[staff.role] || staff.role || "";

      const branchName =
        typeof staff.branchId === "object"
          ? staff.branchId?.name || ""
          : "";

      return (
        name.toLowerCase().includes(searchValue) ||
        email.toLowerCase().includes(searchValue) ||
        role.toLowerCase().includes(searchValue) ||
        branchName.toLowerCase().includes(searchValue)
      );
    });
  }, [staffList, search]);

  const activeCount = staffList.filter(
    (staff) => staff.isActive
  ).length;

  const inactiveCount = staffList.length - activeCount;

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleCreateStaff = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (
      !form.name.trim() ||
      !form.email.trim() ||
      !form.password ||
      (isSuperAdmin && !form.branchId)
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    if (form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    try {
      setSubmitting(true);

      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
        branchId: isSuperAdmin ? form.branchId : undefined,
      };

      await api.post("/staff", payload);

      setShowCreateModal(false);
      setForm(initialForm);
      setSuccess("Staff account created successfully.");

      await fetchStaff();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to create staff account."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleViewStaff = async (staff) => {
    try {
      setError("");

      const staffId = getStaffId(staff);

      const response = await api.get(`/staff/${staffId}`);

      setSelectedStaff(response.data.staff);
      setShowViewModal(true);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load staff details."
      );
    }
  };

  const handleToggleStatus = async (staff) => {
    const staffId = getStaffId(staff);
    const nextStatus = !staff.isActive;

    const action = nextStatus ? "activate" : "deactivate";

    if (
      !window.confirm(
        `Are you sure you want to ${action} ${staff.name}'s account?`
      )
    ) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      await api.patch(`/staff/${staffId}/status`, {
        isActive: nextStatus,
      });

      setSuccess(
        `${staff.name}'s account has been ${nextStatus ? "activated" : "deactivated"}.`
      );

      await fetchStaff();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update staff status."
      );
    }
  };

  const getBranchName = (staff) => {
    if (typeof staff.branchId === "object") {
      return staff.branchId?.name || "—";
    }

    return (
      branches.find(
        (branch) => branch._id === staff.branchId
      )?.name || "—"
    );
  };

  const closeCreateModal = () => {
    setShowCreateModal(false);
    setForm(initialForm);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#34332F]">
            Staff Management
          </h1>
          <p className="mt-1 text-sm text-[#82796F]">
            Create and manage your gym branch staff accounts.
          </p>
        </div>

        <button
          onClick={() => {
            setError("");
            setSuccess("");
            setShowCreateModal(true);
          }}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#B96F50] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#96563D]"
        >
          <UserPlus size={18} />
          Add Staff
        </button>
      </div>

      {/* Notifications */}
      {error && (
        <div className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>
          <button onClick={() => setError("")}>
            <X size={17} />
          </button>
        </div>
      )}

      {success && (
        <div className="flex items-center justify-between rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          <span>{success}</span>
          <button onClick={() => setSuccess("")}>
            <X size={17} />
          </button>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#82796F]">Total Staff</p>
            <Users className="text-[#B96F50]" size={21} />
          </div>
          <p className="mt-3 text-3xl font-bold text-[#34332F]">
            {staffList.length}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#82796F]">Active Staff</p>
            <UserCheck className="text-[#71836B]" size={21} />
          </div>
          <p className="mt-3 text-3xl font-bold text-[#71836B]">
            {activeCount}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#82796F]">Inactive Staff</p>
            <UserX className="text-[#B96F50]" size={21} />
          </div>
          <p className="mt-3 text-3xl font-bold text-[#B96F50]">
            {inactiveCount}
          </p>
        </div>
      </div>

      {/* Staff Table */}
      <div className="overflow-hidden rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9]">
        <div className="flex flex-col gap-4 border-b border-[#E5DBCE] p-5">
          <div>
            <h2 className="font-semibold text-[#34332F]">
              Staff Directory
            </h2>
            <p className="mt-1 text-sm text-[#82796F]">
              View staff accounts and manage their access.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#82796F]"
              />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search staff..."
                className="w-full rounded-xl border border-[#E5DBCE] bg-[#F5F0E8] py-3 pl-10 pr-3 text-sm outline-none focus:border-[#B96F50]"
              />
            </div>

            <select
              value={roleFilter}
              onChange={(event) => setRoleFilter(event.target.value)}
              className="rounded-xl border border-[#E5DBCE] bg-[#F5F0E8] px-3 py-3 text-sm outline-none focus:border-[#B96F50]"
            >
              <option value="">All Roles</option>
              <option value="branch_manager">Branch Manager</option>
              <option value="receptionist">Receptionist</option>
              <option value="trainer">Trainer</option>
            </select>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="rounded-xl border border-[#E5DBCE] bg-[#F5F0E8] px-3 py-3 text-sm outline-none focus:border-[#B96F50]"
            >
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>

            {isSuperAdmin && (
              <select
                value={branchFilter}
                onChange={(event) => setBranchFilter(event.target.value)}
                className="rounded-xl border border-[#E5DBCE] bg-[#F5F0E8] px-3 py-3 text-sm outline-none focus:border-[#B96F50]"
              >
                <option value="">All Branches</option>
                {branches.map((branch) => (
                  <option key={branch._id} value={branch._id}>
                    {branch.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="flex justify-end">
            <button
              onClick={() => {
                setSearch("");
                setRoleFilter("");
                setStatusFilter("");
                setBranchFilter("");
              }}
              className="text-sm font-medium text-[#96563D] hover:underline"
            >
              Clear Filters
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 p-12 text-[#82796F]">
            <LoaderCircle className="animate-spin" size={20} />
            Loading staff...
          </div>
        ) : filteredStaff.length === 0 ? (
          <div className="p-12 text-center">
            <Users className="mx-auto mb-3 text-[#B9AA98]" size={35} />
            <p className="font-medium text-[#34332F]">
              No staff members found
            </p>
            <p className="mt-1 text-sm text-[#82796F]">
              Try changing your filters or create a new staff account.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-[#F5F0E8] text-[#82796F]">
                <tr>
                  <th className="px-5 py-4 font-semibold">Staff Member</th>
                  <th className="px-5 py-4 font-semibold">Role</th>
                  <th className="px-5 py-4 font-semibold">Branch</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                  <th className="px-5 py-4 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#E5DBCE]">
                {filteredStaff.map((staff) => (
                  <tr
                    key={getStaffId(staff)}
                    className="transition hover:bg-[#FAF6F0]"
                  >
                    <td className="px-5 py-4">
                      <p className="font-semibold text-[#34332F]">
                        {staff.name}
                      </p>
                      <p className="mt-1 text-xs text-[#82796F]">
                        {staff.email}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-[#5D554D]">
                      {roleLabels[staff.role] || staff.role}
                    </td>

                    <td className="px-5 py-4 text-[#5D554D]">
                      {getBranchName(staff)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          staff.isActive
                            ? "bg-[#E6EEE3] text-[#526B4D]"
                            : "bg-[#F7E7E1] text-[#A45C43]"
                        }`}
                      >
                        {staff.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleViewStaff(staff)}
                          title="View staff"
                          className="rounded-lg border border-[#E5DBCE] p-2 text-[#76513F] hover:bg-[#F5F0E8]"
                        >
                          <Eye size={17} />
                        </button>

                        {getStaffId(staff) !== user?.id && (
                        <button
                          onClick={() => handleToggleStatus(staff)}
                          title={
                            staff.isActive ? "Deactivate" : "Activate"
                          }
                          className={`rounded-lg border p-2 ${
                            staff.isActive
                              ? "border-red-200 text-red-600 hover:bg-red-50"
                              : "border-green-200 text-green-700 hover:bg-green-50"
                          }`}
                        >
                          {staff.isActive ? (
                            <UserX size={17} />
                          ) : (
                            <UserCheck size={17} />
                          )}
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

        <div className="flex flex-col justify-between gap-2 border-t border-[#E5DBCE] px-5 py-4 text-xs text-[#82796F] sm:flex-row">
          <span>
            Showing {filteredStaff.length} of {staffList.length} staff members
          </span>

          <button
            onClick={fetchStaff}
            className="flex items-center gap-2 font-medium text-[#96563D] hover:underline"
          >
            <RefreshCw size={14} />
            Refresh
          </button>
        </div>
      </div>

      {/* Create Staff Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4">
          <div className="my-auto w-full max-w-xl rounded-2xl bg-[#FFFDF9] shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E5DBCE] p-5">
              <div>
                <h2 className="text-lg font-bold text-[#34332F]">
                  Create Staff Account
                </h2>
                <p className="mt-1 text-sm text-[#82796F]">
                  Add a new employee to your gym.
                </p>
              </div>

              <button
                onClick={closeCreateModal}
                className="rounded-lg p-2 text-[#82796F] hover:bg-[#F5F0E8]"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateStaff} className="space-y-4 p-5">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-[#5D554D]">
                  Full Name *
                </label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleFormChange}
                  placeholder="Enter full name"
                  required
                  className="w-full rounded-xl border border-[#E5DBCE] bg-[#F5F0E8] px-4 py-3 text-sm outline-none focus:border-[#B96F50]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-[#5D554D]">
                  Email Address *
                </label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleFormChange}
                  placeholder="employee@example.com"
                  required
                  className="w-full rounded-xl border border-[#E5DBCE] bg-[#F5F0E8] px-4 py-3 text-sm outline-none focus:border-[#B96F50]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-[#5D554D]">
                  Initial Password *
                </label>
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleFormChange}
                  placeholder="Minimum 8 characters"
                  minLength={8}
                  required
                  className="w-full rounded-xl border border-[#E5DBCE] bg-[#F5F0E8] px-4 py-3 text-sm outline-none focus:border-[#B96F50]"
                />
                <p className="mt-1 text-xs text-[#82796F]">
                  The password must contain at least 8 characters.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[#5D554D]">
                    Staff Role *
                  </label>
                  <select
                    name="role"
                    value={form.role}
                    onChange={handleFormChange}
                    required
                    className="w-full rounded-xl border border-[#E5DBCE] bg-[#F5F0E8] px-3 py-3 text-sm outline-none focus:border-[#B96F50]"
                  >
                    {isSuperAdmin && <option value="branch_manager">Branch Manager</option>}
                    <option value="receptionist">Receptionist</option>
                    <option value="trainer">Trainer</option>
                  </select>
                </div>

                {isSuperAdmin && (
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[#5D554D]">
                    Branch *
                  </label>
                  <select
                    name="branchId"
                    value={form.branchId}
                    onChange={handleFormChange}
                    required
                    disabled={branchesLoading}
                    className="w-full rounded-xl border border-[#E5DBCE] bg-[#F5F0E8] px-3 py-3 text-sm outline-none focus:border-[#B96F50]"
                  >
                    <option value="">
                      {branchesLoading ? "Loading..." : "Select branch"}
                    </option>
                    {branches.map((branch) => (
                      <option key={branch._id} value={branch._id}>
                        {branch.name}
                      </option>
                    ))}
                  </select>
                </div>
                )}
              </div>

              {isSuperAdmin && branches.length === 0 && !branchesLoading && (
                <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
                  No active branches available. Create or activate a branch first.
                </p>
              )}

              <div className="flex flex-col-reverse gap-3 pt-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeCreateModal}
                  className="rounded-xl border border-[#E5DBCE] px-5 py-3 text-sm font-semibold text-[#5D554D] hover:bg-[#F5F0E8]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting || (isSuperAdmin && branches.length === 0)}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#B96F50] px-5 py-3 text-sm font-semibold text-white hover:bg-[#96563D] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting && (
                    <LoaderCircle size={17} className="animate-spin" />
                  )}
                  {submitting ? "Creating..." : "Create Staff"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Staff Modal */}
      {showViewModal && selectedStaff && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-[#FFFDF9] shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E5DBCE] p-5">
              <div>
                <h2 className="text-lg font-bold text-[#34332F]">
                  Staff Details
                </h2>
                <p className="mt-1 text-sm text-[#82796F]">
                  Employee account information
                </p>
              </div>

              <button
                onClick={() => setShowViewModal(false)}
                className="rounded-lg p-2 text-[#82796F] hover:bg-[#F5F0E8]"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              <div className="flex items-center gap-4 rounded-xl bg-[#F5F0E8] p-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E8DED0] text-[#76513F]">
                  <Users size={23} />
                </div>

                <div>
                  <h3 className="font-bold text-[#34332F]">
                    {selectedStaff.name}
                  </h3>
                  <p className="text-sm text-[#82796F]">
                    {roleLabels[selectedStaff.role] || selectedStaff.role}
                  </p>
                </div>
              </div>

              <div className="space-y-4 text-sm">
                <div className="flex items-center gap-3">
                  <Mail size={18} className="text-[#B96F50]" />
                  <div>
                    <p className="text-xs text-[#82796F]">Email</p>
                    <p className="font-medium text-[#34332F]">
                      {selectedStaff.email}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Shield size={18} className="text-[#B96F50]" />
                  <div>
                    <p className="text-xs text-[#82796F]">Role</p>
                    <p className="font-medium text-[#34332F]">
                      {roleLabels[selectedStaff.role] || selectedStaff.role}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Building2 size={18} className="text-[#B96F50]" />
                  <div>
                    <p className="text-xs text-[#82796F]">Branch</p>
                    <p className="font-medium text-[#34332F]">
                      {getBranchName(selectedStaff)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <UserCheck size={18} className="text-[#B96F50]" />
                  <div>
                    <p className="text-xs text-[#82796F]">Account Status</p>
                    <p className="font-medium text-[#34332F]">
                      {selectedStaff.isActive ? "Active" : "Inactive"}
                    </p>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setShowViewModal(false)}
                className="w-full rounded-xl bg-[#B96F50] py-3 text-sm font-semibold text-white hover:bg-[#96563D]"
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

export default Staff;
