
import {
    FiCalendar,
    FiClock,
    FiCheckCircle,
    FiRefreshCw,
    FiCheckSquare,
    FiXCircle,
    FiUserX,
} from "react-icons/fi";


// ==========================================
// SUMMARY CARD CONFIGURATION
// ==========================================

const SUMMARY_CARDS = [
    {
        key: "total",
        status: "",
        label: "Total Appointments",
        mobileLabel: "Total",
        icon: FiCalendar,
        iconClass: "bg-[#F1E7DC] text-[#755B43]",
    },

    {
        key: "pending_payment",
        status: "pending_payment",
        label: "Pending Payment",
        icon: FiClock,
        iconClass: "bg-[#FFF1DC] text-[#98600F]",
    },

    {
        key: "confirmed",
        status: "confirmed",
        label: "Confirmed",
        icon: FiCheckCircle,
        iconClass: "bg-[#E5F3EA] text-[#18723D]",
    },

    {
        key: "in_progress",
        status: "in_progress",
        label: "In Progress",
        icon: FiRefreshCw,
        iconClass: "bg-[#E5EDF9] text-[#245A9C]",
    },

    {
        key: "completed",
        status: "completed",
        label: "Completed",
        icon: FiCheckSquare,
        iconClass: "bg-[#E5F3EA] text-[#18723D]",
    },

    {
        key: "cancelled",
        status: "cancelled",
        label: "Cancelled",
        icon: FiXCircle,
        iconClass: "bg-[#FBE6E6] text-[#B32929]",
    },

    {
        key: "no_show",
        status: "no_show",
        label: "No Show",
        icon: FiUserX,
        iconClass: "bg-[#F1E7DC] text-[#755B43]",
    },
];


// ==========================================
// APPOINTMENT SUMMARY COMPONENT
// ==========================================

function AppointmentSummary({
    summary = {},
    activeStatus = "",
    onStatusChange,
    loading = false,
}) {

    return (
        <section
            aria-busy={loading}
            className="
                grid w-full min-w-0
                grid-cols-2
                sm:grid-cols-3
                lg:grid-cols-4
                2xl:grid-cols-7
                gap-2 sm:gap-3
            "
        >

            {SUMMARY_CARDS.map((card) => {

                const Icon = card.icon;

                const isActive =
                    activeStatus === card.status;

                const value = loading
                    ? "—"
                    : (summary?.[card.key] ?? "—");

                return (

                    <button
                        key={card.key}
                        type="button"
                        onClick={() =>
                            onStatusChange?.(card.status)
                        }
                        aria-pressed={isActive}
                        disabled={loading}
                        className={`
                            flex min-w-0 items-center
                            gap-2 sm:gap-3
                            rounded-xl border
                            bg-white p-2 sm:p-3
                            text-left cursor-pointer
                            transition-colors

                            hover:border-[#C5A68A]
                            hover:bg-[#F8F4EF]

                            focus-visible:outline-2
                            focus-visible:outline-offset-2
                            focus-visible:outline-[#C5A68A]

                            disabled:cursor-not-allowed
                            disabled:opacity-60

                            ${
                                isActive
                                    ? "border-[#C5A68A]"
                                    : "border-[#E8E5E1]"
                            }
                        `}
                    >

                        {/* STATUS ICON */}
                        <div
                            className={`
                                flex h-7 w-7
                                sm:h-8 sm:w-8
                                lg:h-9 lg:w-9
                                shrink-0 items-center
                                justify-center rounded-full

                                ${card.iconClass}
                            `}
                        >
                            <Icon
                                className="
                                    h-3.5 w-3.5
                                    sm:h-4 sm:w-4
                                "
                                aria-hidden="true"
                            />
                        </div>


                        {/* LABEL AND NUMBER */}
                        <div className="min-w-0">

                            <p className="
                                text-[11px] sm:text-xs
                                text-[#666666]
                            ">

                                {card.mobileLabel ? (

                                    <>
                                        <span className="sm:hidden">
                                            {card.mobileLabel}
                                        </span>

                                        <span className="hidden sm:inline">
                                            {card.label}
                                        </span>
                                    </>

                                ) : (

                                    card.label

                                )}

                            </p>

                            <h3 className="
                                mt-0.5
                                text-base sm:text-lg
                                font-semibold leading-tight
                                text-[#1C1C1C]
                            ">
                                {value}
                            </h3>

                        </div>

                    </button>

                );

            })}

        </section>
    );
}

export default AppointmentSummary;
