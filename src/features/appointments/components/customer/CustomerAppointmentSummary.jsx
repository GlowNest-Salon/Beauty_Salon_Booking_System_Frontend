
import {FiCalendar, FiClock, FiArchive,FiRefreshCw,} from "react-icons/fi";

function CustomerAppointmentSummary({
    summary = null,
    loading = false,
    error = null,
    activeTab = "all",
    onTabChange,
    onRetry,
}) {

    const cards = [
        {
            key: "active",
            label: "Active Appointments",
            mobileLabel: "Active",
            value: summary?.active,
            icon: FiCalendar,
            iconClass: "bg-[#F1E7DC] text-[#755B43]",
        },
        {
            key: "pending_payment",
            label: "Pending Payment",
            mobileLabel: "Pending Payment",
            value: summary?.pending_payment,
            icon: FiClock,
            iconClass: "bg-[#FFF4E5] text-[#A56B18]",
        },
        {
            key: "history",
            label: "Appointment History",
            mobileLabel: "History",
            value: summary?.history,
            icon: FiArchive,
            iconClass: "bg-[#F3F0EC] text-[#666666]",
        },
    ];

    return (
        <section
            aria-label="Appointment Summary"
            aria-busy={loading}
            className="space-y-2"
        >

            {/* SUMMARY CARDS */}
            <div className="grid grid-cols-3 gap-2 md:gap-3">

                {cards.map((card) => {

                    const Icon = card.icon;
                    const isActive = activeTab === card.key;

                    return (
                        <button
                            key={card.key}
                            type="button"
                            disabled={loading || !onTabChange}
                            aria-pressed={isActive}
                            aria-label={`${card.label}: ${
                                loading
                                    ? "Loading"
                                    : card.value ?? "Unavailable"
                            }`}
                            onClick={() => onTabChange?.(card.key)}
                            className={`
                                flex min-w-0 items-center
                                justify-between gap-2
                                rounded-lg border
                                px-2.5 py-2
                                md:px-3 md:py-2.5
                                text-left
                                transition-colors duration-200
                                hover:border-[#C5A68A]
                                focus-visible:outline
                                focus-visible:outline-2
                                focus-visible:outline-[#C5A68A]
                                disabled:cursor-default
                                ${
                                    isActive
                                        ? "border-[#C5A68A] bg-[#F1E7DC]"
                                        : "border-[#E8E5E1] bg-white"
                                }
                            `}
                        >

                            {/* SUMMARY INFORMATION */}
                            <div className="min-w-0">

                                {/* COUNT */}
                                {loading ? (
                                    <div className="
                                        h-5 w-7 rounded
                                        bg-[#E8E5E1]
                                        animate-pulse
                                        motion-reduce:animate-none
                                    " />
                                ) : (
                                    <p className="
                                        font-serif font-semibold
                                        text-lg lg:text-xl
                                        leading-tight
                                        tabular-nums
                                        text-[#1C1C1C]
                                    ">
                                        {card.value ?? "—"}
                                    </p>
                                )}

                                {/* MOBILE LABEL */}
                                <p className="
                                    mt-1 text-[11px]
                                    leading-tight text-[#666666]
                                    md:hidden
                                ">
                                    {card.mobileLabel}
                                </p>

                                {/* TABLET AND LAPTOP LABEL */}
                                <p className="
                                    mt-1 hidden md:block
                                    text-xs leading-tight
                                    text-[#666666]
                                ">
                                    {card.label}
                                </p>

                            </div>

                            {/* SUMMARY ICON */}
                            <span className={`
                                hidden md:flex
                                h-8 w-8 shrink-0
                                items-center justify-center
                                rounded-lg
                                ${card.iconClass}
                            `}>
                                <Icon
                                    aria-hidden="true"
                                    className="h-4 w-4"
                                />
                            </span>

                        </button>
                    );
                })}

            </div>

            {/* ERROR MESSAGE */}
            {!loading && error && (
                <div
                    role="alert"
                    className="
                        flex flex-wrap items-center
                        justify-between gap-2
                        rounded-lg border border-red-200
                        bg-red-50 px-3 py-2
                    "
                >
                    <p className="text-xs text-[#DC4545]">
                        Unable to load appointment summary.
                    </p>

                    {onRetry && (
                        <button
                            type="button"
                            onClick={() => onRetry()}
                            className="
                                inline-flex items-center gap-1.5
                                text-xs font-medium
                                text-[#DC4545]
                                hover:underline
                            "
                        >
                            <FiRefreshCw className="h-3.5 w-3.5" />
                            Retry
                        </button>
                    )}
                </div>
            )}

        </section>
    );
}

export default CustomerAppointmentSummary;
