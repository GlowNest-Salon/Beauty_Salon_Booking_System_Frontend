// TIMEZONE CONFIGURATION
export const APPOINTMENT_TIMEZONE = "Asia/Phnom_Penh";

// LOCALE CONFIGURATION
export const APPOINTMENT_LOCALE = "en-GB";

// CURRENCY CONFIGURATION
export const APPOINTMENT_CURRENCY = "USD";
export const CURRENCY_LOCALE = "en-US";

// DATE FORMAT CONFIGURATION
export const DATE_FORMAT_OPTIONS = {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timezone: APPOINTMENT_TIMEZONE,
}

// DATETIME FORMAT CONFIGURATION
export const DATETIME_FORMAT_OPTIONS = {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timezone: APPOINTMENT_TIMEZONE,
}

// DEFAULT DISPLAY VALUE
export const DEFAULT_DISPLAY_VALUE = "—"