import {
    APPOINTMENT_TIMEZONE,
    APPOINTMENT_LOCALE,
    APPOINTMENT_CURRENCY,
    CURRENCY_LOCALE,
    DATE_FORMAT_OPTIONS,
    DATETIME_FORMAT_OPTIONS,
    DEFAULT_DISPLAY_VALUE,
} from "../constants/appointmentConfig";

import {
    APPOINTMENT_STATUS_CONFIG,
    DEFAULT_STATUS_CONFIG,
} from "../constants/appointmentStatus";



// INTERNAL TIMESTAMP PARSER
const parseTimestamp = (value) => {

    if (typeof value !== "string") {
        return null;
    }

    // Require an explicit timezone: Z or +07:00.
    if (!/T.*(?:Z|[+-]\d{2}:\d{2})$/i.test(value)) {
        return null;
    }

    const date = new Date(value);

    return Number.isNaN(date.getTime()) ? null : date;
};


// FORMAT APPOINTMENT DATE
// Example: 2026-12-23 -> 23 Dec 2026
export const formatDate = (date) => {

    if (!date || typeof date !== "string") {
        return DEFAULT_DISPLAY_VALUE;
    }

    // Preserve date-only values without timezone conversion.
    if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {

        const parsedDate = new Date(`${date}T00:00:00Z`);

        if (
            Number.isNaN(parsedDate.getTime()) ||
            parsedDate.toISOString().slice(0, 10) !== date
        ) {
            return DEFAULT_DISPLAY_VALUE;
        }

        return parsedDate.toLocaleDateString(
            APPOINTMENT_LOCALE,
            {
                ...DATE_FORMAT_OPTIONS,
                timeZone: "UTC",
            }
        );
    }

    const parsedDate = parseTimestamp(date);

    if (!parsedDate) {
        return DEFAULT_DISPLAY_VALUE;
    }

    return parsedDate.toLocaleDateString(
        APPOINTMENT_LOCALE,
        DATE_FORMAT_OPTIONS
    );
};


// GET APPOINTMENT DATE PARTS
// Example: 2026-12-23
// Output: { month: "DEC", day: "23", year: "2026" }
export const getDateParts = (value) => {

    const fallback = {
        month: DEFAULT_DISPLAY_VALUE,
        day: DEFAULT_DISPLAY_VALUE,
        year: DEFAULT_DISPLAY_VALUE,
    };

    if (!value || typeof value !== "string") {
        return fallback;
    }

    let date;
    let timeZone = APPOINTMENT_TIMEZONE;

    // Preserve date-only values without timezone conversion.
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {

        date = new Date(`${value}T00:00:00Z`);

        if (
            Number.isNaN(date.getTime()) ||
            date.toISOString().slice(0, 10) !== value
        ) {
            return fallback;
        }

        timeZone = "UTC";

    } else {

        date = parseTimestamp(value);

        if (!date) {
            return fallback;
        }
    }

    const parts = new Intl.DateTimeFormat(
        APPOINTMENT_LOCALE,
        {
            month: "short",
            day: "2-digit",
            year: "numeric",
            timeZone,
        }
    ).formatToParts(date);

    return {
        month: parts.find(
            part => part.type === "month"
        )?.value.toUpperCase() ?? DEFAULT_DISPLAY_VALUE,

        day: parts.find(
            part => part.type === "day"
        )?.value ?? DEFAULT_DISPLAY_VALUE,

        year: parts.find(
            part => part.type === "year"
        )?.value ?? DEFAULT_DISPLAY_VALUE,
    };
};


// FORMAT APPOINTMENT TIME
// Example: 14:30:00 -> 02:30 PM
export const formatTime = (time) => {

    if (!time || typeof time !== "string") {
        return DEFAULT_DISPLAY_VALUE;
    }

    const match = time.match(
        /^([01]\d|2[0-3]):([0-5]\d)(?::[0-5]\d)?$/
    );

    if (!match) {
        return DEFAULT_DISPLAY_VALUE;
    }

    const hours = Number(match[1]);
    const minutes = match[2];

    const period = hours >= 12 ? "PM" : "AM";

    const formattedHours = String(hours % 12 || 12)
        .padStart(2, "0");

    return `${formattedHours}:${minutes} ${period}`;
};

// FORMAT APPOINTMENT TIME RANGE
// Example: 09:00 - 10:30
// Output: 09:00 AM – 10:30 AM
export const formatTimeRange = (startTime, endTime) => {

    const start = formatTime(startTime);
    const end = formatTime(endTime);

    if (
        start === DEFAULT_DISPLAY_VALUE ||
        end === DEFAULT_DISPLAY_VALUE
    ) {
        return DEFAULT_DISPLAY_VALUE;
    }

    return `${start} – ${end}`;
};


// FORMAT DATETIME WITH BUSINESS TIMEZONE
// Used for created_at, expires_at, paid_at, etc.
export const formatDateTime = (dateTime) => {

    const parsedDate = parseTimestamp(dateTime);

    if (!parsedDate) {
        return DEFAULT_DISPLAY_VALUE;
    }

    return parsedDate.toLocaleString(
        APPOINTMENT_LOCALE,
        DATETIME_FORMAT_OPTIONS
    );
};

