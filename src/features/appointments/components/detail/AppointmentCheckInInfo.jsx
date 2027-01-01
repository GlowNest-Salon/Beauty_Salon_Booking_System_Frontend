import {
    FiUserCheck,
    FiClock,
    FiCalendar,
    FiUser,
    FiInfo,
} from "react-icons/fi";

// Format datetime using Cambodia timezone.
function formatDateTime(value) {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "—";

    return new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Phnom_Penh",
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
    }).format(date);
}

// Reusable information row.
function InfoItem({ icon: Icon, label, value }) {
    return (
        <div className="flex min-w-0 items-center gap-3">
            <div className="
                flex h-10 w-10 shrink-0
                items-center justify-center
                rounded-lg bg-[#F8F4EF]
                text-[#80674F]
            ">
                <Icon className="h-4 w-4" />
            </div>

            <div className="min-w-0">
                <p className="text-xs text-[#666666]">
                    {label}
                </p>

                <p className="
                    mt-1 break-words text-sm
                    font-medium text-[#1C1C1C]
                ">
                    {value}
                </p>
            </div>
        </div>
    );
}

function AppointmentCheckInInfo({ appointment }) {
    if (!appointment) return null;

    const isCheckedIn = appointment.is_checked_in === true;

    const status = appointment.status;

    const graceMinutes =
        appointment.no_show_grace_minutes;

    // Determine customer arrival state.
    let arrivalStatus = {
        label: "Not eligible",
        className: "bg-[#F1E7DC] text-[#80674F]",
        message: "Check-in is available after booking confirmation.",
    };

    if (isCheckedIn) {
        arrivalStatus = {
            label: "Checked in",
            className: "bg-[#E5F3EA] text-[#2E9D58]",
            message: "The customer has arrived at the salon.",
        };
    } else if (status === "no_show") {
        arrivalStatus = {
            label: "No Show",
            className: "bg-[#FBE6E6] text-[#DC4545]",
            message: "The customer was marked as no-show.",
        };
    } else if (status === "confirmed") {
        arrivalStatus = {
            label: "Awaiting arrival",
            className: "bg-[#FFF0D9] text-[#925A12]",
            message: "Waiting for the customer to check in.",
        };
    } else if (status === "cancelled") {
        arrivalStatus = {
            label: "Cancelled",
            className: "bg-[#FBE6E6] text-[#DC4545]",
            message: "This appointment has been cancelled.",
        };
    } else if (status === "expired") {
        arrivalStatus = {
            label: "Expired",
            className: "bg-[#F1F1F1] text-[#666666]",
            message: "This reservation has expired.",
        };
    } else if (
        status === "completed" ||
        status === "in_progress"
    ) {
        arrivalStatus = {
            label: "Not recorded",
            className: "bg-[#F1F1F1] text-[#666666]",
            message: "No check-in information was recorded.",
        };
    }

    return (
        <section className="
            w-full min-w-0 overflow-hidden
            rounded-xl border border-[#E8E5E1]
            bg-white
        ">

            {/* CARD HEADER */}

            <div className="
                flex items-center gap-2.5
                border-b border-[#E8E5E1]
                px-4 py-4
            ">
                <FiUserCheck className="
                    h-5 w-5 shrink-0 text-[#80674F]
                " />

                <h2 className="
                    text-sm font-semibold
                    text-[#1C1C1C] sm:text-base
                ">
                    Check-in Information
                </h2>
            </div>

            {/* CARD CONTENT */}

            <div className="space-y-4 p-4">

                {/* ARRIVAL STATUS */}

                <div className="
                    flex flex-wrap items-center
                    justify-between gap-2
                ">
                    <span className="text-xs text-[#666666]">
                        Arrival Status
                    </span>

                    <span
                        className={`
                            rounded-full px-2.5 py-1
                            text-xs font-medium
                            ${arrivalStatus.className}
                        `}
                    >
                        {arrivalStatus.label}
                    </span>
                </div>

                <div className="border-t border-[#E8E5E1]" />

                {/* CHECK-IN TIME */}

                <InfoItem
                    icon={FiClock}
                    label="Checked-in At"
                    value={formatDateTime(
                        appointment.checked_in_at
                    )}
                />

                {/* CHECK-IN STAFF */}

                <InfoItem
                    icon={FiUser}
                    label="Check-in Confirmed By"
                    value={
                        appointment.checked_in_by_name ||
                        "—"
                    }
                />

                {/* CHECK-IN DEADLINE */}

                <InfoItem
                    icon={FiCalendar}
                    label="Check-in Deadline"
                    value={formatDateTime(
                        appointment.check_in_deadline
                    )}
                />

                {/* GRACE PERIOD */}

                <InfoItem
                    icon={FiClock}
                    label="Grace Period"
                    value={
                        graceMinutes != null
                            ? `${graceMinutes} minutes`
                            : "—"
                    }
                />

                {/* STATUS MESSAGE */}

                <div className="
                    flex items-start gap-2.5
                    rounded-lg bg-[#F8F4EF]
                    p-3
                ">
                    <FiInfo className="
                        mt-0.5 h-4 w-4 shrink-0
                        text-[#80674F]
                    " />

                    <p className="
                        text-xs leading-relaxed
                        text-[#666666]
                    ">
                        {arrivalStatus.message}
                    </p>
                </div>

            </div>
        </section>
    );
}

export default AppointmentCheckInInfo;