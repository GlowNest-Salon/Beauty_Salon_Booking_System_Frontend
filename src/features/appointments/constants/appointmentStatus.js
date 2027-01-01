
export const APPOINTMENT_STATUS = {
    PENDING_PAYMENT: "pending_payment",
    CONFIRMED: "confirmed",
    IN_PROGRESS: "in_progress",
    COMPLETED: "completed",
    CANCELLED: "cancelled",
    EXPIRED: "expired",
    NO_SHOW: "no_show",
};

export const APPOINTMENT_STATUS_CONFIG = {

    [APPOINTMENT_STATUS.PENDING_PAYMENT]: {
        label: "Pending Payment",
        color: "#E99A32",
        backgroundColor: "#E99A321A",
    },

    [APPOINTMENT_STATUS.CONFIRMED]: {
        label: "Confirmed",
        color: "#2E9D58",
        backgroundColor: "#2E9D581A",
    },

    [APPOINTMENT_STATUS.IN_PROGRESS]: {
        label: "In Progress",
        color: "#1C1C1C",
        backgroundColor: "#F1E7DC",
    },

    [APPOINTMENT_STATUS.COMPLETED]: {
        label: "Completed",
        color: "#2E9D58",
        backgroundColor: "#2E9D581A",
    },

    [APPOINTMENT_STATUS.CANCELLED]: {
        label: "Cancelled",
        color: "#DC4545",
        backgroundColor: "#DC45451A",
    },

    [APPOINTMENT_STATUS.EXPIRED]: {
        label: "Expired",
        color: "#666666",
        backgroundColor: "#E8E5E1",
    },

    [APPOINTMENT_STATUS.NO_SHOW]: {
        label: "No Show",
        color: "#DC4545",
        backgroundColor: "#DC45451A",
    },

};

export const DEFAULT_STATUS_CONFIG = {
    label: "Unknown Status",
    color: "#666666",
    backgroundColor: "#F8F4EF",
};
