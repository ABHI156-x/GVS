
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRightLeft,
  Building2,
  CheckCircle2,
  Plus,
} from "lucide-react";

import api from "../../services/api";
import TransferFilters from "../../components/transfers/TransferFilters";
import TransferTable from "../../components/transfers/TransferTable";
import CreateTransferModal from "../../components/transfers/CreateTransferModal";
import TransferHistoryModal from "../../components/transfers/TransferHistoryModal";

const BranchTransfers = () => {
  const [transfers, setTransfers] = useState([]);
  const [members, setMembers] = useState([]);
  const [branches, setBranches] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [branchId, setBranchId] = useState("");

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);

  // Fetch transfer records
  const fetchTransfers = async () => {
    try {
      setLoading(true);
      setError("");

      const params = branchId ? { branchId } : {};

      const response = await api.get("/branch-transfers", {
        params,
      });

      setTransfers(response.data.transfers || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load branch transfers."
      );
    } finally {
      setLoading(false);
    }
  };

  // Fetch members and branches
  const fetchReferences = async () => {
    try {
      const [memberResponse, branchResponse] = await Promise.all([
        api.get("/members", {
          params: { page: 1, limit: 100 },
        }),
        api.get("/branches"),
      ]);

      setMembers(memberResponse.data.members || []);
      setBranches(
        (branchResponse.data.branches || []).filter(
          (branch) => branch.status === "active"
        )
      );
    } catch (err) {
      console.error(
        "Failed to load transfer references:",
        err
      );
    }
  };

  // Initial reference loading
  useEffect(() => {
    fetchReferences();
  }, []);

  // Reload transfers when branch filter changes
  useEffect(() => {
    fetchTransfers();
  }, [branchId]);

  // Search filtering
  const filteredTransfers = useMemo(() => {
    const value = search.trim().toLowerCase();

    if (!value) return transfers;

    return transfers.filter((transfer) => {
      const member = transfer.memberId || {};

      const name =
        `${member.firstName || ""} ${member.lastName || ""}`
          .toLowerCase();

      const memberCode = String(member.memberId || "").toLowerCase();
      const phone = String(member.phone || "").toLowerCase();

      const from = (
        transfer.fromBranchId?.name || ""
      ).toLowerCase();

      const to = (
        transfer.toBranchId?.name || ""
      ).toLowerCase();

      return (
        name.includes(value) ||
        memberCode.includes(value) ||
        phone.includes(value) ||
        from.includes(value) ||
        to.includes(value)
      );
    });
  }, [transfers, search]);

  // Summary calculations
  const completedCount = transfers.filter(
    (transfer) => transfer.status === "completed"
  ).length;

  const involvedBranches = new Set(
    transfers
      .flatMap((transfer) => [
        transfer.fromBranchId?._id,
        transfer.toBranchId?._id,
      ])
      .filter(Boolean)
  ).size;

  // Create member transfer
  const handleCreateTransfer = async (payload) => {
    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      const response = await api.post(
        "/branch-transfers",
        payload
      );

      setShowCreateModal(false);

      setSuccess(
        response.data.message ||
          "Member transferred successfully."
      );

      // Refresh transfer records and member references
      await Promise.all([
        fetchTransfers(),
        fetchReferences(),
      ]);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to transfer member."
      );

      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  // Reset filters
  const handleResetFilters = () => {
    setSearch("");
    setBranchId("");
  };

  return (
    <div className="space-y-6">

      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#34332F]">
            Branch Transfers
          </h1>

          <p className="mt-1 text-sm text-[#82796F]">
            Manage and track member movements between gym branches.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setError("");
            setSuccess("");
            setShowCreateModal(true);
          }}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#B96F50] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#96563D]"
        >
          <Plus size={18} />
          Transfer Member
        </button>
      </div>

      {/* Success Message */}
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

      {/* Error Message */}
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

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

        <div className="rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#82796F]">
                Total Transfers
              </p>

              <h2 className="mt-2 text-3xl font-bold text-[#34332F]">
                {transfers.length}
              </h2>
            </div>

            <div className="rounded-xl bg-[#F5E9DF] p-3 text-[#B96F50]">
              <ArrowRightLeft size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#82796F]">
                Completed Transfers
              </p>

              <h2 className="mt-2 text-3xl font-bold text-[#34332F]">
                {completedCount}
              </h2>
            </div>

            <div className="rounded-xl bg-[#E8EDE4] p-3 text-[#71836B]">
              <CheckCircle2 size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#82796F]">
                Branches Involved
              </p>

              <h2 className="mt-2 text-3xl font-bold text-[#34332F]">
                {involvedBranches}
              </h2>
            </div>

            <div className="rounded-xl bg-[#F5F0E8] p-3 text-[#76513F]">
              <Building2 size={23} />
            </div>
          </div>
        </div>

      </div>

      {/* Filters */}
      <TransferFilters
        search={search}
        setSearch={setSearch}
        branchId={branchId}
        setBranchId={setBranchId}
        branches={branches}
        onReset={handleResetFilters}
        onRefresh={fetchTransfers}
        loading={loading}
      />

      {/* Transfer Records */}
      <TransferTable
        transfers={filteredTransfers}
        loading={loading}
        onViewHistory={setSelectedMember}
      />

      {/* Record Information */}
      <p className="text-xs text-[#82796F]">
        Showing {filteredTransfers.length} of {transfers.length} loaded
        transfer records. The current backend returns all matching
        transfers without pagination.
      </p>

      {/* Create Transfer Modal */}
      {showCreateModal && (
        <CreateTransferModal
          members={members}
          branches={branches}
          onClose={() => setShowCreateModal(false)}
          onSubmit={handleCreateTransfer}
          submitting={submitting}
        />
      )}

      {/* Transfer History Modal */}
      {selectedMember && (
        <TransferHistoryModal
          member={selectedMember}
          onClose={() => setSelectedMember(null)}
        />
      )}

    </div>
  );
};

export default BranchTransfers;
