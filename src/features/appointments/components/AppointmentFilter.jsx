import { FiSearch, FiRotateCcw } from "react-icons/fi";

function AppointmentFilter({
    filters = {},
    branches = [],
    showBranchFilter = true,
    onFilterChange,
    disabled = false,
}) {

    // ==========================================
    // FILTER CHANGE HANDLER
    // ==========================================

    function handleChange(name, value) {
        onFilterChange?.({
            ...filters,
            [name]: value,
        });
    }

    // ==========================================
    // RESET FILTERS
    // ==========================================

    function handleReset() {
        onFilterChange?.({
            search: "",
            branch_id: "",
            date_from: "",
            date_to: "",
            status: "",
        });
    }

    return (
        <section className="grid w-full min-w-0
                            grid-cols-2 sm:grid-cols-4
                            xl:grid-cols-8
                            items-end gap-3">

            {/* 01. SEARCH */}
            <div className="col-span-2 sm:col-span-3 min-w-0">

                <label
                    htmlFor="appointment-search"
                    className="mb-1.5 block text-xs font-medium text-[#1C1C1C]"
                >
                    Search
                </label>

                <div className="relative">

                    <FiSearch className="absolute left-3 top-1/2
                                         h-4 w-4 -translate-y-1/2
                                         text-[#666666] pointer-events-none" />

                    <input
                        id="appointment-search"
                        type="search"
                        placeholder="Search code, name, phone or package..."
                        value={filters.search ?? ""}
                        onChange={(e) => handleChange("search", e.target.value)}
                        disabled={disabled}
                        className="h-10 w-full min-w-0
                                   rounded-lg border border-[#E8E5E1]
                                   bg-white pl-9 pr-3
                                   text-xs text-[#1C1C1C]
                                   placeholder:text-[#666666]
                                   outline-none
                                   focus:border-[#C5A68A]
                                   focus:ring-1 focus:ring-[#C5A68A]
                                   disabled:opacity-50"
                    />

                </div>

            </div>


            {/* 02. BRANCH FILTER */}
            {showBranchFilter && (
                <div className="col-span-2 sm:col-span-1 min-w-0">

                    <label
                        htmlFor="appointment-branch"
                        className="mb-1.5 block text-xs font-medium text-[#1C1C1C]"
                    >
                        Branch
                    </label>

                    <select
                        id="appointment-branch"
                        value={filters.branch_id ?? ""}
                        onChange={(e) => handleChange("branch_id", e.target.value)}
                        disabled={disabled}
                        className="h-10 w-full min-w-0
                                   rounded-lg border border-[#E8E5E1]
                                   bg-white px-3
                                   text-xs text-[#1C1C1C]
                                   cursor-pointer outline-none
                                   focus:border-[#C5A68A]
                                   focus:ring-1 focus:ring-[#C5A68A]
                                   disabled:opacity-50"
                    >

                        <option value="">All Branches</option>

                        {branches.map((branch) => (
                            <option key={branch.id} value={branch.id}>
                                {branch.name}
                            </option>
                        ))}

                    </select>

                </div>
            )}


            {/* 03. FROM DATE */}
            <div className="min-w-0">

                <label
                    htmlFor="appointment-from-date"
                    className="mb-1.5 block text-xs font-medium text-[#1C1C1C]"
                >
                    From Date
                </label>

                <input
                    id="appointment-from-date"
                    type="date"
                    value={filters.date_from ?? ""}
                    max={filters.date_to || undefined}
                    onChange={(e) => handleChange("date_from", e.target.value)}
                    disabled={disabled}
                    className="h-10 w-full min-w-0
                               rounded-lg border border-[#E8E5E1]
                               bg-white px-2
                               text-xs text-[#1C1C1C]
                               outline-none cursor-pointer
                               focus:border-[#C5A68A]
                               focus:ring-1 focus:ring-[#C5A68A]
                               disabled:opacity-50"
                />

            </div>


            {/* 04. TO DATE */}
            <div className="min-w-0">

                <label
                    htmlFor="appointment-to-date"
                    className="mb-1.5 block text-xs font-medium text-[#1C1C1C]"
                >
                    To Date
                </label>

                <input
                    id="appointment-to-date"
                    type="date"
                    value={filters.date_to ?? ""}
                    min={filters.date_from || undefined}
                    onChange={(e) => handleChange("date_to", e.target.value)}
                    disabled={disabled}
                    className="h-10 w-full min-w-0
                               rounded-lg border border-[#E8E5E1]
                               bg-white px-2
                               text-xs text-[#1C1C1C]
                               outline-none cursor-pointer
                               focus:border-[#C5A68A]
                               focus:ring-1 focus:ring-[#C5A68A]
                               disabled:opacity-50"
                />

            </div>


            {/* 05. STATUS FILTER */}
            <div className="min-w-0">

                <label
                    htmlFor="appointment-status"
                    className="mb-1.5 block text-xs font-medium text-[#1C1C1C]"
                >
                    Status
                </label>

                <select
                    id="appointment-status"
                    value={filters.status ?? ""}
                    onChange={(e) => handleChange("status", e.target.value)}
                    disabled={disabled}
                    className="h-10 w-full min-w-0
                               rounded-lg border border-[#E8E5E1]
                               bg-white px-3
                               text-xs text-[#1C1C1C]
                               cursor-pointer outline-none
                               focus:border-[#C5A68A]
                               focus:ring-1 focus:ring-[#C5A68A]
                               disabled:opacity-50"
                >

                    <option value="">All Statuses</option>

                    <option value="pending_payment">
                        Pending Payment
                    </option>

                    <option value="confirmed">
                        Confirmed
                    </option>

                    <option value="in_progress">
                        In Progress
                    </option>

                    <option value="completed">
                        Completed
                    </option>

                    <option value="cancelled">
                        Cancelled
                    </option>

                    <option value="expired">
                        Expired
                    </option>

                    <option value="no_show">
                        No Show
                    </option>

                </select>

            </div>


            {/* 06. RESET BUTTON */}
            <div className="min-w-0">

                <button
                    type="button"
                    onClick={handleReset}
                    disabled={disabled}
                    className="inline-flex h-10 w-full
                               items-center justify-center gap-2
                               rounded-lg border border-[#E8E5E1]
                               bg-white px-3
                               text-xs font-medium text-[#1C1C1C]
                               cursor-pointer transition-colors
                               hover:bg-[#F1E7DC]
                               focus-visible:outline-2
                               focus-visible:outline-offset-2
                               focus-visible:outline-[#755B43]
                               disabled:opacity-50
                               disabled:cursor-not-allowed"
                >

                    <FiRotateCcw className="h-4 w-4 shrink-0" />

                    Reset

                </button>

            </div>

        </section>
    );
}

export default AppointmentFilter;