// GET BUSINESS DATE
// Returns YYYY-MM-DD in Cambodia timezone
export const getBusinessDate = (serverTime) => {

    const date = parseTimestamp(serverTime);

    if (!date) {
        return null;
    }

    const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: APPOINTMENT_TIMEZONE,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).formatToParts(date);

    const year = parts.find(
        part => part.type === "year"
    ).value;

    const month = parts.find(
        part => part.type === "month"
    ).value;

    const day = parts.find(
        part => part.type === "day"
    ).value;

    return `${year}-${month}-${day}`;
};


// FORMAT CURRENCY
// Example: 50 -> $50.00
export const formatCurrency = (
    amount,
    currency = APPOINTMENT_CURRENCY
) => {

    if (
        amount == null ||
        !["number", "string"].includes(typeof amount) ||
        String(amount).trim() === ""
    ) {
        return DEFAULT_DISPLAY_VALUE;
    }

    const value = Number(amount);

    if (!Number.isFinite(value)) {
        return DEFAULT_DISPLAY_VALUE;
    }

    try {

        return new Intl.NumberFormat(CURRENCY_LOCALE, {
            style: "currency",
            currency,
        }).format(value);

    } catch {

        return DEFAULT_DISPLAY_VALUE;
    }
};

// FORMAT DURATION
// Example: 90 -> 1h 30m
export const formatDuration = (duration) => {

    if (
        duration == null ||
        !["number", "string"].includes(typeof duration) ||
        String(duration).trim() === ""
    ) {
        return DEFAULT_DISPLAY_VALUE;
    }

    const value = Number(duration);

    if (!Number.isInteger(value) || value < 0) {
        return DEFAULT_DISPLAY_VALUE;
    }

    const hours = Math.floor(value / 60);
    const minutes = value % 60;

    if (hours === 0) {
        return `${minutes}m`;
    }

    if (minutes === 0) {
        return `${hours}h`;
    }

    return `${hours}h ${minutes}m`;
};



// GET APPOINTMENT DURATION
// Example: 10:00:00 - 11:45:00 -> 105 minutes
export const getAppointmentDuration = (
    startTime,
    endTime
) => {

    function toMinutes(time) {

        if (typeof time !== "string") {
            return null;
        }

        const match = time.match(
            /^([01]\d|2[0-3]):([0-5]\d)(?::[0-5]\d)?$/
        );

        if (!match) {
            return null;
        }

        const hours = Number(match[1]);
        const minutes = Number(match[2]);

        return hours * 60 + minutes;
    }

    const start = toMinutes(startTime);
    const end = toMinutes(endTime);

    if (
        start === null ||
        end === null ||
        end <= start
    ) {
        return null;
    }

    return end - start;
};


// GET APPOINTMENT STATUS CONFIGURATION
export const getStatusConfig = (status) => {

    return Object.hasOwn(APPOINTMENT_STATUS_CONFIG, status)
        ? APPOINTMENT_STATUS_CONFIG[status]
        : DEFAULT_STATUS_CONFIG;
};


// GET CUSTOMER PAYMENT LABEL
// Used for Customer Appointment Card
export const getPaymentLabel = (appointment) => {

    if (!appointment || typeof appointment !== "object") {
        return null;
    }

    const paymentStatus = appointment.payment_status;
    const depositStatus = appointment.deposit_status;

    // Fully paid appointment
    if (
        paymentStatus === "paid" ||
        paymentStatus === "fully_paid"
    ) {
        return "Paid in Full";
    }

    // Refunded payment
    if (paymentStatus === "refunded") {
        return "Refunded";
    }

    // Deposit requirement has been paid
    if (depositStatus === "paid") {
        return "Deposit Paid";
    }

    // Customer has made a partial payment
    if (paymentStatus === "partially_paid") {
        return "Partially Paid";
    }

    // No payment received
    if (paymentStatus === "unpaid") {
        return "Unpaid";
    }

    // Unknown or unavailable payment information
    return null;
};

// GET CUSTOMER / STYLIST INITIALS
// Example: Sok Dara -> SD
export const getInitials = (name) => {

    if (typeof name !== "string" || !name.trim()) {
        return "?";
    }

    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(word => word.charAt(0).toUpperCase())
        .join("");
};


// GET REMAINING PAYMENT TIME IN SECONDS
// Both timestamps must come from the backend.
export const getRemainingSeconds = (
    expiresAt,
    serverTime
) => {

    const expiry = parseTimestamp(expiresAt);
    const server = parseTimestamp(serverTime);

    if (!expiry || !server) {
        return null;
    }

    const difference = expiry.getTime() - server.getTime();

    return Math.max(0, Math.ceil(difference / 1000));
};

// FORMAT PAYMENT COUNTDOWN
// Example: 125 seconds -> 02:05
export const formatCountdown = (seconds) => {

    if (
        seconds == null ||
        !["number", "string"].includes(typeof seconds) ||
        String(seconds).trim() === ""
    ) {
        return DEFAULT_DISPLAY_VALUE;
    }

    const value = Number(seconds);

    if (!Number.isFinite(value)) {
        return DEFAULT_DISPLAY_VALUE;
    }

    const totalSeconds = Math.max(0, Math.floor(value));

    const minutes = Math.floor(totalSeconds / 60);
    const remainingSeconds = totalSeconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
};
