
import { Search, RotateCcw } from "lucide-react";

const inputClass =
  "w-full rounded-xl border border-[#E8DED0] bg-white px-4 py-3 text-sm text-[#34332F] outline-none transition focus:border-[#B96F50]";

export default function StaffFilters({
  search,
  setSearch,
  role,
  setRole,
  status,
  setStatus,
  onReset,
}) {
  return (
    <div className="mb-5 rounded-2xl border border-[#E8DED0] bg-white p-4">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
        <div className="relative md:col-span-2">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#918477]"
          />
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name or email..."
            className={`${inputClass} pl-10`}
          />
        </div>

        <select
          value={role}
          onChange={(event) => setRole(event.target.value)}
          className={inputClass}
        >
          <option value="">All roles</option>
          <option value="receptionist">Receptionist</option>
          <option value="trainer">Trainer</option>
        </select>

        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className={inputClass}
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      <div className="mt-3 flex justify-end">
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-[#76513F] transition hover:bg-[#F5F0E8]"
        >
          <RotateCcw size={15} />
          Reset filters
        </button>
      </div>
    </div>
  );
}
