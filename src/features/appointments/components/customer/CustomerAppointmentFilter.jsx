
import {FiSearch, FiX, FiChevronDown,} from "react-icons/fi";

function CustomerAppointmentFilter({
    search = "",
    sort = "latest",
    onSearchChange,
    onSortChange,
}) {

    return (
        <div className="flex w-full max-w-[520px] items-center gap-2 sm:gap-3">
            {/* SEARCH INPUT */}
            <div className="relative min-w-0 flex-1">

                <FiSearch
                    aria-hidden="true"
                    className="
                        pointer-events-none
                        absolute left-3 top-1/2
                        h-4 w-4 -translate-y-1/2
                        text-[#666666]
                    "/>

                <input
                    type="search"
                    aria-label="Search bookings"
                    placeholder="Search bookings..."
                    value={search}
                    onChange={(e) =>
                        onSearchChange(e.target.value)
                    }
                    className="
                        h-9 w-full min-w-0
                        rounded-lg border border-[#E8E5E1]
                        bg-white pl-9 pr-8
                        text-xs sm:text-sm
                        text-[#1C1C1C]
                        placeholder:text-[#999999]
                        outline-none
                        transition-colors
                        hover:border-[#C5A68A]
                        focus:border-[#C5A68A]
                        focus:ring-1 focus:ring-[#C5A68A]
                        [&::-webkit-search-cancel-button]:appearance-none
                    "
                />

                {/* CLEAR SEARCH */}
                {search && (
                    <button
                        type="button"
                        aria-label="Clear search"
                        onClick={() => onSearchChange("")}
                        className="
                            absolute right-2 top-1/2
                            flex h-6 w-6
                            -translate-y-1/2
                            items-center justify-center
                            rounded
                            text-[#666666]
                            hover:bg-[#F1E7DC]
                            hover:text-[#1C1C1C]
                        ">

                        <FiX className="h-3.5 w-3.5" />
                    </button>
                )}

            </div>

            {/* SORT SELECT */}
            <div className="relative shrink-0 w-[116px] sm:w-[150px]">

                <select
                    aria-label="Sort appointments"
                    value={sort}
                    onChange={(e) =>
                        onSortChange(e.target.value)
                    }
                    className="
                        h-9 w-full
                        appearance-none
                        cursor-pointer
                        rounded-lg border border-[#E8E5E1]
                        bg-white pl-3 pr-7
                        text-xs sm:text-sm
                        text-[#1C1C1C]
                        outline-none
                        transition-colors
                        hover:border-[#C5A68A]
                        focus:border-[#C5A68A]
                        focus:ring-1 focus:ring-[#C5A68A]
                    ">

                    <option value="latest">Latest date</option>

                    <option value="oldest">Oldest date</option>
                </select>

                <FiChevronDown aria-hidden="true"
                    className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 
                    text-[#666666]"/>
            </div>
        </div>
    );
}

export default CustomerAppointmentFilter;
