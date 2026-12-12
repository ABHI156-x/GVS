
import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  RefreshCw,
  Eye,
  X,
  CreditCard,
  CalendarDays,
  Users,
  CheckCircle,
  Clock,
  LoaderCircle,
  RotateCcw,
} from "lucide-react";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

const initialForm = {
  memberId: "",
  planId: "",
};

const subscriptionStatuses = [
  "active",
  "scheduled",
  "expired",
  "cancelled",
];

const paymentStatuses = [
  "pending",
  "paid",
  "failed",
  "refunded",
];

const getId = (value) =>
  typeof value === "object" && value !== null
    ? value._id || value.id
    : value;

const getMemberName = (member) =>
  `${member?.firstName || ""} ${member?.lastName || ""}`.trim() ||
  "Unknown member";

const formatDate = (date) =>
  date
    ? new Date(date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "—";

const formatCurrency = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN")}`;

const statusClass = (status) => {
  const styles = {
    active: "bg-[#E6EEE3] text-[#526B4D]",
    paid: "bg-[#E6EEE3] text-[#526B4D]",
    scheduled: "bg-blue-50 text-blue-700",
    pending: "bg-amber-50 text-amber-700",
    expired: "bg-gray-100 text-gray-600",
    cancelled: "bg-red-50 text-red-700",
    failed: "bg-red-50 text-red-700",
    refunded: "bg-purple-50 text-purple-700",
  };

  return styles[status] || "bg-gray-100 text-gray-600";
};

const Subscriptions = () => {
  const { user } = useAuth();
  const isSuperAdmin = user?.role === "super_admin";
  const canManageSubscriptions = ["super_admin", "branch_manager", "receptionist"].includes(user?.role);
  const [subscriptions, setSubscriptions] = useState([]);
  const [members, setMembers] = useState([]);
  const [plans, setPlans] = useState([]);
  const [branches, setBranches] = useState([]);

  const [loading, setLoading] = useState(true);
  const [referenceLoading, setReferenceLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [branchFilter, setBranchFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("");

  const [showFormModal, setShowFormModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);

  const [selectedSubscription, setSelectedSubscription] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [renewMode, setRenewMode] = useState(false);

  const fetchReferences = async () => {
    try {
      setReferenceLoading(true);

      const [memberResponse, planResponse, branchResponse] =
        await Promise.all([
          api.get("/members", {
            params: { limit: 100, status: "active" },
          }),
          api.get("/membership-plans", {
            params: { status: "active" },
          }),
          isSuperAdmin ? api.get("/branches") : Promise.resolve({ data: { branches: [] } }),
        ]);

      setMembers(memberResponse.data.members || []);
      setPlans(planResponse.data.plans || []);

      setBranches(
        (branchResponse.data.branches || []).filter(
          (branch) => branch.status === "active"
        )
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load members, plans or branches."
      );
    } finally {
      setReferenceLoading(false);
    }
  };

  const fetchSubscriptions = async () => {
    try {
      setLoading(true);
      setError("");

      const params = {
        branchId: branchFilter || undefined,
        status: statusFilter || undefined,
        paymentStatus: paymentFilter || undefined,
      };

      const response = await api.get("/subscriptions", { params });

      setSubscriptions(response.data.subscriptions || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load subscriptions."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReferences();
  }, []);

  useEffect(() => {
    fetchSubscriptions();
  }, [branchFilter, statusFilter, paymentFilter]);

  const filteredSubscriptions = useMemo(() => {
    const value = search.toLowerCase().trim();

    if (!value) return subscriptions;

    return subscriptions.filter((subscription) => {
      const member = subscription.memberId;
      const memberName = getMemberName(member);
      const memberCode = member?.memberId || "";
      const planName =
        subscription.planName || subscription.planId?.planName || "";

      return (
        memberName.toLowerCase().includes(value) ||
        memberCode.toLowerCase().includes(value) ||
        planName.toLowerCase().includes(value)
      );
    });
  }, [subscriptions, search]);

  const activeCount = subscriptions.filter(
    (item) => item.status === "active"
  ).length;

  const pendingCount = subscriptions.filter(
    (item) => item.paymentStatus === "pending"
  ).length;

  const paidCount = subscriptions.filter(
    (item) => item.paymentStatus === "paid"
  ).length;

  const selectedMember = members.find(
    (member) => member._id === form.memberId
  );

  const selectedMemberBranchId = selectedMember
    ? getId(selectedMember.branchId)
    : "";

  const availablePlans = plans.filter(
    (plan) => getId(plan.branchId) === selectedMemberBranchId
  );

  const openPurchaseModal = () => {
    setError("");
    setSuccess("");
    setRenewMode(false);
    setForm(initialForm);
    setShowFormModal(true);
  };

  const openRenewModal = (subscription) => {
    const memberId = getId(subscription.memberId);

    setError("");
    setSuccess("");
    setRenewMode(true);

    setForm({
      memberId: memberId || "",
      planId: "",
    });

    setShowFormModal(true);
  };

  const closeFormModal = () => {
    setShowFormModal(false);
    setRenewMode(false);
    setForm(initialForm);
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
      ...(name === "memberId" ? { planId: "" } : {}),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!form.memberId || !form.planId) {
      setError("Please select a member and membership plan.");
      return;
    }

    try {
      setSubmitting(true);

      const endpoint = renewMode
        ? "/subscriptions/renew"
        : "/subscriptions/purchase";

      const response = await api.post(endpoint, {
        memberId: form.memberId,
        planId: form.planId,
      });

      setSuccess(
        response.data.message ||
          (renewMode
            ? "Membership renewal created."
            : "Membership purchase created.")
      );

      closeFormModal();
      await fetchSubscriptions();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to create subscription."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleViewSubscription = async (subscription) => {
    try {
      setError("");

      const response = await api.get(
        `/subscriptions/${subscription._id}`
      );

      setSelectedSubscription(response.data.subscription);
      setShowViewModal(true);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load subscription details."
      );
    }
  };

  const getBranchName = (subscription) => {
    const branchId = getId(subscription.branchId);

    return (
      branches.find((branch) => branch._id === branchId)?.name ||
      user?.branch?.name ||
      "—"
    );
  };

  const canRenew = (subscription) =>
    subscription.paymentStatus === "paid" &&
    ["active", "scheduled"].includes(subscription.status);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#34332F]">
            Subscription Management
          </h1>
          <p className="mt-1 text-sm text-[#82796F]">
            Manage member purchases, renewals and membership records.
          </p>
        </div>

        {canManageSubscriptions && (
          <button
            onClick={openPurchaseModal}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#B96F50] px-5 py-3 text-sm font-semibold text-white hover:bg-[#96563D]"
          >
            <Plus size={18} />
            Purchase Membership
          </button>
        )}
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

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#82796F]">Total Subscriptions</p>
            <CreditCard size={21} className="text-[#B96F50]" />
          </div>
          <p className="mt-3 text-3xl font-bold text-[#34332F]">
            {subscriptions.length}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#82796F]">Active Subscriptions</p>
            <CheckCircle size={21} className="text-[#71836B]" />
          </div>
          <p className="mt-3 text-3xl font-bold text-[#71836B]">
            {activeCount}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#82796F]">Pending Payments</p>
            <Clock size={21} className="text-amber-600" />
          </div>
          <p className="mt-3 text-3xl font-bold text-amber-700">
            {pendingCount}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#82796F]">Paid Subscriptions</p>
            <CreditCard size={21} className="text-[#71836B]" />
          </div>
          <p className="mt-3 text-3xl font-bold text-[#71836B]">
            {paidCount}
          </p>
        </div>
      </div>

      {/* Subscription Directory */}
      <div className="overflow-hidden rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9]">
        <div className="space-y-4 border-b border-[#E5DBCE] p-5">
          <div>
            <h2 className="font-semibold text-[#34332F]">
              Subscription Directory
            </h2>
            <p className="mt-1 text-sm text-[#82796F]">
              Track membership periods and payment status.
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
                placeholder="Search member or plan..."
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
              <option value="">All Subscription Status</option>
              {subscriptionStatuses.map((status) => (
                <option key={status} value={status}>
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </option>
              ))}
            </select>

            <select
              value={paymentFilter}
              onChange={(event) => setPaymentFilter(event.target.value)}
              className="rounded-xl border border-[#E5DBCE] bg-[#F5F0E8] px-3 py-3 text-sm outline-none focus:border-[#B96F50]"
            >
              <option value="">All Payment Status</option>
              {paymentStatuses.map((status) => (
                <option key={status} value={status}>
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end">
            <button
              onClick={() => {
                setSearch("");
                setBranchFilter("");
                setStatusFilter("");
                setPaymentFilter("");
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
            Loading subscriptions...
          </div>
        ) : filteredSubscriptions.length === 0 ? (
          <div className="p-12 text-center">
            <CreditCard
              size={35}
              className="mx-auto mb-3 text-[#B9AA98]"
            />
            <p className="font-medium text-[#34332F]">
              No subscriptions found
            </p>
            <p className="mt-1 text-sm text-[#82796F]">
              Try changing your filters or purchase a membership.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left text-sm">
              <thead className="bg-[#F5F0E8] text-[#82796F]">
                <tr>
                  <th className="px-5 py-4 font-semibold">Member</th>
                  <th className="px-5 py-4 font-semibold">Plan</th>
                  <th className="px-5 py-4 font-semibold">Branch</th>
                  <th className="px-5 py-4 font-semibold">Period</th>
                  <th className="px-5 py-4 font-semibold">Price</th>
                  <th className="px-5 py-4 font-semibold">Subscription</th>
                  <th className="px-5 py-4 font-semibold">Payment</th>
                  <th className="px-5 py-4 text-right font-semibold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#E5DBCE]">
                {filteredSubscriptions.map((subscription) => (
                  <tr
                    key={subscription._id}
                    className="transition hover:bg-[#FAF6F0]"
                  >
                    <td className="px-5 py-4">
                      <p className="font-semibold text-[#34332F]">
                        {getMemberName(subscription.memberId)}
                      </p>
                      <p className="mt-1 text-xs text-[#82796F]">
                        {subscription.memberId?.memberId || "—"}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-[#5D554D]">
                      {subscription.planName ||
                        subscription.planId?.planName ||
                        "—"}
                    </td>

                    <td className="px-5 py-4 text-[#5D554D]">
                      {getBranchName(subscription)}
                    </td>

                    <td className="px-5 py-4 text-xs text-[#5D554D]">
                      <div>{formatDate(subscription.startDate)}</div>
                      <div className="mt-1 text-[#82796F]">
                        to {formatDate(subscription.endDate)}
                      </div>
                    </td>

                    <td className="px-5 py-4 font-semibold text-[#34332F]">
                      {formatCurrency(subscription.price)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClass(
                          subscription.status
                        )}`}
                      >
                        {subscription.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClass(
                          subscription.paymentStatus
                        )}`}
                      >
                        {subscription.paymentStatus}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() =>
                            handleViewSubscription(subscription)
                          }
                          title="View details"
                          className="rounded-lg border border-[#E5DBCE] p-2 text-[#76513F] hover:bg-[#F5F0E8]"
                        >
                          <Eye size={17} />
                        </button>

                        {canManageSubscriptions && canRenew(subscription) && (
                          <button
                            onClick={() =>
                              openRenewModal(subscription)
                            }
                            title="Renew membership"
                            className="rounded-lg border border-[#E5DBCE] p-2 text-[#71836B] hover:bg-[#E6EEE3]"
                          >
                            <RotateCcw size={17} />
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
            Showing {filteredSubscriptions.length} of {subscriptions.length} subscriptions
          </span>

          <button
            onClick={fetchSubscriptions}
            className="flex items-center gap-2 font-medium text-[#96563D] hover:underline"
          >
            <RefreshCw size={14} />
            Refresh
          </button>
        </div>
      </div>

      {/* Purchase / Renewal Modal */}
      {showFormModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4">
          <div className="my-auto w-full max-w-xl rounded-2xl bg-[#FFFDF9] shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E5DBCE] p-5">
              <div>
                <h2 className="text-lg font-bold text-[#34332F]">
                  {renewMode ? "Renew Membership" : "Purchase Membership"}
                </h2>
                <p className="mt-1 text-sm text-[#82796F]">
                  {renewMode
                    ? "Select the next membership plan for this member."
                    : "Select an active member and an available plan."}
                </p>
              </div>

              <button
                onClick={closeFormModal}
                className="rounded-lg p-2 text-[#82796F] hover:bg-[#F5F0E8]"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-5">
              {referenceLoading ? (
                <div className="flex items-center justify-center gap-2 py-8 text-sm text-[#82796F]">
                  <LoaderCircle size={20} className="animate-spin" />
                  Loading members and plans...
                </div>
              ) : (
                <>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-[#5D554D]">
                      Member *
                    </label>
                    <select
                      name="memberId"
                      value={form.memberId}
                      onChange={handleFormChange}
                      required
                      disabled={renewMode}
                      className="w-full rounded-xl border border-[#E5DBCE] bg-[#F5F0E8] px-3 py-3 text-sm outline-none focus:border-[#B96F50] disabled:opacity-70"
                    >
                      <option value="">Select member</option>
                      {members.map((member) => (
                        <option key={member._id} value={member._id}>
                          {getMemberName(member)} — {member.memberId}
                        </option>
                      ))}
                    </select>
                  </div>

                  {selectedMember && (
                    <div className="rounded-xl bg-[#F5F0E8] p-4 text-sm">
                      <div className="flex items-center gap-2 font-semibold text-[#34332F]">
                        <Users size={17} className="text-[#B96F50]" />
                        {getMemberName(selectedMember)}
                      </div>
                      <p className="mt-1 text-xs text-[#82796F]">
                        Member ID: {selectedMember.memberId}
                      </p>
                    </div>
                  )}

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-[#5D554D]">
                      Membership Plan *
                    </label>
                    <select
                      name="planId"
                      value={form.planId}
                      onChange={handleFormChange}
                      required
                      disabled={!form.memberId}
                      className="w-full rounded-xl border border-[#E5DBCE] bg-[#F5F0E8] px-3 py-3 text-sm outline-none focus:border-[#B96F50] disabled:opacity-60"
                    >
                      <option value="">
                        {!form.memberId
                          ? "Select a member first"
                          : availablePlans.length
                            ? "Select membership plan"
                            : "No active plans for this branch"}
                      </option>

                      {availablePlans.map((plan) => (
                        <option key={plan._id} value={plan._id}>
                          {plan.planName} — {formatCurrency(plan.price)} (
                          {plan.durationValue} {plan.durationUnit})
                        </option>
                      ))}
                    </select>
                  </div>

                  {form.planId && (
                    <div className="rounded-xl border border-[#E5DBCE] p-4">
                      {(() => {
                        const selectedPlan = availablePlans.find(
                          (plan) => plan._id === form.planId
                        );

                        if (!selectedPlan) return null;

                        return (
                          <>
                            <p className="font-semibold text-[#34332F]">
                              {selectedPlan.planName}
                            </p>
                            <p className="mt-2 text-xl font-bold text-[#B96F50]">
                              {formatCurrency(selectedPlan.price)}
                            </p>
                            <p className="mt-1 text-xs text-[#82796F]">
                              Duration: {selectedPlan.durationValue}{" "}
                              {selectedPlan.durationUnit}
                            </p>
                          </>
                        );
                      })()}
                    </div>
                  )}

                  <p className="rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                    The subscription will be created with payment status
                    pending. Record the payment separately through the
                    Payments module.
                  </p>

                  {members.length === 0 && (
                    <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
                      No active members are available.
                    </p>
                  )}

                  <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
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
                        referenceLoading ||
                        !form.memberId ||
                        !form.planId
                      }
                      className="flex items-center justify-center gap-2 rounded-xl bg-[#B96F50] px-5 py-3 text-sm font-semibold text-white hover:bg-[#96563D] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {submitting && (
                        <LoaderCircle
                          size={17}
                          className="animate-spin"
                        />
                      )}
                      {submitting
                        ? "Processing..."
                        : renewMode
                          ? "Create Renewal"
                          : "Purchase Membership"}
                    </button>
                  </div>
                </>
              )}
            </form>
          </div>
        </div>
      )}

      {/* Subscription Details Modal */}
      {showViewModal && selectedSubscription && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4">
          <div className="my-auto w-full max-w-xl rounded-2xl bg-[#FFFDF9] shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E5DBCE] p-5">
              <div>
                <h2 className="text-lg font-bold text-[#34332F]">
                  Subscription Details
                </h2>
                <p className="mt-1 text-sm text-[#82796F]">
                  Complete membership record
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
                <p className="text-xs text-[#82796F]">Membership Plan</p>
                <h3 className="mt-1 text-lg font-bold text-[#34332F]">
                  {selectedSubscription.planName ||
                    selectedSubscription.planId?.planName ||
                    "Membership"}
                </h3>
                <p className="mt-2 text-2xl font-bold text-[#B96F50]">
                  {formatCurrency(selectedSubscription.price)}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-[#82796F]">Member</p>
                  <p className="mt-1 font-semibold text-[#34332F]">
                    {getMemberName(selectedSubscription.memberId)}
                  </p>
                  <p className="mt-1 text-xs text-[#82796F]">
                    {selectedSubscription.memberId?.memberId || "—"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-[#82796F]">Phone</p>
                  <p className="mt-1 font-semibold text-[#34332F]">
                    {selectedSubscription.memberId?.phone || "—"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-[#82796F]">Start Date</p>
                  <p className="mt-1 font-semibold text-[#34332F]">
                    {formatDate(selectedSubscription.startDate)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-[#82796F]">End Date</p>
                  <p className="mt-1 font-semibold text-[#34332F]">
                    {formatDate(selectedSubscription.endDate)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-[#82796F]">Subscription Status</p>
                  <span
                    className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${statusClass(
                      selectedSubscription.status
                    )}`}
                  >
                    {selectedSubscription.status}
                  </span>
                </div>

                <div>
                  <p className="text-xs text-[#82796F]">Payment Status</p>
                  <span
                    className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${statusClass(
                      selectedSubscription.paymentStatus
                    )}`}
                  >
                    {selectedSubscription.paymentStatus}
                  </span>
                </div>

                <div>
                  <p className="text-xs text-[#82796F]">Payment Method</p>
                  <p className="mt-1 font-semibold capitalize text-[#34332F]">
                    {selectedSubscription.paymentMethod?.replace(
                      "_",
                      " "
                    ) || "Not recorded"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-[#82796F]">Payment Reference</p>
                  <p className="mt-1 font-semibold text-[#34332F]">
                    {selectedSubscription.paymentReference || "—"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-[#82796F]">Paid At</p>
                  <p className="mt-1 font-semibold text-[#34332F]">
                    {formatDate(selectedSubscription.paidAt)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-[#82796F]">Created By</p>
                  <p className="mt-1 font-semibold text-[#34332F]">
                    {selectedSubscription.createdBy?.name || "—"}
                  </p>
                </div>
              </div>

              {selectedSubscription.previousSubscriptionId && (
                <div className="rounded-lg bg-[#F5F0E8] p-3 text-xs text-[#5D554D]">
                  This subscription is linked to a previous membership
                  renewal.
                </div>
              )}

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

export default Subscriptions;
