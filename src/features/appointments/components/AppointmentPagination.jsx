
import {
    FiChevronLeft,
    FiChevronRight,
} from "react-icons/fi";

function AppointmentPagination({
    pagination = null,
    onPageChange,
    onPerPageChange,
    loading = false,
    showRecordInfo = true,
    showPerPage = true,
}) {

    // ==========================================
    // PAGINATION VALUES
    // ==========================================

    const currentPage = pagination?.current_page ?? 1;
    const lastPage = pagination?.last_page ?? 1;
    const perPage = pagination?.per_page ?? 5;

    const total = pagination?.total ?? 0;
    const from = pagination?.from ?? 0;
    const to = pagination?.to ?? 0;


    // ==========================================
    // PAGE CHANGE HANDLER
    // ==========================================

    function handlePageChange(page) {

        if (
            loading ||
            page < 1 ||
            page > lastPage ||
            page === currentPage
        ) {
            return;
        }

        onPageChange?.(page);
    }


    // ==========================================
    // GENERATE VISIBLE PAGE NUMBERS
    // ==========================================

    function getPageNumbers() {

        if (lastPage <= 5) {
            return Array.from(
                { length: lastPage },
                (_, index) => index + 1
            );
        }

        if (currentPage <= 3) {
            return [1, 2, 3, 4, "...", lastPage];
        }

        if (currentPage >= lastPage - 2) {
            return [
                1,
                "...",
                lastPage - 3,
                lastPage - 2,
                lastPage - 1,
                lastPage,
            ];
        }

        return [
            1,
            "...",
            currentPage - 1,
            currentPage,
            currentPage + 1,
            "...",
            lastPage,
        ];
    }

    const pageNumbers = getPageNumbers();


    // ==========================================
    // SHARED BUTTON STYLE
    // ==========================================

    const buttonClass = `
        inline-flex h-8 sm:h-9
        items-center justify-center
        gap-1 rounded-lg border
        border-[#E8E5E1]
        bg-white text-xs font-medium
        text-[#1C1C1C]
        cursor-pointer transition-colors
        hover:bg-[#F1E7DC]
        focus-visible:outline-2
        focus-visible:outline-offset-2
        focus-visible:outline-[#755B43]
        disabled:opacity-40
        disabled:cursor-not-allowed
    `;


    // ==========================================
    // PAGINATION COMPONENT
    // ==========================================

    return (
        <nav
            aria-label="Appointment pagination"
            aria-busy={loading}
            className="
                flex w-full min-w-0
                flex-col items-center
                justify-between gap-3
                border-t border-[#E8E5E1]
                px-3 py-3
                sm:flex-row sm:flex-wrap
                sm:px-4
            "
        >

            {/* ================================== */}
            {/* 01. RECORD INFORMATION             */}
            {/* ================================== */}

            {showRecordInfo && (

                <div className="
                    shrink-0 text-center
                    text-xs text-[#666666]
                    sm:text-left
                ">

                    {loading ? (
                        <span>Loading records...</span>
                    ) : (
                        <span>
                            Showing{" "}

                            <span className="font-medium text-[#1C1C1C]">
                                {from}
                            </span>

                            {" – "}

                            <span className="font-medium text-[#1C1C1C]">
                                {to}
                            </span>

                            {" of "}

                            <span className="font-medium text-[#1C1C1C]">
                                {total}
                            </span>

                            {" entries"}
                        </span>
                    )}

                </div>

            )}


            {/* ================================== */}
            {/* 02. PAGINATION CONTROLS             */}
            {/* ================================== */}

            <div className="
                flex w-full min-w-0
                flex-col items-center
                justify-center gap-2
                sm:ml-auto sm:w-auto
                sm:flex-row sm:flex-wrap
                sm:justify-end
            ">

                {/* PAGE NAVIGATION */}

                <div className="
                    flex min-w-0 max-w-full
                    flex-wrap items-center
                    justify-center gap-1
                ">

                    {/* PREVIOUS BUTTON */}

                    <button
                        type="button"
                        title="Previous page"
                        aria-label="Previous page"
                        disabled={loading || currentPage <= 1}
                        onClick={() =>
                            handlePageChange(currentPage - 1)
                        }
                        className={`
                            ${buttonClass}
                            w-8 sm:w-auto sm:px-2
                        `}
                    >
                        <FiChevronLeft
                            className="h-3.5 w-3.5 shrink-0"
                        />

                        <span className="hidden sm:inline">
                            Previous
                        </span>
                    </button>


                    {/* PAGE NUMBERS */}

                    {pageNumbers.map((page, index) => {

                        if (page === "...") {

                            return (
                                <span
                                    key={`ellipsis-${index}`}
                                    className="
                                        flex h-8 w-4
                                        items-center justify-center
                                        text-xs text-[#666666]
                                    "
                                >
                                    ...
                                </span>
                            );
                        }

                        return (
                            <button
                                key={page}
                                type="button"
                                aria-label={`Page ${page}`}
                                aria-current={
                                    currentPage === page
                                        ? "page"
                                        : undefined
                                }
                                disabled={loading}
                                onClick={() =>
                                    handlePageChange(page)
                                }
                                className={`
                                    flex h-8 min-w-8
                                    sm:h-9 sm:min-w-9
                                    items-center justify-center
                                    rounded-lg border
                                    px-1.5 text-xs
                                    font-medium tabular-nums
                                    cursor-pointer
                                    transition-colors

                                    focus-visible:outline-2
                                    focus-visible:outline-offset-2
                                    focus-visible:outline-[#755B43]

                                    disabled:opacity-50
                                    disabled:cursor-not-allowed

                                    ${
                                        currentPage === page
                                            ? "border-[#C5A68A] bg-[#C5A68A] text-[#1C1C1C]"
                                            : "border-[#E8E5E1] bg-white text-[#666666] hover:bg-[#F1E7DC]"
                                    }
                                `}
                            >
                                {page}
                            </button>
                        );
                    })}


                    {/* NEXT BUTTON */}

                    <button
                        type="button"
                        title="Next page"
                        aria-label="Next page"
                        disabled={
                            loading || currentPage >= lastPage
                        }
                        onClick={() =>
                            handlePageChange(currentPage + 1)
                        }
                        className={`
                            ${buttonClass}
                            w-8 sm:w-auto sm:px-2
                        `}
                    >

                        <span className="hidden sm:inline">
                            Next
                        </span>

                        <FiChevronRight
                            className="h-3.5 w-3.5 shrink-0"
                        />

                    </button>

                </div>


                {/* ================================== */}
                {/* 03. RECORDS PER PAGE               */}
                {/* ================================== */}

                {showPerPage && (

                    <div className="flex shrink-0 items-center">

                        <select
                            aria-label="Appointments per page"
                            value={perPage}
                            disabled={loading}
                            onChange={(e) =>
                                onPerPageChange?.(
                                    Number(e.target.value)
                                )
                            }
                            className="
                                h-8 sm:h-9
                                rounded-lg border
                                border-[#E8E5E1]
                                bg-white px-2.5
                                text-xs font-medium
                                text-[#1C1C1C]
                                cursor-pointer outline-none
                                focus:border-[#C5A68A]
                                focus:ring-1
                                focus:ring-[#C5A68A]
                                disabled:opacity-50
                                disabled:cursor-not-allowed
                            "
                        >
                            <option value={5}>5 / page</option>
                            <option value={10}>10 / page</option>
                            <option value={15}>15 / page</option>
                            <option value={25}>25 / page</option>
                            <option value={50}>50 / page</option>
                        </select>

                    </div>

                )}

            </div>

        </nav>
    );
}

export default AppointmentPagination;
