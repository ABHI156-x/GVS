
import { useEffect, useState } from "react";
import {
  ClipboardCheck,
  Users,
  CalendarDays,
  Plus,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from "lucide-react";

import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import AttendanceFilters from "../../components/attendance/AttendanceFilters";
import AttendanceTable from "../../components/attendance/AttendanceTable";
import RecordAttendanceModal from "../../components/attendance/RecordAttendanceModal";
import MemberAttendanceModal from "../../components/attendance/MemberAttendanceModal";

const Attendance = () => {
  const { user } = useAuth();
  const canRecord = ["super_admin", "branch_manager", "receptionist"].includes(
    user?.role
  );
  const isSuperAdmin = user?.role === "super_admin";
  const [attendance, setAttendance] = useState([]);
  const [members, setMembers] = useState([]);
  const [branches, setBranches] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [branchId, setBranchId] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [showRecordModal, setShowRecordModal] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);

  const fetchAttendance = async () => {
    try {
      setLoading(true);
      setError("");

      const params = {
        page,
        limit: 20,
      };

      if (branchId) params.branchId = branchId;
      if (from) params.from = from;
      if (to) params.to = to;

      const response = await api.get("/attendance", { params });

      setAttendance(response.data.attendance || []);
      setTotal(response.data.total || 0);
      setTotalPages(response.data.totalPages || 1);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load attendance records."
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchReferences = async () => {
    try {
      const [memberResponse, branchResponse] = await Promise.all([
        api.get("/members", { params: { limit: 100, page: 1 } }),
        isSuperAdmin ? api.get("/branches") : Promise.resolve({ data: { branches: [] } }),
      ]);

      setMembers(memberResponse.data.members || []);
      setBranches(branchResponse.data.branches || []);
    } catch (err) {
      console.error("Failed to load attendance references:", err);
    }
  };

  useEffect(() => {
    fetchReferences();
  }, []);

  useEffect(() => {
    fetchAttendance();
  }, [page, branchId, from, to]);

  const handleRecordAttendance = async ({ memberId, notes }) => {
    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      const response = await api.post("/attendance", {
        memberId,
        source: "manual",
        notes,
      });

      setShowRecordModal(false);
      setSuccess(
        response.data.message || "Attendance recorded successfully."
      );

      setPage(1);

      // Fetch immediately so the new entry appears without waiting
      // for another user action.
      const params = { page: 1, limit: 20 };
      if (branchId) params.branchId = branchId;
      if (from) params.from = from;
      if (to) params.to = to;

      const refreshed = await api.get("/attendance", { params });

      setAttendance(refreshed.data.attendance || []);
      setTotal(refreshed.data.total || 0);
      setTotalPages(refreshed.data.totalPages || 1);
    } catch (err) {
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetFilters = () => {
    setSearch("");
    setBranchId("");
    setFrom("");
    setTo("");
    setPage(1);
  };

  const filteredAttendance = attendance.filter((record) => {
    const member =
      record.memberId && typeof record.memberId === "object"
        ? record.memberId
        : {};

    const fullName =
      `${member.firstName || ""} ${member.lastName || ""}`.toLowerCase();

    const searchValue = search.toLowerCase().trim();

    return (
      !searchValue ||
      fullName.includes(searchValue) ||
      (member.memberId || "").toLowerCase().includes(searchValue) ||
      (member.phone || "").includes(searchValue)
    );
  });

  const today = new Date().toLocaleDateString("en-CA");

  const todayCount = attendance.filter((record) => {
    if (!record.entryAt) return false;

    return new Date(record.entryAt).toLocaleDateString("en-CA") === today;
  }).length;

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#34332F]">
            Attendance Management
          </h1>
          <p className="mt-1 text-sm text-[#82796F]">
            Monitor gym entries and manage member attendance records.
          </p>
        </div>

        {canRecord && (
          <button
            onClick={() => setShowRecordModal(true)}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#B96F50] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#96563D]"
          >
            <Plus size={18} />
            Record Attendance
          </button>
        )}
      </div>

      {/* Success message */}
      {success && (
        <div className="flex items-center justify-between rounded-xl border border-[#C9D7C3] bg-[#EDF3EA] px-4 py-3 text-sm text-[#526B4D]">
          <span>{success}</span>
          <button
            onClick={() => setSuccess("")}
            className="font-semibold"
          >
            ×
          </button>
        </div>
      )}

      {/* Error message */}
      {error && (
        <div className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>
          <button
            onClick={() => setError("")}
            className="font-semibold"
          >
            ×
          </button>
        </div>
      )}

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#82796F]">
                Total Matching Records
              </p>
              <h2 className="mt-2 text-3xl font-bold text-[#34332F]">
                {total}
              </h2>
            </div>
            <div className="rounded-xl bg-[#F5E9DF] p-3 text-[#B96F50]">
              <ClipboardCheck size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#82796F]">
                Today's Entries on Current Page
              </p>
              <h2 className="mt-2 text-3xl font-bold text-[#34332F]">
                {todayCount}
              </h2>
            </div>
            <div className="rounded-xl bg-[#E8EDE4] p-3 text-[#71836B]">
              <CalendarDays size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <AttendanceFilters
        search={search}
        setSearch={setSearch}
        branchId={branchId}
        setBranchId={(value) => {
          setBranchId(value);
          setPage(1);
        }}
        from={from}
        setFrom={(value) => {
          setFrom(value);
          setPage(1);
        }}
        to={to}
        setTo={(value) => {
          setTo(value);
          setPage(1);
        }}
        branches={branches}
        showBranchFilter={isSuperAdmin}
        onReset={handleResetFilters}
        onRefresh={fetchAttendance}
        loading={loading}
      />

      {/* Table */}
      <AttendanceTable
        attendance={filteredAttendance}
        loading={loading}
        onViewMember={setSelectedMember}
      />

      {/* Pagination */}
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#E5DBCE] bg-[#FFFDF9] px-5 py-4 sm:flex-row sm:items-center">
        <p className="text-sm text-[#82796F]">
          Showing {filteredAttendance.length} records on this page ·{" "}
          {total} matching records
        </p>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setPage((current) => Math.max(1, current - 1))}
            disabled={page <= 1 || loading}
            className="rounded-lg border border-[#E5DBCE] p-2 text-[#76513F] hover:bg-[#F5F0E8] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft size={18} />
          </button>

          <span className="text-sm font-medium text-[#5E574F]">
            Page {page} of {totalPages}
          </span>

          <button
            onClick={() =>
              setPage((current) => Math.min(totalPages, current + 1))
            }
            disabled={page >= totalPages || loading}
            className="rounded-lg border border-[#E5DBCE] p-2 text-[#76513F] hover:bg-[#F5F0E8] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {/* Record attendance modal */}
      {canRecord && showRecordModal && (
        <RecordAttendanceModal
          members={members}
          onClose={() => setShowRecordModal(false)}
          onSubmit={handleRecordAttendance}
          submitting={submitting}
        />
      )}

      {/* Member history modal */}
      {selectedMember && (
        <MemberAttendanceModal
          member={selectedMember}
          onClose={() => setSelectedMember(null)}
        />
      )}
    </div>
  );
};

export default Attendance;
