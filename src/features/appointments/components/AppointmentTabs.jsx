import { FiCalendar, FiArchive } from "react-icons/fi";

function AppointmentTabs({
    activeTab = "active",
    onTabChange,
    totalRecords = null,
    loading = false,
    canViewArchived = true,
    disabled = false,
}) {
    return (
        <div className="flex w-full min-w-0 items-center
                        justify-between gap-3
                        border-b border-[#E8E5E1]
                        px-3 sm:px-4">

            {/* LEFT SECTION — TABS */}
            <div className="flex min-w-0 w-full sm:w-auto
                            items-center gap-3 sm:gap-5">

                {/* 01. ACTIVE APPOINTMENTS */}
                <button
                    type="button"
                    onClick={() => onTabChange?.("active")}
                    aria-pressed={activeTab === "active"}
                    disabled={disabled}
                    className={`
                        inline-flex flex-1 sm:flex-none
                        items-center justify-center gap-2
                        whitespace-nowrap
                        border-b-2 py-3
                        text-xs sm:text-sm font-medium
                        cursor-pointer transition-colors

                        focus-visible:outline-2
                        focus-visible:outline-[#755B43]

                        disabled:cursor-not-allowed
                        disabled:opacity-50

                        ${
                            activeTab === "active"
                                ? "border-[#C5A68A] text-[#1C1C1C]"
                                : "border-transparent text-[#666666] hover:text-[#1C1C1C]"
                        }
                    `}
                >

                    <FiCalendar className="h-4 w-4 shrink-0"
                                aria-hidden="true" />

                    <span>Appointments</span>

                </button>


                {/* 02. ARCHIVED APPOINTMENTS */}
                {canViewArchived && (
                    <button
                        type="button"
                        onClick={() => onTabChange?.("archived")}
                        aria-pressed={activeTab === "archived"}
                        aria-label="Archived Appointments"
                        disabled={disabled}
                        className={`
                            inline-flex flex-1 sm:flex-none
                            items-center justify-center gap-2
                            whitespace-nowrap
                            border-b-2 py-3
                            text-xs sm:text-sm font-medium
                            cursor-pointer transition-colors

                            focus-visible:outline-2
                            focus-visible:outline-[#755B43]

                            disabled:cursor-not-allowed
                            disabled:opacity-50

                            ${
                                activeTab === "archived"
                                    ? "border-[#C5A68A] text-[#1C1C1C]"
                                    : "border-transparent text-[#666666] hover:text-[#1C1C1C]"
                            }
                        `}
                    >

                        <FiArchive className="h-4 w-4 shrink-0"
                                   aria-hidden="true" />

                        {/* Mobile Label */}
                        <span className="sm:hidden">
                            Archived
                        </span>

                        {/* Tablet and Laptop Label */}
                        <span className="hidden sm:inline">
                            Archived Appointments
                        </span>

                    </button>
                )}

            </div>


            {/* RIGHT SECTION — TOTAL RECORDS */}
            {!loading && totalRecords != null && (
                <span className="hidden sm:inline
                                 shrink-0 text-xs text-[#666666]">

                    {totalRecords} records

                </span>
            )}

        </div>
    );
}

export default AppointmentTabs;