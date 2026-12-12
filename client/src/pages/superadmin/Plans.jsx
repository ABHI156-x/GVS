
import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  RefreshCw,
  Eye,
  Pencil,
  X,
  CheckCircle,
  XCircle,
  Dumbbell,
  Clock,
  IndianRupee,
  Building2,
  LoaderCircle,
} from "lucide-react";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

const initialForm = {
  planName: "",
  branchId: "",
  durationValue: "1",
  durationUnit: "months",
  price: "",
  description: "",
  features: "",
};

const getBranchId = (plan) =>
  typeof plan.branchId === "object"
    ? plan.branchId?._id
    : plan.branchId;

const getBranchName = (plan, branches) => {
  if (typeof plan.branchId === "object") {
    return plan.branchId?.name || "—";
  }

  return (
    branches.find((branch) => branch._id === plan.branchId)?.name || "—"
  );
};

const Plans = () => {
  const { user } = useAuth();
  const isSuperAdmin = user?.role === "super_admin";
  const canManagePlans = ["super_admin", "branch_manager"].includes(user?.role);
  const [plans, setPlans] = useState([]);
  const [branches, setBranches] = useState([]);

  const [loading, setLoading] = useState(true);
  const [branchesLoading, setBranchesLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [branchFilter, setBranchFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [showFormModal, setShowFormModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);

  const [editingPlan, setEditingPlan] = useState(null);
  const [selectedPlan, setSelectedPlan] = useState(null);

  const [form, setForm] = useState(initialForm);

  const fetchBranches = async () => {
    try {
      setBranchesLoading(true);

      const response = await api.get("/branches");

      setBranches(
        (response.data.branches || []).filter(
          (branch) => branch.status === "active"
        )
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load branches."
      );
    } finally {
      setBranchesLoading(false);
    }
  };

  const fetchPlans = async () => {
    try {
      setLoading(true);
      setError("");

      const params = {
        branchId: branchFilter || undefined,
        status: statusFilter || undefined,
      };

      const response = await api.get("/membership-plans", { params });

      setPlans(response.data.plans || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load membership plans."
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
    fetchPlans();
  }, [branchFilter, statusFilter]);

  const filteredPlans = useMemo(() => {
    const value = search.toLowerCase().trim();

    if (!value) return plans;

    return plans.filter((plan) => {
      const name = plan.planName || "";
      const description = plan.description || "";
      const branch = getBranchName(plan, branches);

      return (
        name.toLowerCase().includes(value) ||
        description.toLowerCase().includes(value) ||
        branch.toLowerCase().includes(value)
      );
    });
  }, [plans, search, branches]);

  const activeCount = plans.filter(
    (plan) => plan.status === "active"
  ).length;

  const inactiveCount = plans.filter(
    (plan) => plan.status === "inactive"
  ).length;

  const totalValue = plans.reduce(
    (total, plan) => total + Number(plan.price || 0),
    0
  );

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const openCreateModal = () => {
    setError("");
    setSuccess("");
    setEditingPlan(null);
    setForm(initialForm);
    setShowFormModal(true);
  };

  const openEditModal = (plan) => {
    setError("");
    setSuccess("");
    setEditingPlan(plan);

    setForm({
      planName: plan.planName || "",
      branchId: getBranchId(plan) || "",
      durationValue: String(plan.durationValue || 1),
      durationUnit: plan.durationUnit || "months",
      price: String(plan.price ?? ""),
      description: plan.description || "",
      features: Array.isArray(plan.features)
        ? plan.features.join("\n")
        : "",
    });

    setShowFormModal(true);
  };

  const closeFormModal = () => {
    setShowFormModal(false);
    setEditingPlan(null);
    setForm(initialForm);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!form.planName.trim()) {
      setError("Please enter a plan name.");
      return;
    }

    if (
      !Number.isInteger(Number(form.durationValue)) ||
      Number(form.durationValue) < 1
    ) {
      setError("Duration must be a positive whole number.");
      return;
    }

    if (
      form.price === "" ||
      !Number.isFinite(Number(form.price)) ||
      Number(form.price) < 0
    ) {
      setError("Please enter a valid non-negative price.");
      return;
    }

    if (!editingPlan && isSuperAdmin && !form.branchId) {
      setError("Please select a branch.");
      return;
    }

    const features = form.features
      .split("\n")
      .map((feature) => feature.trim())
      .filter(Boolean);

    const payload = {
      planName: form.planName.trim(),
      durationValue: Number(form.durationValue),
      durationUnit: form.durationUnit,
      price: Number(form.price),
      description: form.description.trim(),
      features,
    };

    try {
      setSubmitting(true);

      if (editingPlan) {
        await api.patch(
          `/membership-plans/${editingPlan._id}`,
          payload
        );

        setSuccess("Membership plan updated successfully.");
      } else {
        await api.post("/membership-plans", {
          ...payload,
          branchId: isSuperAdmin ? form.branchId : undefined,
        });

        setSuccess("Membership plan created successfully.");
      }

      closeFormModal();
      await fetchPlans();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save membership plan."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleViewPlan = async (plan) => {
    try {
      setError("");

      const response = await api.get(
        `/membership-plans/${plan._id}`
      );

      setSelectedPlan(response.data.plan);
      setShowViewModal(true);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load membership plan details."
      );
    }
  };

  const handleToggleStatus = async (plan) => {
    const nextStatus =
      plan.status === "active" ? "inactive" : "active";

    const action =
      nextStatus === "active" ? "activate" : "deactivate";

    if (
      !window.confirm(
        `Are you sure you want to ${action} "${plan.planName}"?`
      )
    ) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      await api.patch(
        `/membership-plans/${plan._id}/status`,
        { status: nextStatus }
      );

      setSuccess(
        `Membership plan ${nextStatus} successfully.`
      );

      await fetchPlans();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to change plan status."
      );
    }
  };

  const formatDuration = (plan) =>
    `${plan.durationValue} ${
      Number(plan.durationValue) === 1
        ? plan.durationUnit?.replace(/s$/, "")
        : plan.durationUnit
    }`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#34332F]">
            Membership Plans
          </h1>
          <p className="mt-1 text-sm text-[#82796F]">
            Create and manage membership packages across your branches.
          </p>
        </div>

        {canManagePlans && (
          <button
            onClick={openCreateModal}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#B96F50] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#96563D]"
          >
            <Plus size={18} />
            Create Plan
          </button>
        )}
      </div>

      {/* Alerts */}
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

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#82796F]">Total Plans</p>
            <Dumbbell size={21} className="text-[#B96F50]" />
          </div>
          <p className="mt-3 text-3xl font-bold text-[#34332F]">
            {plans.length}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#82796F]">Active Plans</p>
            <CheckCircle size={21} className="text-[#71836B]" />
          </div>
          <p className="mt-3 text-3xl font-bold text-[#71836B]">
            {activeCount}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#82796F]">Inactive Plans</p>
            <XCircle size={21} className="text-[#B96F50]" />
          </div>
          <p className="mt-3 text-3xl font-bold text-[#B96F50]">
            {inactiveCount}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#82796F]">Combined Plan Prices</p>
            <IndianRupee size={21} className="text-[#B96F50]" />
          </div>
          <p className="mt-3 text-2xl font-bold text-[#34332F]">
            ₹{totalValue.toLocaleString("en-IN")}
          </p>
          <p className="mt-1 text-xs text-[#82796F]">
            Sum of listed plan prices, not revenue
          </p>
        </div>
      </div>

      {/* Plan Directory */}
      <div className="overflow-hidden rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9]">
        <div className="space-y-4 border-b border-[#E5DBCE] p-5">
          <div>
            <h2 className="font-semibold text-[#34332F]">
              Plan Directory
            </h2>
            <p className="mt-1 text-sm text-[#82796F]">
              View, edit and manage your membership packages.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#82796F]"
              />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search plans..."
                className="w-full rounded-xl border border-[#E5DBCE] bg-[#F5F0E8] py-3 pl-10 pr-3 text-sm outline-none focus:border-[#B96F50]"
              />
            </div>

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

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="rounded-xl border border-[#E5DBCE] bg-[#F5F0E8] px-3 py-3 text-sm outline-none focus:border-[#B96F50]"
            >
              <option value="">Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <div className="flex justify-end">
            <button
              onClick={() => {
                setSearch("");
                setBranchFilter("");
                setStatusFilter("");
              }}
              className="text-sm font-medium text-[#96563D] hover:underline"
            >
              Clear Filters
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 p-12 text-[#82796F]">
            <LoaderCircle size={20} className="animate-spin" />
            Loading membership plans...
          </div>
        ) : filteredPlans.length === 0 ? (
          <div className="p-12 text-center">
            <Dumbbell
              size={35}
              className="mx-auto mb-3 text-[#B9AA98]"
            />
            <p className="font-medium text-[#34332F]">
              No membership plans found
            </p>
            <p className="mt-1 text-sm text-[#82796F]">
              Try changing your filters or create a new plan.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-[#F5F0E8] text-[#82796F]">
                <tr>
                  <th className="px-5 py-4 font-semibold">Plan</th>
                  <th className="px-5 py-4 font-semibold">Branch</th>
                  <th className="px-5 py-4 font-semibold">Duration</th>
                  <th className="px-5 py-4 font-semibold">Price</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                  <th className="px-5 py-4 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#E5DBCE]">
                {filteredPlans.map((plan) => (
                  <tr
                    key={plan._id}
                    className="transition hover:bg-[#FAF6F0]"
                  >
                    <td className="px-5 py-4">
                      <p className="font-semibold text-[#34332F]">
                        {plan.planName}
                      </p>
                      <p className="mt-1 max-w-xs truncate text-xs text-[#82796F]">
                        {plan.description || "No description"}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-[#5D554D]">
                      {getBranchName(plan, branches)}
                    </td>

                    <td className="px-5 py-4 text-[#5D554D]">
                      {formatDuration(plan)}
                    </td>

                    <td className="px-5 py-4 font-semibold text-[#34332F]">
                      ₹{Number(plan.price).toLocaleString("en-IN")}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          plan.status === "active"
                            ? "bg-[#E6EEE3] text-[#526B4D]"
                            : "bg-[#F7E7E1] text-[#A45C43]"
                        }`}
                      >
                        {plan.status === "active" ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleViewPlan(plan)}
                          title="View plan"
                          className="rounded-lg border border-[#E5DBCE] p-2 text-[#76513F] hover:bg-[#F5F0E8]"
                        >
                          <Eye size={17} />
                        </button>

                        {canManagePlans && (
                          <>
                        <button
                          onClick={() => openEditModal(plan)}
                          title="Edit plan"
                          className="rounded-lg border border-[#E5DBCE] p-2 text-[#76513F] hover:bg-[#F5F0E8]"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          onClick={() => handleToggleStatus(plan)}
                          title={
                            plan.status === "active"
                              ? "Deactivate"
                              : "Activate"
                          }
                          className={`rounded-lg border p-2 ${
                            plan.status === "active"
                              ? "border-red-200 text-red-600 hover:bg-red-50"
                              : "border-green-200 text-green-700 hover:bg-green-50"
                          }`}
                        >
                          {plan.status === "active" ? (
                            <XCircle size={17} />
                          ) : (
                            <CheckCircle size={17} />
                          )}
                        </button>
                          </>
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
            Showing {filteredPlans.length} of {plans.length} plans
          </span>

          <button
            onClick={fetchPlans}
            className="flex items-center gap-2 font-medium text-[#96563D] hover:underline"
          >
            <RefreshCw size={14} />
            Refresh
          </button>
        </div>
      </div>

      {/* Create / Edit Modal */}
      {showFormModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4">
          <div className="my-auto w-full max-w-xl rounded-2xl bg-[#FFFDF9] shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E5DBCE] p-5">
              <div>
                <h2 className="text-lg font-bold text-[#34332F]">
                  {editingPlan ? "Edit Membership Plan" : "Create Membership Plan"}
                </h2>
                <p className="mt-1 text-sm text-[#82796F]">
                  Enter the membership package details.
                </p>
              </div>

              <button
                onClick={closeFormModal}
                className="rounded-lg p-2 text-[#82796F] hover:bg-[#F5F0E8]"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-5">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-[#5D554D]">
                  Plan Name *
                </label>
                <input
                  name="planName"
                  value={form.planName}
                  onChange={handleFormChange}
                  placeholder="Example: Premium Membership"
                  required
                  className="w-full rounded-xl border border-[#E5DBCE] bg-[#F5F0E8] px-4 py-3 text-sm outline-none focus:border-[#B96F50]"
                />
              </div>

              {!editingPlan && isSuperAdmin && (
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
                      {branchesLoading ? "Loading branches..." : "Select branch"}
                    </option>
                    {branches.map((branch) => (
                      <option key={branch._id} value={branch._id}>
                        {branch.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[#5D554D]">
                    Duration *
                  </label>
                  <input
                    type="number"
                    name="durationValue"
                    value={form.durationValue}
                    onChange={handleFormChange}
                    min="1"
                    step="1"
                    required
                    className="w-full rounded-xl border border-[#E5DBCE] bg-[#F5F0E8] px-4 py-3 text-sm outline-none focus:border-[#B96F50]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[#5D554D]">
                    Duration Unit *
                  </label>
                  <select
                    name="durationUnit"
                    value={form.durationUnit}
                    onChange={handleFormChange}
                    className="w-full rounded-xl border border-[#E5DBCE] bg-[#F5F0E8] px-3 py-3 text-sm outline-none focus:border-[#B96F50]"
                  >
                    <option value="days">Days</option>
                    <option value="months">Months</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-[#5D554D]">
                  Price (₹) *
                </label>
                <input
                  type="number"
                  name="price"
                  value={form.price}
                  onChange={handleFormChange}
                  min="0"
                  step="0.01"
                  required
                  placeholder="Enter plan price"
                  className="w-full rounded-xl border border-[#E5DBCE] bg-[#F5F0E8] px-4 py-3 text-sm outline-none focus:border-[#B96F50]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-[#5D554D]">
                  Description
                </label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleFormChange}
                  rows={3}
                  placeholder="Describe this membership plan..."
                  className="w-full resize-none rounded-xl border border-[#E5DBCE] bg-[#F5F0E8] px-4 py-3 text-sm outline-none focus:border-[#B96F50]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-[#5D554D]">
                  Features
                </label>
                <textarea
                  name="features"
                  value={form.features}
                  onChange={handleFormChange}
                  rows={4}
                  placeholder={"Enter one feature per line\nUnlimited gym access\nPersonal training\nLocker facility"}
                  className="w-full resize-none rounded-xl border border-[#E5DBCE] bg-[#F5F0E8] px-4 py-3 text-sm outline-none focus:border-[#B96F50]"
                />
                <p className="mt-1 text-xs text-[#82796F]">
                  Enter each feature on a separate line.
                </p>
              </div>

              {isSuperAdmin &&
                branches.length === 0 &&
                !editingPlan &&
                !branchesLoading && (
                  <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
                    No active branches available. Create or activate a branch first.
                  </p>
                )}

              <div className="flex flex-col-reverse gap-3 pt-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeFormModal}
                  className="rounded-xl border border-[#E5DBCE] px-5 py-3 text-sm font-semibold text-[#5D554D] hover:bg-[#F5F0E8]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    submitting ||
                    branchesLoading ||
                    (!editingPlan && isSuperAdmin && branches.length === 0)
                  }
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#B96F50] px-5 py-3 text-sm font-semibold text-white hover:bg-[#96563D] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting && (
                    <LoaderCircle size={17} className="animate-spin" />
                  )}
                  {submitting
                    ? "Saving..."
                    : editingPlan
                      ? "Update Plan"
                      : "Create Plan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Plan Modal */}
      {showViewModal && selectedPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4">
          <div className="my-auto w-full max-w-lg rounded-2xl bg-[#FFFDF9] shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E5DBCE] p-5">
              <div>
                <h2 className="text-lg font-bold text-[#34332F]">
                  Membership Plan Details
                </h2>
                <p className="mt-1 text-sm text-[#82796F]">
                  Complete package information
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
              <div className="rounded-xl bg-[#F5F0E8] p-4">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-lg font-bold text-[#34332F]">
                    {selectedPlan.planName}
                  </h3>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      selectedPlan.status === "active"
                        ? "bg-[#E6EEE3] text-[#526B4D]"
                        : "bg-[#F7E7E1] text-[#A45C43]"
                    }`}
                  >
                    {selectedPlan.status}
                  </span>
                </div>

                <p className="mt-3 text-2xl font-bold text-[#B96F50]">
                  ₹{Number(selectedPlan.price).toLocaleString("en-IN")}
                </p>
                <p className="mt-1 text-sm text-[#82796F]">
                  {formatDuration(selectedPlan)}
                </p>
              </div>

              <div className="space-y-4 text-sm">
                <div className="flex items-center gap-3">
                  <Building2 size={18} className="text-[#B96F50]" />
                  <div>
                    <p className="text-xs text-[#82796F]">Branch</p>
                    <p className="font-medium text-[#34332F]">
                      {getBranchName(selectedPlan, branches)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Clock size={18} className="text-[#B96F50]" />
                  <div>
                    <p className="text-xs text-[#82796F]">Duration</p>
                    <p className="font-medium text-[#34332F]">
                      {formatDuration(selectedPlan)}
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="mb-2 text-sm font-semibold text-[#34332F]">
                  Description
                </h4>
                <p className="text-sm leading-6 text-[#82796F]">
                  {selectedPlan.description || "No description provided."}
                </p>
              </div>

              <div>
                <h4 className="mb-2 text-sm font-semibold text-[#34332F]">
                  Plan Features
                </h4>

                {selectedPlan.features?.length > 0 ? (
                  <ul className="space-y-2">
                    {selectedPlan.features.map((feature, index) => (
                      <li
                        key={index}
                        className="flex items-start gap-2 text-sm text-[#5D554D]"
                      >
                        <CheckCircle
                          size={16}
                          className="mt-0.5 shrink-0 text-[#71836B]"
                        />
                        {feature}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-[#82796F]">
                    No features added.
                  </p>
                )}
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

export default Plans;
