
import { useEffect, useMemo, useState } from "react";
import {
  CreditCard,
  Search,
  RefreshCw,
  Eye,
  Plus,
  X,
  CheckCircle,
  Clock,
  Receipt,
  LoaderCircle,
  IndianRupee,
} from "lucide-react";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

const paymentMethods = [
  { value: "cash", label: "Cash" },
  { value: "upi", label: "UPI" },
  { value: "card", label: "Card" },
  { value: "bank_transfer", label: "Bank Transfer" },
  { value: "other", label: "Other" },
];

const initialForm = {
  subscriptionId: "",
  paymentMethod: "cash",
  transactionReference: "",
  notes: "",
  status: "completed",
};

const formatCurrency = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN")}`;

const formatDate = (date) =>
  date
    ? new Date(date).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";

const getMemberName = (member) =>
  `${member?.firstName || ""} ${member?.lastName || ""}`.trim() ||
  "Unknown Member";

const getId = (value) =>
  typeof value === "object" && value !== null
    ? value._id || value.id
    : value;

const paymentStatusClass = (status) => {
  if (status === "completed") {
    return "bg-[#E6EEE3] text-[#526B4D]";
  }

  if (status === "failed") {
    return "bg-red-50 text-red-700";
  }

  return "bg-gray-100 text-gray-600";
};

