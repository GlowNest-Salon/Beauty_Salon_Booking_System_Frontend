import {
    FiClock,
    FiCheckCircle,
    FiRefreshCw,
    FiCheckSquare,
    FiXCircle,
    FiAlertCircle,
    FiUserX,
} from "react-icons/fi";

// ==========================================
// APPOINTMENT STATUS CONFIGURATION
// ==========================================

const STATUS_CONFIG = {
    // pending: {
    //     label: "Pending",
    //     icon: FiClock,
    //     className: "bg-[#FFF1DC] text-[#98600F]",
    // },

    pending_payment: {
        label: "Pending",
        icon: FiClock,
        className: "bg-[#FFF1DC] text-[#98600F]",
    },

    confirmed: {
        label: "Confirmed",
        icon: FiCheckCircle,
        className: "bg-[#E5F3EA] text-[#18723D]",
    },

    in_progress: {
        label: "In Progress",
        icon: FiRefreshCw,
        className: "bg-[#E5EDF9] text-[#245A9C]",
    },

    completed: {
        label: "Completed",
        icon: FiCheckSquare,
        className: "bg-[#E5F3EA] text-[#18723D]",
    },

    cancelled: {
        label: "Cancelled",
        icon: FiXCircle,
        className: "bg-[#FBE6E6] text-[#B32929]",
    },

    expired: {
        label: "Expired",
        icon: FiClock,
        className: "bg-[#F1F1F1] text-[#666666]",
    },

    no_show: {
        label: "No Show",
        icon: FiUserX,
        className: "bg-[#F1E7DC] text-[#755B43]",
    },
};

// ==========================================
// DEFAULT STATUS CONFIGURATION
// ==========================================

const DEFAULT_STATUS_CONFIG = {
    label: "Unknown",
    icon: FiAlertCircle,
    className: "bg-[#F1F1F1] text-[#666666]",
};

// ==========================================
// GET STATUS CONFIGURATION
// ==========================================

export function getAppointmentStatusConfig(status) {
    return Object.hasOwn(STATUS_CONFIG, status)
        ? STATUS_CONFIG[status]
        : DEFAULT_STATUS_CONFIG;
}

// ==========================================
// APPOINTMENT STATUS COMPONENT
// ==========================================

function AppointmentStatus({ status }) {
    const config = getAppointmentStatusConfig(status);

    const Icon = config.icon;

    return (
        <span
            className={`
                inline-flex w-fit shrink-0
                items-center justify-center
                gap-1 sm:gap-1.5
                rounded-full
                px-2 py-1
                sm:px-2.5
                text-[10px] sm:text-xs
                font-medium leading-tight
                whitespace-nowrap
                ${config.className}
            `}
        >
            {/* STATUS ICON */}
            <Icon
                className="
                    h-3 w-3 sm:h-3.5 sm:w-3.5
                    shrink-0
                "
                aria-hidden="true"
            />

            {/* STATUS LABEL */}
            <span>{config.label}</span>
        </span>
    );
}

export default AppointmentStatus;
