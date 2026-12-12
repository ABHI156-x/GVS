
import { Search, Filter, RefreshCw } from "lucide-react";

const TransferFilters = ({
  search,
  setSearch,
  branchId,
  setBranchId,
  branches,
  onReset,
  onRefresh,
  loading,
}) => {
  return (
    <div className="rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-5">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Filter size={18} className="text-[#B96F50]" />
          <h3 className="font-semibold text-[#34332F]">Filter Transfers</h3>
        </div>

        <button
          onClick={onRefresh}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-[#E5DBCE] px-3 py-2 text-sm text-[#76513F] hover:bg-[#F5F0E8] disabled:opacity-50"
        >
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-[#5E574F]">
            Search member
          </label>
          <div className="relative">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#82796F]"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Name, member ID or phone"
              className="w-full rounded-lg border border-[#E5DBCE] bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#B96F50]"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-[#5E574F]">
            Branch involved
          </label>
          <select
            value={branchId}
            onChange={(e) => setBranchId(e.target.value)}
            className="w-full rounded-lg border border-[#E5DBCE] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#B96F50]"
          >
            <option value="">All branches</option>
            {branches.map((branch) => (
              <option key={branch._id} value={branch._id}>
                {branch.name} ({branch.branchCode})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4 flex justify-end">
        <button
          onClick={onReset}
          className="rounded-lg px-4 py-2 text-sm font-medium text-[#96563D] hover:bg-[#F5F0E8]"
        >
          Clear filters
        </button>
      </div>
    </div>
  );
};

export default TransferFilters;