const Payments = () => {
  const { user } = useAuth();
  const isSuperAdmin = user?.role === "super_admin";
  const canRecordPayments = ["super_admin", "branch_manager", "receptionist"].includes(
    user?.role
  );
  const [payments, setPayments] = useState([]);
  const [pendingSubscriptions, setPendingSubscriptions] = useState([]);
  const [branches, setBranches] = useState([]);

  const [loading, setLoading] = useState(true);
  const [referenceLoading, setReferenceLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [branchFilter, setBranchFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);

  const [selectedPayment, setSelectedPayment] = useState(null);
  const [form, setForm] = useState(initialForm);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/payments", {
        params: {
          branchId: branchFilter || undefined,
          status: statusFilter || undefined,
        },
      });

      setPayments(response.data.payments || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load payment records."
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchReferences = async () => {
    try {
      setReferenceLoading(true);

      const [subscriptionResponse, branchResponse] = await Promise.all([
        api.get("/subscriptions", {
          params: { paymentStatus: "pending" },
        }),
        isSuperAdmin ? api.get("/branches") : Promise.resolve({ data: { branches: [] } }),
      ]);

      const subscriptions =
        subscriptionResponse.data.subscriptions || [];

      setPendingSubscriptions(
        subscriptions.filter((subscription) =>
          ["active", "scheduled"].includes(subscription.status)
        )
      );

      setBranches(
        (branchResponse.data.branches || []).filter(
          (branch) => branch.status === "active"
        )
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load pending subscriptions."
      );
    } finally {
      setReferenceLoading(false);
    }
  };

  useEffect(() => {
    fetchReferences();
  }, []);

  useEffect(() => {
    fetchPayments();
  }, [branchFilter, statusFilter]);

  const filteredPayments = useMemo(() => {
    const value = search.toLowerCase().trim();

    if (!value) return payments;

    return payments.filter((payment) => {
      const memberName = getMemberName(payment.memberId);
      const memberCode = payment.memberId?.memberId || "";
      const receiptNumber = payment.receiptNumber || "";
      const planName = payment.subscriptionId?.planName || "";

      return (
        memberName.toLowerCase().includes(value) ||
        memberCode.toLowerCase().includes(value) ||
        receiptNumber.toLowerCase().includes(value) ||
        planName.toLowerCase().includes(value)
      );
    });
  }, [payments, search]);

  const completedPayments = payments.filter(
    (payment) => payment.status === "completed"
  );

  const failedPayments = payments.filter(
    (payment) => payment.status === "failed"
  );

  const totalCollected = completedPayments.reduce(
    (total, payment) => total + Number(payment.amount || 0),
    0
  );

  const selectedSubscription = pendingSubscriptions.find(
    (subscription) => subscription._id === form.subscriptionId
  );

  const openPaymentForm = () => {
    setError("");
    setSuccess("");
    setForm(initialForm);
    setShowForm(true);
  };

  const closePaymentForm = () => {
    setShowForm(false);
    setForm(initialForm);
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleRecordPayment = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!form.subscriptionId || !form.paymentMethod) {
      setError("Please select a subscription and payment method.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await api.post("/payments", {
        subscriptionId: form.subscriptionId,
        paymentMethod: form.paymentMethod,
        transactionReference: form.transactionReference,
        notes: form.notes,
        status: form.status,
      });

      setSuccess(
        response.data.message || "Payment recorded successfully."
      );

      closePaymentForm();

      await Promise.all([
        fetchPayments(),
        fetchReferences(),
      ]);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to record payment."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleViewReceipt = async (payment) => {
    try {
      setError("");

      const response = await api.get(`/payments/${payment._id}`);

      setSelectedPayment(response.data.payment);
      setShowReceipt(true);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load payment receipt."
      );
    }
  };

  const getBranchName = (payment) => {
    const branchId = getId(payment.branchId);

    return (
      branches.find((branch) => branch._id === branchId)?.name ||
      "—"
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#34332F]">
            Payments Management
          </h1>
          <p className="mt-1 text-sm text-[#82796F]">
            Record payments, monitor collections and view receipts.
          </p>
        </div>

        {canRecordPayments && (
          <button
            onClick={openPaymentForm}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#B96F50] px-5 py-3 text-sm font-semibold text-white hover:bg-[#96563D]"
          >
            <Plus size={18} />
            Record Payment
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

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#82796F]">Total Payments</p>
            <Receipt size={21} className="text-[#B96F50]" />
          </div>
          <p className="mt-3 text-3xl font-bold text-[#34332F]">
            {payments.length}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#82796F]">Total Collected</p>
            <IndianRupee size={21} className="text-[#71836B]" />
          </div>
          <p className="mt-3 text-2xl font-bold text-[#71836B]">
            {formatCurrency(totalCollected)}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#82796F]">Completed</p>
            <CheckCircle size={21} className="text-[#71836B]" />
          </div>
          <p className="mt-3 text-3xl font-bold text-[#71836B]">
            {completedPayments.length}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#82796F]">Failed Payments</p>
            <Clock size={21} className="text-red-600" />
          </div>
          <p className="mt-3 text-3xl font-bold text-red-600">
            {failedPayments.length}
          </p>
        </div>
      </div>

      {/* Payment History */}
      <div className="overflow-hidden rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9]">
        <div className="space-y-4 border-b border-[#E5DBCE] p-5">
          <div>
            <h2 className="font-semibold text-[#34332F]">
              Payment History
            </h2>
            <p className="mt-1 text-sm text-[#82796F]">
              View all recorded payment transactions and receipts.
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
                placeholder="Search receipt or member..."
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
              <option value="">All Payment Status</option>
              <option value="completed">Completed</option>
              <option value="failed">Failed</option>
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
            Loading payment history...
          </div>
        ) : filteredPayments.length === 0 ? (
          <div className="p-12 text-center">
            <CreditCard
              size={36}
              className="mx-auto mb-3 text-[#B9AA98]"
            />
            <p className="font-medium text-[#34332F]">
              No payment records found
            </p>
            <p className="mt-1 text-sm text-[#82796F]">
              Record a payment or change your filters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px] text-left text-sm">
              <thead className="bg-[#F5F0E8] text-[#82796F]">
                <tr>
                  <th className="px-5 py-4 font-semibold">Receipt Number</th>
                  <th className="px-5 py-4 font-semibold">Member</th>
                  <th className="px-5 py-4 font-semibold">Plan</th>
                  <th className="px-5 py-4 font-semibold">Amount</th>
                  <th className="px-5 py-4 font-semibold">Method</th>
                  <th className="px-5 py-4 font-semibold">Date</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                  <th className="px-5 py-4 text-right font-semibold">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#E5DBCE]">
                {filteredPayments.map((payment) => (
                  <tr
                    key={payment._id}
                    className="transition hover:bg-[#FAF6F0]"
                  >
                    <td className="px-5 py-4">
                      <p className="font-semibold text-[#76513F]">
                        {payment.receiptNumber}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-semibold text-[#34332F]">
                        {getMemberName(payment.memberId)}
                      </p>
                      <p className="mt-1 text-xs text-[#82796F]">
                        {payment.memberId?.memberId || "—"}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-[#5D554D]">
                      {payment.subscriptionId?.planName || "—"}
                    </td>

                    <td className="px-5 py-4 font-semibold text-[#34332F]">
                      {formatCurrency(payment.amount)}
                    </td>

                    <td className="px-5 py-4 capitalize text-[#5D554D]">
                      {payment.paymentMethod?.replace("_", " ") || "—"}
                    </td>

                    <td className="px-5 py-4 text-xs text-[#5D554D]">
                      {formatDate(payment.paidAt || payment.createdAt)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${paymentStatusClass(
                          payment.status
                        )}`}
                      >
                        {payment.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end">
                        <button
                          onClick={() => handleViewReceipt(payment)}
                          title="View receipt"
                          className="rounded-lg border border-[#E5DBCE] p-2 text-[#76513F] hover:bg-[#F5F0E8]"
                        >
                          <Eye size={17} />
                        </button>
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
            Showing {filteredPayments.length} of {payments.length} payments
          </span>

          <button
            onClick={fetchPayments}
            className="flex items-center gap-2 font-medium text-[#96563D] hover:underline"
          >
            <RefreshCw size={14} />
            Refresh
          </button>
        </div>
      </div>

      {/* Record Payment Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4">
          <div className="my-auto w-full max-w-xl rounded-2xl bg-[#FFFDF9] shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E5DBCE] p-5">
              <div>
                <h2 className="text-lg font-bold text-[#34332F]">
                  Record Payment
                </h2>
                <p className="mt-1 text-sm text-[#82796F]">
                  Record payment for a pending membership.
                </p>
              </div>

              <button
                onClick={closePaymentForm}
                className="rounded-lg p-2 text-[#82796F] hover:bg-[#F5F0E8]"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={handleRecordPayment}
              className="space-y-5 p-5"
            >
              {referenceLoading ? (
                <div className="flex items-center justify-center gap-2 py-8 text-sm text-[#82796F]">
                  <LoaderCircle size={20} className="animate-spin" />
                  Loading pending subscriptions...
                </div>
              ) : (
                <>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-[#5D554D]">
                      Pending Subscription *
                    </label>

                    <select
                      name="subscriptionId"
                      value={form.subscriptionId}
                      onChange={handleFormChange}
                      required
                      className="w-full rounded-xl border border-[#E5DBCE] bg-[#F5F0E8] px-3 py-3 text-sm outline-none focus:border-[#B96F50]"
                    >
                      <option value="">Select subscription</option>

                      {pendingSubscriptions.map((subscription) => (
                        <option
                          key={subscription._id}
                          value={subscription._id}
                        >
                          {getMemberName(subscription.memberId)} —{" "}
                          {subscription.planName} —{" "}
                          {formatCurrency(subscription.price)}
                        </option>
                      ))}
                    </select>

                    {pendingSubscriptions.length === 0 && (
                      <p className="mt-2 text-xs text-amber-700">
                        No pending subscriptions are currently available.
                      </p>
                    )}
                  </div>

                  {selectedSubscription && (
                    <div className="rounded-xl bg-[#F5F0E8] p-4">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="font-semibold text-[#34332F]">
                            {selectedSubscription.planName}
                          </p>
                          <p className="mt-1 text-xs text-[#82796F]">
                            {getMemberName(selectedSubscription.memberId)}
                          </p>
                        </div>

                        <p className="text-xl font-bold text-[#B96F50]">
                          {formatCurrency(selectedSubscription.price)}
                        </p>
                      </div>

                      <p className="mt-3 text-xs text-[#82796F]">
                        Membership period:{" "}
                        {new Date(
                          selectedSubscription.startDate
                        ).toLocaleDateString("en-IN")}{" "}
                        to{" "}
                        {new Date(
                          selectedSubscription.endDate
                        ).toLocaleDateString("en-IN")}
                      </p>
                    </div>
                  )}

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-[#5D554D]">
                      Payment Method *
                    </label>

                    <select
                      name="paymentMethod"
                      value={form.paymentMethod}
                      onChange={handleFormChange}
                      required
                      className="w-full rounded-xl border border-[#E5DBCE] bg-[#F5F0E8] px-3 py-3 text-sm outline-none focus:border-[#B96F50]"
                    >
                      {paymentMethods.map((method) => (
                        <option key={method.value} value={method.value}>
                          {method.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-[#5D554D]">
                      Transaction Reference
                    </label>

                    <input
                      name="transactionReference"
                      value={form.transactionReference}
                      onChange={handleFormChange}
                      placeholder="Enter UPI transaction ID or reference"
                      className="w-full rounded-xl border border-[#E5DBCE] bg-[#F5F0E8] px-3 py-3 text-sm outline-none focus:border-[#B96F50]"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-[#5D554D]">
                      Payment Status *
                    </label>

                    <select
                      name="status"
                      value={form.status}
                      onChange={handleFormChange}
                      required
                      className="w-full rounded-xl border border-[#E5DBCE] bg-[#F5F0E8] px-3 py-3 text-sm outline-none focus:border-[#B96F50]"
                    >
                      <option value="completed">Completed</option>
                      <option value="failed">Failed</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-[#5D554D]">
                      Notes
                    </label>

                    <textarea
                      name="notes"
                      value={form.notes}
                      onChange={handleFormChange}
                      rows={3}
                      placeholder="Optional payment notes..."
                      className="w-full resize-none rounded-xl border border-[#E5DBCE] bg-[#F5F0E8] px-3 py-3 text-sm outline-none focus:border-[#B96F50]"
                    />
                  </div>

                  <div className="rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                    Only record a payment as completed after confirming
                    that the payment was actually received. A failed
                    payment will leave the subscription unpaid.
                  </div>

                  <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                    <button
                      type="button"
                      onClick={closePaymentForm}
                      className="rounded-xl border border-[#E5DBCE] px-5 py-3 text-sm font-semibold text-[#5D554D] hover:bg-[#F5F0E8]"
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={
                        submitting ||
                        referenceLoading ||
                        !form.subscriptionId
                      }
                      className="flex items-center justify-center gap-2 rounded-xl bg-[#B96F50] px-5 py-3 text-sm font-semibold text-white hover:bg-[#96563D] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {submitting && (
                        <LoaderCircle
                          size={17}
                          className="animate-spin"
                        />
                      )}
                      {submitting ? "Recording..." : "Record Payment"}
                    </button>
                  </div>
                </>
              )}
            </form>
          </div>
        </div>
      )}

      {/* Receipt Details Modal */}
      {showReceipt && selectedPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4">
          <div className="my-auto w-full max-w-lg rounded-2xl bg-[#FFFDF9] shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E5DBCE] p-5">
              <div>
                <h2 className="text-lg font-bold text-[#34332F]">
                  Payment Receipt
                </h2>
                <p className="mt-1 text-sm text-[#82796F]">
                  Transaction details
                </p>
              </div>

              <button
                onClick={() => setShowReceipt(false)}
                className="rounded-lg p-2 text-[#82796F] hover:bg-[#F5F0E8]"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              <div className="rounded-xl bg-[#F5F0E8] p-5 text-center">
                <Receipt
                  size={30}
                  className="mx-auto text-[#B96F50]"
                />

                <p className="mt-3 text-xs text-[#82796F]">
                  RECEIPT NUMBER
                </p>

                <p className="mt-1 break-all font-bold text-[#34332F]">
                  {selectedPayment.receiptNumber}
                </p>

                <p className="mt-4 text-3xl font-bold text-[#B96F50]">
                  {formatCurrency(selectedPayment.amount)}
                </p>

                <span
                  className={`mt-3 inline-block rounded-full px-3 py-1 text-xs font-semibold ${paymentStatusClass(
                    selectedPayment.status
                  )}`}
                >
                  {selectedPayment.status}
                </span>
              </div>

              <div className="space-y-4 text-sm">
                <div className="flex justify-between gap-4">
                  <span className="text-[#82796F]">Member</span>
                  <span className="text-right font-semibold text-[#34332F]">
                    {getMemberName(selectedPayment.memberId)}
                  </span>
                </div>

                <div className="flex justify-between gap-4">
                  <span className="text-[#82796F]">Member ID</span>
                  <span className="font-semibold text-[#34332F]">
                    {selectedPayment.memberId?.memberId || "—"}
                  </span>
                </div>

                <div className="flex justify-between gap-4">
                  <span className="text-[#82796F]">Phone</span>
                  <span className="font-semibold text-[#34332F]">
                    {selectedPayment.memberId?.phone || "—"}
                  </span>
                </div>

                <div className="flex justify-between gap-4">
                  <span className="text-[#82796F]">Email</span>
                  <span className="break-all text-right font-semibold text-[#34332F]">
                    {selectedPayment.memberId?.email || "—"}
                  </span>
                </div>

                <div className="flex justify-between gap-4">
                  <span className="text-[#82796F]">Membership Plan</span>
                  <span className="text-right font-semibold text-[#34332F]">
                    {selectedPayment.subscriptionId?.planName || "—"}
                  </span>
                </div>

                <div className="flex justify-between gap-4">
                  <span className="text-[#82796F]">Payment Method</span>
                  <span className="font-semibold capitalize text-[#34332F]">
                    {selectedPayment.paymentMethod?.replace(
                      "_",
                      " "
                    ) || "—"}
                  </span>
                </div>

                <div className="flex justify-between gap-4">
                  <span className="text-[#82796F]">Transaction Reference</span>
                  <span className="break-all text-right font-semibold text-[#34332F]">
                    {selectedPayment.transactionReference || "—"}
                  </span>
                </div>

                <div className="flex justify-between gap-4">
                  <span className="text-[#82796F]">Received By</span>
                  <span className="text-right font-semibold text-[#34332F]">
                    {selectedPayment.receivedBy?.name || "—"}
                  </span>
                </div>

                <div className="flex justify-between gap-4">
                  <span className="text-[#82796F]">Payment Date</span>
                  <span className="text-right font-semibold text-[#34332F]">
                    {formatDate(
                      selectedPayment.paidAt ||
                        selectedPayment.createdAt
                    )}
                  </span>
                </div>

                {selectedPayment.notes && (
                  <div className="border-t border-[#E5DBCE] pt-3">
                    <p className="text-[#82796F]">Notes</p>
                    <p className="mt-1 text-[#34332F]">
                      {selectedPayment.notes}
                    </p>
                  </div>
                )}
              </div>

              <button
                onClick={() => setShowReceipt(false)}
                className="w-full rounded-xl bg-[#B96F50] py-3 text-sm font-semibold text-white hover:bg-[#96563D]"
              >
                Close Receipt
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Payments;
