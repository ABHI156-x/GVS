
import { Search, RotateCcw } from "lucide-react";

const MemberFilters = ({
  search,
  setSearch,
  status,
  setStatus,
  onReset,
}) => {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-[#E5DBCE] bg-[#FFFDF9] p-4 md:flex-row">
      <div className="relative flex-1">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-[#82796F]"
        />

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, member ID, phone or email..."
          className="w-full rounded-xl border border-[#E5DBCE] bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-[#B96F50]"
        />
      </div>

      <select
        value={status}
        onChange={(e) => setStatus(e.target.value)}
        className="rounded-xl border border-[#E5DBCE] bg-white px-4 py-3 text-sm outline-none focus:border-[#B96F50]"
      >
        <option value="">All Statuses</option>
        <option value="active">Active</option>
        <option value="inactive">Inactive</option>
        <option value="suspended">Suspended</option>
      </select>

      <button
        type="button"
        onClick={onReset}
        className="flex items-center justify-center gap-2 rounded-xl border border-[#E5DBCE] px-4 py-3 text-sm font-semibold text-[#76513F] transition hover:bg-[#F5F0E8]"
      >
        <RotateCcw size={16} />
        Reset
      </button>
    </div>
  );
};

export default MemberFilters;
