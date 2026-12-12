import { useEffect, useState } from "react";
import api from "../../services/api";
import {
  AlertBanner,
  EmptyState,
  PageHeader,
  Pagination,
  Spinner,
  StatusBadge,
} from "../../components/CommonUI";
import {
  formatAddress,
  formatCurrency,
  formatDate,
  formatDateTime,
  toDateInput,
} from "../../utils/format";

const useMemberResource = (path, key) => {
  const [records, setRecords] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async (selectedPage = 1) => {
    try {
      setLoading(true);
      setError("");
      const response = await api.get(path, {
        params: { page: selectedPage, limit: 20 },
      });
      setRecords(response.data[key] || []);
      setPagination(response.data.pagination || null);
      setPage(selectedPage);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load your records.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(1);
  }, [path]);

  return { records, pagination, page, loading, error, setError, load };
};

export const MemberDashboard = () => {
  const [profile, setProfile] = useState(null);
  const [subscriptions, setSubscriptions] = useState([]);
  const [payments, setPayments] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError("");
        const [profileRes, subscriptionRes, paymentRes, attendanceRes] =
          await Promise.all([
            api.get("/member-portal/me/profile"),
            api.get("/member-portal/me/subscriptions"),
            api.get("/member-portal/me/payments", { params: { limit: 5 } }),
            api.get("/member-portal/me/attendance", { params: { limit: 5 } }),
          ]);
        setProfile(profileRes.data.member || null);
        setSubscriptions(subscriptionRes.data.subscriptions || []);
        setPayments(paymentRes.data.payments || []);
        setAttendance(attendanceRes.data.attendance || []);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load your dashboard.");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const current =
    subscriptions.find(
      (item) => item.status === "active" || item.status === "scheduled"
    ) || subscriptions[0];

  if (loading) return <Spinner label="Loading your membership..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Hello, ${profile?.firstName || "Member"}`}
        description="Your membership, recent payments and recent check-ins."
      />
      <AlertBanner type="error" message={error} onClose={() => setError("")} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-5">
          <p className="text-sm text-[#82796F]">Membership status</p>
          <div className="mt-3">
            <StatusBadge status={current?.status || profile?.status || "inactive"} />
          </div>
        </div>
        <div className="rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-5">
          <p className="text-sm text-[#82796F]">Current plan</p>
          <p className="mt-3 text-lg font-bold text-[#34332F]">
            {current?.planName || "No plan"}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-5">
          <p className="text-sm text-[#82796F]">Starts</p>
          <p className="mt-3 text-lg font-bold text-[#34332F]">
            {formatDate(current?.startDate)}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-5">
          <p className="text-sm text-[#82796F]">Expires</p>
          <p className="mt-3 text-lg font-bold text-[#34332F]">
            {formatDate(current?.endDate)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-5">
          <h2 className="font-semibold text-[#34332F]">Recent payments</h2>
          {payments.length === 0 ? (
            <p className="mt-3 text-sm text-[#82796F]">No payments yet.</p>
          ) : (
            <ul className="mt-3 space-y-2 text-sm">
              {payments.map((payment) => (
                <li key={payment._id} className="flex items-center justify-between gap-3">
                  <span>{payment.receiptNumber}</span>
                  <span className="font-semibold">{formatCurrency(payment.amount)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-5">
          <h2 className="font-semibold text-[#34332F]">Recent attendance</h2>
          {attendance.length === 0 ? (
            <p className="mt-3 text-sm text-[#82796F]">No check-ins yet.</p>
          ) : (
            <ul className="mt-3 space-y-2 text-sm">
              {attendance.map((record) => (
                <li key={record._id}>{formatDateTime(record.entryAt)}</li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
};

export const MemberProfile = () => {
  const [member, setMember] = useState(null);
  const [form, setForm] = useState({
    lastName: "",
    phone: "",
    gender: "",
    dateOfBirth: "",
    emergencyName: "",
    emergencyPhone: "",
    emergencyRelation: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const applyMember = (record) => {
    setMember(record);
    setForm({
      lastName: record?.lastName || "",
      phone: record?.phone || "",
      gender: record?.gender || "",
      dateOfBirth: toDateInput(record?.dateOfBirth),
      emergencyName: record?.emergencyContact?.name || "",
      emergencyPhone: record?.emergencyContact?.phone || "",
      emergencyRelation: record?.emergencyContact?.relation || "",
    });
  };

  useEffect(() => {
    api
      .get("/member-portal/me/profile")
      .then((response) => applyMember(response.data.member))
      .catch((err) =>
        setError(err.response?.data?.message || "Unable to load your profile.")
      )
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setSaving(true);
      setError("");
      setSuccess("");
      const response = await api.patch("/member-portal/me/profile", {
        lastName: form.lastName.trim(),
        phone: form.phone.trim(),
        gender: form.gender,
        dateOfBirth: form.dateOfBirth,
        emergencyContact: {
          name: form.emergencyName.trim(),
          phone: form.emergencyPhone.trim(),
          relation: form.emergencyRelation.trim(),
        },
      });
      applyMember(response.data.member);
      setSuccess(response.data.message || "Profile updated.");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update your profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner label="Loading profile..." />;
  if (!member) {
    return (
      <EmptyState
        title="Profile not linked"
        description={error || "This login is not linked to a member record."}
      />
    );
  }

  const inputClass =
    "mt-1 w-full rounded-xl border border-[#E5DBCE] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#B96F50]";

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${member.firstName} ${member.lastName || ""}`.trim()}
        description={`Member ID ${member.memberId || "—"}`}
        actions={<StatusBadge status={member.status} />}
      />
      <AlertBanner type="error" message={error} onClose={() => setError("")} />
      <AlertBanner type="success" message={success} onClose={() => setSuccess("")} />

      <div className="rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-5 text-sm text-[#625A52]">
        Email on file: {member.email || "Not provided"}. Name and email changes
        are handled by your branch.
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-5 sm:grid-cols-2">
        <label className="text-sm font-medium text-[#34332F]">
          Last name
          <input name="lastName" value={form.lastName} onChange={handleChange} className={inputClass} />
        </label>
        <label className="text-sm font-medium text-[#34332F]">
          Phone
          <input name="phone" value={form.phone} onChange={handleChange} required className={inputClass} />
        </label>
        <label className="text-sm font-medium text-[#34332F]">
          Gender
          <select name="gender" value={form.gender} onChange={handleChange} className={inputClass}>
            <option value="">Not specified</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </label>
        <label className="text-sm font-medium text-[#34332F]">
          Date of birth
          <input type="date" name="dateOfBirth" value={form.dateOfBirth} onChange={handleChange} className={inputClass} />
        </label>
        <label className="text-sm font-medium text-[#34332F]">
          Emergency contact
          <input name="emergencyName" value={form.emergencyName} onChange={handleChange} className={inputClass} />
        </label>
        <label className="text-sm font-medium text-[#34332F]">
          Emergency phone
          <input name="emergencyPhone" value={form.emergencyPhone} onChange={handleChange} className={inputClass} />
        </label>
        <label className="text-sm font-medium text-[#34332F] sm:col-span-2">
          Relation
          <input name="emergencyRelation" value={form.emergencyRelation} onChange={handleChange} className={inputClass} />
        </label>
        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-[#B96F50] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#96563D] disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save profile"}
          </button>
        </div>
      </form>
    </div>
  );
};

export const MemberMembership = () => {
  const { records, loading, error, setError } = useMemberResource(
    "/member-portal/me/subscriptions",
    "subscriptions"
  );

  if (loading) return <Spinner label="Loading membership..." />;

  const current =
    records.find((item) => item.status === "active" || item.status === "scheduled") ||
    null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="My membership"
        description="Current plan, duration, status and subscription history."
      />
      <AlertBanner type="error" message={error} onClose={() => setError("")} />
      {!current && records.length === 0 ? (
        <EmptyState title="No membership yet" description="Your branch will assign a plan when you join." />
      ) : (
        <>
          {current && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-5">
                <p className="text-sm text-[#82796F]">Plan</p>
                <p className="mt-2 font-bold">{current.planName}</p>
              </div>
              <div className="rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-5">
                <p className="text-sm text-[#82796F]">Duration</p>
                <p className="mt-2 font-bold">
                  {formatDate(current.startDate)} – {formatDate(current.endDate)}
                </p>
              </div>
              <div className="rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-5">
                <p className="text-sm text-[#82796F]">Status</p>
                <div className="mt-2"><StatusBadge status={current.status} /></div>
              </div>
              <div className="rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-5">
                <p className="text-sm text-[#82796F]">Payment</p>
                <div className="mt-2"><StatusBadge status={current.paymentStatus} /></div>
              </div>
            </div>
          )}
          <div className="overflow-hidden rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9]">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-[#F5F0E8] text-[#625A52]">
                <tr>
                  <th className="px-4 py-3 font-medium">Plan</th>
                  <th className="px-4 py-3 font-medium">Price</th>
                  <th className="px-4 py-3 font-medium">Start</th>
                  <th className="px-4 py-3 font-medium">End</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {records.map((item) => (
                  <tr key={item._id} className="border-t border-[#E5DBCE]">
                    <td className="px-4 py-3">{item.planName}</td>
                    <td className="px-4 py-3">{formatCurrency(item.price)}</td>
                    <td className="px-4 py-3">{formatDate(item.startDate)}</td>
                    <td className="px-4 py-3">{formatDate(item.endDate)}</td>
                    <td className="px-4 py-3"><StatusBadge status={item.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export const MemberPayments = () => {
  const { records, pagination, page, loading, error, setError, load } =
    useMemberResource("/member-portal/me/payments", "payments");
  const [selected, setSelected] = useState(null);

  if (loading && records.length === 0) return <Spinner label="Loading payments..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="My payments"
        description="Payment history, receipt details and amounts."
      />
      <AlertBanner type="error" message={error} onClose={() => setError("")} />
      {records.length === 0 ? (
        <EmptyState title="No payments yet" description="Receipts appear here after your branch records a payment." />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9]">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-[#F5F0E8] text-[#625A52]">
              <tr>
                <th className="px-4 py-3 font-medium">Receipt</th>
                <th className="px-4 py-3 font-medium">Amount</th>
                <th className="px-4 py-3 font-medium">Method</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Paid</th>
              </tr>
            </thead>
            <tbody>
              {records.map((payment) => (
                <tr
                  key={payment._id}
                  onClick={() => setSelected(payment)}
                  className="cursor-pointer border-t border-[#E5DBCE] hover:bg-[#F5F0E8]"
                >
                  <td className="px-4 py-3">{payment.receiptNumber}</td>
                  <td className="px-4 py-3">{formatCurrency(payment.amount)}</td>
                  <td className="px-4 py-3 capitalize">{String(payment.paymentMethod || "").replace(/_/g, " ")}</td>
                  <td className="px-4 py-3"><StatusBadge status={payment.status} /></td>
                  <td className="px-4 py-3">{formatDateTime(payment.paidAt || payment.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination
            page={pagination?.page || page}
            totalPages={pagination?.totalPages}
            total={pagination?.total}
            onPageChange={load}
            loading={loading}
          />
        </div>
      )}

      {selected && (
        <div className="rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-5">
          <h2 className="font-semibold text-[#34332F]">Receipt {selected.receiptNumber}</h2>
          <dl className="mt-3 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
            <div><dt className="text-[#82796F]">Amount</dt><dd className="font-semibold">{formatCurrency(selected.amount)}</dd></div>
            <div><dt className="text-[#82796F]">Method</dt><dd className="capitalize">{String(selected.paymentMethod || "").replace(/_/g, " ")}</dd></div>
            <div><dt className="text-[#82796F]">Plan</dt><dd>{selected.subscriptionId?.planName || "—"}</dd></div>
            <div><dt className="text-[#82796F]">Reference</dt><dd>{selected.transactionReference || "—"}</dd></div>
            <div className="sm:col-span-2"><dt className="text-[#82796F]">Notes</dt><dd>{selected.notes || "—"}</dd></div>
          </dl>
        </div>
      )}
    </div>
  );
};

export const MemberAttendance = () => {
  const { records, pagination, page, loading, error, setError, load } =
    useMemberResource("/member-portal/me/attendance", "attendance");

  if (loading && records.length === 0) return <Spinner label="Loading attendance..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="My attendance"
        description="Check-in dates and attendance records."
      />
      <AlertBanner type="error" message={error} onClose={() => setError("")} />
      {records.length === 0 ? (
        <EmptyState title="No attendance yet" description="Your check-ins will show up after you visit the gym." />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9]">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-[#F5F0E8] text-[#625A52]">
              <tr>
                <th className="px-4 py-3 font-medium">Check-in</th>
                <th className="px-4 py-3 font-medium">Source</th>
                <th className="px-4 py-3 font-medium">Notes</th>
              </tr>
            </thead>
            <tbody>
              {records.map((record) => (
                <tr key={record._id} className="border-t border-[#E5DBCE]">
                  <td className="px-4 py-3">{formatDateTime(record.entryAt)}</td>
                  <td className="px-4 py-3 capitalize">{record.source || "—"}</td>
                  <td className="px-4 py-3">{record.notes || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination
            page={pagination?.page || page}
            totalPages={pagination?.totalPages}
            total={pagination?.total}
            onPageChange={load}
            loading={loading}
          />
        </div>
      )}
    </div>
  );
};

export const MemberBranch = () => {
  const [branch, setBranch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/member-portal/me/profile")
      .then((response) => setBranch(response.data.member?.branchId || null))
      .catch((err) =>
        setError(err.response?.data?.message || "Unable to load your branch.")
      )
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner label="Loading branch..." />;

  return (
    <div className="space-y-6">
      <PageHeader title="My branch" description="The gym location assigned to your membership." />
      <AlertBanner type="error" message={error} onClose={() => setError("")} />
      {!branch || typeof branch !== "object" ? (
        <EmptyState title="Branch not available" description="Your membership is not linked to a branch yet." />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {[
            ["Branch", branch.name],
            ["Code", branch.branchCode],
            ["Phone", branch.phone || "—"],
            ["Email", branch.email || "—"],
            ["Address", formatAddress(branch.address)],
          ].map(([label, value]) => (
            <div key={label} className="rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-5">
              <p className="text-sm text-[#82796F]">{label}</p>
              <p className="mt-2 font-semibold text-[#34332F]">{value || "—"}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
