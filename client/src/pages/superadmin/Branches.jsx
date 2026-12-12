
import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  RefreshCw,
  Pencil,
  Eye,
  Power,
  X,
  Building2,
  MapPin,
  Phone,
  Mail,
} from "lucide-react";

import api from "../../services/api";

const emptyForm = {
  branchCode: "",
  name: "",
  street: "",
  city: "",
  state: "",
  pincode: "",
  phone: "",
  email: "",
};

const Branches = () => {
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");

  const [modal, setModal] = useState(null);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // FETCH BRANCHES
  const fetchBranches = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/branches");
      setBranches(response.data.branches || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load branches."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBranches();
  }, []);

  // OPEN CREATE MODAL
  const openCreate = () => {
    setForm(emptyForm);
    setSelectedBranch(null);
    setError("");
    setSuccess("");
    setModal("create");
  };

  // OPEN EDIT MODAL
  const openEdit = (branch) => {
    setSelectedBranch(branch);

    setForm({
      branchCode: branch.branchCode || "",
      name: branch.name || "",
      street: branch.address?.street || "",
      city: branch.address?.city || "",
      state: branch.address?.state || "",
      pincode: branch.address?.pincode || "",
      phone: branch.phone || "",
      email: branch.email || "",
    });

    setError("");
    setModal("edit");
  };

  // HANDLE INPUT CHANGES
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // CREATE / UPDATE BRANCH
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!form.branchCode.trim() && modal === "create") {
      setError("Branch code is required.");
      return;
    }

    if (!form.name.trim() || !form.city.trim()) {
      setError("Branch name and city are required.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      address: {
        street: form.street.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        pincode: form.pincode.trim(),
      },
      phone: form.phone.trim(),
      email: form.email.trim(),
    };

    try {
      setSaving(true);

      if (modal === "create") {
        await api.post("/branches", {
          ...payload,
          branchCode: form.branchCode.trim().toUpperCase(),
        });

        setSuccess("Branch created successfully.");
      } else {
        await api.patch(
          `/branches/${selectedBranch._id}`,
          payload
        );

        setSuccess("Branch updated successfully.");
      }

      setModal(null);
      await fetchBranches();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save branch. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // ACTIVATE / DEACTIVATE BRANCH
  const handleStatusChange = async (branch) => {
    const nextStatus =
      branch.status === "active" ? "inactive" : "active";

    const confirmed = window.confirm(
      `Are you sure you want to ${nextStatus === "active" ? "activate" : "deactivate"} ${branch.name}?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await api.patch(`/branches/${branch._id}/status`, {
        status: nextStatus,
      });

      setSuccess(`Branch ${nextStatus} successfully.`);
      await fetchBranches();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update branch status."
      );
    }
  };

  // FILTER BRANCHES
  const filteredBranches = branches.filter((branch) => {
    const value = search.toLowerCase();

    return (
      branch.name?.toLowerCase().includes(value) ||
      branch.branchCode?.toLowerCase().includes(value) ||
      branch.address?.city?.toLowerCase().includes(value) ||
      branch.email?.toLowerCase().includes(value)
    );
  });

  const closeModal = () => {
    setModal(null);
    setSelectedBranch(null);
    setError("");
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#34332F]">
            Branch Management
          </h1>
          <p className="mt-1 text-sm text-[#82796F]">
            Create, manage and monitor all GVS Fitness branches.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={fetchBranches}
            className="flex items-center gap-2 rounded-lg border border-[#E5DBCE] bg-white px-4 py-2.5 text-sm font-medium text-[#76513F] hover:bg-[#F5F0E8]"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            onClick={openCreate}
            className="flex items-center gap-2 rounded-lg bg-[#B96F50] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#96563D]"
          >
            <Plus size={17} />
            Add Branch
          </button>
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

      {/* SUMMARY */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#E5DBCE] bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#82796F]">Total Branches</p>
            <Building2 className="text-[#B96F50]" size={21} />
          </div>
          <h2 className="mt-3 text-2xl font-bold text-[#34332F]">
            {branches.length}
          </h2>
        </div>

        <div className="rounded-xl border border-[#E5DBCE] bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#82796F]">Active Branches</p>
            <Building2 className="text-[#71836B]" size={21} />
          </div>
          <h2 className="mt-3 text-2xl font-bold text-[#34332F]">
            {branches.filter((b) => b.status === "active").length}
          </h2>
        </div>

        <div className="rounded-xl border border-[#E5DBCE] bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#82796F]">Inactive Branches</p>
            <Building2 className="text-[#82796F]" size={21} />
          </div>
          <h2 className="mt-3 text-2xl font-bold text-[#34332F]">
            {branches.filter((b) => b.status === "inactive").length}
          </h2>
        </div>
      </div>

      {/* SEARCH */}
      <div className="flex items-center gap-3 rounded-xl border border-[#E5DBCE] bg-white px-4 py-3">
        <Search size={19} className="text-[#82796F]" />
        <input
          type="text"
          placeholder="Search by branch name, code, city or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-transparent text-sm text-[#34332F] outline-none"
        />
      </div>

      {/* BRANCH TABLE */}
      <div className="overflow-hidden rounded-xl border border-[#E5DBCE] bg-white">
        <div className="border-b border-[#E5DBCE] px-5 py-4">
          <h2 className="font-semibold text-[#34332F]">
            All Branches
          </h2>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-[#82796F]">
            Loading branches...
          </div>
        ) : filteredBranches.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#82796F]">
            No branches found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left text-sm">
              <thead className="bg-[#F5F0E8] text-[#76513F]">
                <tr>
                  <th className="px-5 py-4">Branch</th>
                  <th className="px-5 py-4">Location</th>
                  <th className="px-5 py-4">Contact</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#E5DBCE]">
                {filteredBranches.map((branch) => (
                  <tr key={branch._id} className="hover:bg-[#FCFAF6]">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-[#34332F]">
                        {branch.name}
                      </p>
                      <p className="mt-1 text-xs text-[#82796F]">
                        {branch.branchCode}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-[#625A52]">
                      <div className="flex items-center gap-2">
                        <MapPin size={15} />
                        {branch.address?.city || "-"}
                      </div>
                    </td>

                    <td className="px-5 py-4 text-[#625A52]">
                      <p className="flex items-center gap-2">
                        <Phone size={14} />
                        {branch.phone || "-"}
                      </p>
                      <p className="mt-1 flex items-center gap-2 text-xs">
                        <Mail size={14} />
                        {branch.email || "-"}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          branch.status === "active"
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {branch.status || "active"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          title="View branch"
                          onClick={() => {
                            setSelectedBranch(branch);
                            setModal("view");
                          }}
                          className="rounded-lg p-2 text-[#76513F] hover:bg-[#F5F0E8]"
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          title="Edit branch"
                          onClick={() => openEdit(branch)}
                          className="rounded-lg p-2 text-blue-700 hover:bg-blue-50"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          title={
                            branch.status === "active"
                              ? "Deactivate branch"
                              : "Activate branch"
                          }
                          onClick={() => handleStatusChange(branch)}
                          className="rounded-lg p-2 text-[#71836B] hover:bg-green-50"
                        >
                          <Power size={17} />
                        </button>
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
          <div className="my-auto w-full max-w-2xl rounded-2xl bg-[#FFFDFA] shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E5DBCE] p-5">
              <div>
                <h2 className="text-xl font-bold text-[#34332F]">
                  {modal === "create" ? "Add New Branch" : "Edit Branch"}
                </h2>
                <p className="mt-1 text-sm text-[#82796F]">
                  Enter the branch information below.
                </p>
              </div>

              <button
                onClick={closeModal}
                className="rounded-lg p-2 text-[#82796F] hover:bg-[#F5F0E8]"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-5">
              {error && (
                <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                {modal === "create" && (
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-[#625A52]">
                      Branch Code *
                    </label>
                    <input
                      name="branchCode"
                      value={form.branchCode}
                      onChange={handleChange}
                      placeholder="GVS004"
                      required
                      className="w-full rounded-lg border border-[#E5DBCE] bg-white px-3 py-2.5 outline-none focus:border-[#B96F50]"
                    />
                  </div>
                )}

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[#625A52]">
                    Branch Name *
                  </label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="GVS Fitness Kothrud"
                    required
                    className="w-full rounded-lg border border-[#E5DBCE] bg-white px-3 py-2.5 outline-none focus:border-[#B96F50]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[#625A52]">
                    Street Address
                  </label>
                  <input
                    name="street"
                    value={form.street}
                    onChange={handleChange}
                    placeholder="Street / Area"
                    className="w-full rounded-lg border border-[#E5DBCE] bg-white px-3 py-2.5 outline-none focus:border-[#B96F50]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[#625A52]">
                    City *
                  </label>
                  <input
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    placeholder="Pune"
                    required
                    className="w-full rounded-lg border border-[#E5DBCE] bg-white px-3 py-2.5 outline-none focus:border-[#B96F50]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[#625A52]">
                    State
                  </label>
                  <input
                    name="state"
                    value={form.state}
                    onChange={handleChange}
                    placeholder="Maharashtra"
                    className="w-full rounded-lg border border-[#E5DBCE] bg-white px-3 py-2.5 outline-none focus:border-[#B96F50]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[#625A52]">
                    Pincode
                  </label>
                  <input
                    name="pincode"
                    value={form.pincode}
                    onChange={handleChange}
                    placeholder="411041"
                    className="w-full rounded-lg border border-[#E5DBCE] bg-white px-3 py-2.5 outline-none focus:border-[#B96F50]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[#625A52]">
                    Phone
                  </label>
                  <input
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="9876543210"
                    className="w-full rounded-lg border border-[#E5DBCE] bg-white px-3 py-2.5 outline-none focus:border-[#B96F50]"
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
                    placeholder="branch@gvsfitness.com"
                    className="w-full rounded-lg border border-[#E5DBCE] bg-white px-3 py-2.5 outline-none focus:border-[#B96F50]"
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
                  {saving
                    ? "Saving..."
                    : modal === "create"
                    ? "Create Branch"
                    : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW BRANCH MODAL */}
      {modal === "view" && selectedBranch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-[#FFFDFA] shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E5DBCE] p-5">
              <div>
                <h2 className="text-xl font-bold text-[#34332F]">
                  Branch Details
                </h2>
                <p className="text-sm text-[#82796F]">
                  {selectedBranch.branchCode}
                </p>
              </div>

              <button
                onClick={closeModal}
                className="rounded-lg p-2 text-[#82796F] hover:bg-[#F5F0E8]"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4 p-5">
              <div>
                <p className="text-xs text-[#82796F]">Branch Name</p>
                <p className="font-semibold text-[#34332F]">
                  {selectedBranch.name}
                </p>
              </div>

              <div>
                <p className="text-xs text-[#82796F]">Address</p>
                <p className="text-sm text-[#34332F]">
                  {[
                    selectedBranch.address?.street,
                    selectedBranch.address?.city,
                    selectedBranch.address?.state,
                    selectedBranch.address?.pincode,
                  ]
                    .filter(Boolean)
                    .join(", ") || "-"}
                </p>
              </div>

              <div>
                <p className="text-xs text-[#82796F]">Phone</p>
                <p className="text-sm text-[#34332F]">
                  {selectedBranch.phone || "-"}
                </p>
              </div>

              <div>
                <p className="text-xs text-[#82796F]">Email</p>
                <p className="text-sm text-[#34332F]">
                  {selectedBranch.email || "-"}
                </p>
              </div>

              <div>
                <p className="text-xs text-[#82796F]">Status</p>
                <span className="inline-block rounded-full bg-[#E8DED0] px-3 py-1 text-xs font-semibold text-[#76513F]">
                  {selectedBranch.status}
                </span>
              </div>

              <div className="border-t border-[#E5DBCE] pt-3 text-xs text-[#82796F]">
                Created:{" "}
                {selectedBranch.createdAt
                  ? new Date(selectedBranch.createdAt).toLocaleString()
                  : "-"}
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

export default Branches;
