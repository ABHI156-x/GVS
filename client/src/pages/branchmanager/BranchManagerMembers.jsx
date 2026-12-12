
import { useCallback, useEffect, useState } from "react";
import { Plus, Users, RefreshCw } from "lucide-react";

import api from "../../services/api";

import MemberFilters from "../../components/branchmanager/MemberFilters";
import MemberTable from "../../components/branchmanager/MemberTable";
import MemberFormModal from "../../components/branchmanager/MemberFormModal";
import MemberDetailsModal from "../../components/branchmanager/MemberDetailsModal";

const BranchManagerMembers = () => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalMembers, setTotalMembers] = useState(0);

  const [showForm, setShowForm] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [selectedMember, setSelectedMember] = useState(null);

  const fetchMembers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = {
        page,
        limit: 10,
      };

      if (search.trim()) params.search = search.trim();
      if (status) params.status = status;

      const response = await api.get("/members", { params });

      setMembers(response.data.members || []);
      setTotalPages(response.data.totalPages || 1);
      setTotalMembers(response.data.total ?? response.data.count ?? 0);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load members."
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  const handleReset = () => {
    setSearch("");
    setStatus("");
    setPage(1);
  };

  const openCreate = () => {
    setEditingMember(null);
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const openEdit = (member) => {
    setEditingMember(member);
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const handleSubmit = async (payload) => {
    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      if (editingMember) {
        await api.patch(
          `/members/${editingMember._id}`,
          payload
        );

        setSuccess("Member information updated successfully.");
      } else {
        await api.post("/members", payload);

        setSuccess("Member registered successfully.");
      }

      setShowForm(false);
      setEditingMember(null);

      if (!editingMember && page !== 1) {
        setPage(1);
      } else {
        await fetchMembers();
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save member."
      );

      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChanged = async (updatedMember) => {
    setSelectedMember(updatedMember);
    setSuccess("Member status updated successfully.");
    await fetchMembers();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-[#B96F50]">
            BRANCH MANAGEMENT
          </p>

          <h1 className="mt-1 text-2xl font-bold text-[#34332F]">
            Members
          </h1>

          <p className="mt-2 text-sm text-[#82796F]">
            Register and manage members assigned to your branch.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={fetchMembers}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl border border-[#E5DBCE] bg-[#FFFDF9] px-4 py-3 text-sm font-semibold text-[#76513F] hover:bg-[#F5F0E8] disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={openCreate}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#B96F50] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#96563D]"
          >
            <Plus size={18} />
            Register Member
          </button>
        </div>
      </div>

      {success && (
        <div className="flex items-center justify-between rounded-xl border border-[#C9D7C3] bg-[#EDF3EA] px-4 py-3 text-sm text-[#526B4D]">
          <span>{success}</span>

          <button
            type="button"
            onClick={() => setSuccess("")}
            className="font-semibold"
          >
            ×
          </button>
        </div>
      )}

      {error && (
        <div className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>

          <button
            type="button"
            onClick={() => setError("")}
            className="font-semibold"
          >
            ×
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#82796F]">
                Total Members
              </p>

              <h2 className="mt-2 text-3xl font-bold text-[#34332F]">
                {totalMembers}
              </h2>
            </div>

            <div className="rounded-xl bg-[#F5E9DF] p-3 text-[#B96F50]">
              <Users size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#82796F]">
                Current Page
              </p>

              <h2 className="mt-2 text-3xl font-bold text-[#34332F]">
                {page} / {Math.max(totalPages, 1)}
              </h2>
            </div>

            <div className="rounded-xl bg-[#E8EDE4] p-3 text-[#71836B]">
              <Users size={24} />
            </div>
          </div>
        </div>
      </div>

      <MemberFilters
        search={search}
        setSearch={(value) => {
          setSearch(value);
          setPage(1);
        }}
        status={status}
        setStatus={(value) => {
          setStatus(value);
          setPage(1);
        }}
        onReset={handleReset}
      />

      <MemberTable
        members={members}
        loading={loading}
        onView={setSelectedMember}
        onEdit={openEdit}
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
      />

      <p className="text-xs text-[#82796F]">
        Showing {members.length} members on this page.
      </p>

      {showForm && (
        <MemberFormModal
          member={editingMember}
          onClose={() => {
            setShowForm(false);
            setEditingMember(null);
          }}
          onSubmit={handleSubmit}
          submitting={submitting}
        />
      )}

      {selectedMember && (
        <MemberDetailsModal
          member={selectedMember}
          onClose={() => setSelectedMember(null)}
          onStatusChanged={handleStatusChanged}
        />
      )}
    </div>
  );
};

export default BranchManagerMembers;
