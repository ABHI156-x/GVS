
import { useEffect, useMemo, useState } from "react";
import { Plus, RefreshCw, Users } from "lucide-react";

import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

import StaffFilters from "../../components/branchmanager/StaffFilters";
import StaffTable from "../../components/branchmanager/StaffTable";
import StaffFormModal from "../../components/branchmanager/StaffFormModal";
import StaffDetailsModal from "../../components/branchmanager/StaffDetailsModal";

export default function BranchManagerStaff() {
  const { user } = useAuth();
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState(null);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchStaff = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/staff");

      setStaff(response.data.staff || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to fetch staff members."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, []);

  const filteredStaff = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    return staff.filter((person) => {
      const matchesSearch =
        !searchValue ||
        person.name?.toLowerCase().includes(searchValue) ||
        person.email?.toLowerCase().includes(searchValue);

      const matchesRole = !role || person.role === role;

      const matchesStatus =
        !status ||
        (status === "active" && person.isActive) ||
        (status === "inactive" && !person.isActive);

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [staff, search, role, status]);

  const handleCreateStaff = async (formData) => {
    try {
      setSubmitting(true);
      setError("");
      setMessage("");

      // Do not send branchId. The backend assigns the manager's own branch.
      await api.post("/staff", formData);

      setShowForm(false);
      setMessage("Staff account created successfully.");
      await fetchStaff();
    } catch (err) {
      throw new Error(
        err.response?.data?.message || "Unable to create staff account."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (person) => {
    const staffId = person._id || person.id;

    if (String(staffId) === String(user?.id)) {
      setError("You cannot deactivate your own account.");
      return;
    }
    const nextStatus = !person.isActive;

    const action = nextStatus ? "activate" : "deactivate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${person.name}'s account?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      await api.patch(`/staff/${staffId}/status`, {
        isActive: nextStatus,
      });

      setMessage(
        `${person.name}'s account was ${nextStatus ? "activated" : "deactivated"} successfully.`
      );

      await fetchStaff();

      if (selectedStaff && (selectedStaff._id || selectedStaff.id) === staffId) {
        setSelectedStaff(null);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update staff status."
      );
    }
  };

  const resetFilters = () => {
    setSearch("");
    setRole("");
    setStatus("");
  };

  const activeCount = staff.filter((person) => person.isActive).length;
  const inactiveCount = staff.length - activeCount;

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-[#B96F50]">
            Branch Management
          </p>
          <h1 className="mt-1 text-2xl font-bold text-[#34332F]">
            Staff Management
          </h1>
          <p className="mt-1 text-sm text-[#918477]">
            Manage receptionist and trainer accounts in your branch.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={fetchStaff}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-[#E8DED0] bg-white px-4 py-3 text-sm font-semibold text-[#76513F] hover:bg-[#F5F0E8] disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            type="button"
            onClick={() => {
              setMessage("");
              setError("");
              setShowForm(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-[#B96F50] px-4 py-3 text-sm font-semibold text-white hover:bg-[#A65E42]"
          >
            <Plus size={17} />
            Add Staff
          </button>
        </div>
      </div>

      {/* Feedback messages */}
      {message && (
        <div className="rounded-xl border border-[#DCE7D7] bg-[#EAF1E7] px-4 py-3 text-sm text-[#526B4B]">
          {message}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-[#F0D5CB] bg-[#F8E9E4] px-4 py-3 text-sm text-[#A6533C]">
          {error}
        </div>
      )}

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#E8DED0] bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#918477]">Total staff</p>
            <Users size={19} className="text-[#B96F50]" />
          </div>
          <p className="mt-3 text-3xl font-bold text-[#34332F]">
            {staff.length}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E8DED0] bg-white p-5">
          <p className="text-sm text-[#918477]">Active staff</p>
          <p className="mt-3 text-3xl font-bold text-[#526B4B]">
            {activeCount}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E8DED0] bg-white p-5">
          <p className="text-sm text-[#918477]">Inactive staff</p>
          <p className="mt-3 text-3xl font-bold text-[#A6533C]">
            {inactiveCount}
          </p>
        </div>
      </div>

      {/* Filters */}
      <StaffFilters
        search={search}
        setSearch={setSearch}
        role={role}
        setRole={setRole}
        status={status}
        setStatus={setStatus}
        onReset={resetFilters}
      />

      {/* Staff table */}
      <StaffTable
        staff={filteredStaff}
        loading={loading}
        onView={setSelectedStaff}
        onToggleStatus={handleToggleStatus}
        currentUserId={user?.id}
      />

      {/* Modals */}
      {showForm && (
        <StaffFormModal
          onClose={() => setShowForm(false)}
          onSubmit={handleCreateStaff}
          submitting={submitting}
        />
      )}

      {selectedStaff && (
        <StaffDetailsModal
          staff={selectedStaff}
          onClose={() => setSelectedStaff(null)}
        />
      )}
    </div>
  );
}
