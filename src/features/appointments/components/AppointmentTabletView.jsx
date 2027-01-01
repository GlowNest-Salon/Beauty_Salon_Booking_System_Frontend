import {
    FiCalendar,
    FiClock,
    FiChevronRight,
    FiMapPin,
    FiClipboard,
} from "react-icons/fi";

import AppointmentStatus from "./AppointmentStatus";

function AppointmentTabletView({
    appointments = [],
    selectedAppointment = null,
    onSelectAppointment,
    showBranch = true,
    children,
}) {

    // ==========================================
    // FORMAT CURRENCY
    // ==========================================

    function formatCurrency(amount) {
        if (amount == null || amount === "") {
            return "—";
        }

        const value = Number(amount);

        return Number.isFinite(value)
            ? `$${value.toFixed(2)}`
            : "—";
    }


    // ==========================================
    // FORMAT DATE
    // ==========================================

    function formatDate(date) {
        if (!date) {
            return "—";
        }

        const value = new Date(date);

        if (Number.isNaN(value.getTime())) {
            return "—";
        }

        return value.toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            timeZone: "Asia/Phnom_Penh",
        });
    }


    // ==========================================
    // FORMAT TIME
    // ==========================================

    function formatTime(time) {
        if (!time) {
            return "—";
        }

        const [hours, minutes] = time.split(":").map(Number);

        if (
            !Number.isInteger(hours) ||
            !Number.isInteger(minutes) ||
            hours < 0 ||
            hours > 23 ||
            minutes < 0 ||
            minutes > 59
        ) {
            return "—";
        }

        const period = hours >= 12 ? "PM" : "AM";
        const formattedHours = hours % 12 || 12;

        return `${formattedHours}:${String(minutes).padStart(2, "0")} ${period}`;
    }


    // ==========================================
    // EMPTY STATE
    // ==========================================

    if (appointments.length === 0) {
        return (
            <div className="flex flex-col items-center
                            justify-center gap-3 py-16
                            px-4 text-center">

                <div className="flex h-14 w-14 items-center
                                justify-center rounded-full
                                bg-[#F1E7DC] text-[#755B43]">

                    <FiCalendar className="h-7 w-7" />

                </div>

                <h3 className="text-sm font-semibold
                               text-[#1C1C1C]">

                    No appointments found

                </h3>

                <p className="text-xs text-[#666666]">
                    No records match your current filters.
                </p>

            </div>
        );
    }


    // ==========================================
    // MASTER-DETAIL LAYOUT
    // ==========================================

    return (
        <section className="grid w-full min-w-0
                            grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]
                            items-start gap-3 lg:gap-4">

            {/* ================================== */}
            {/* LEFT SIDE — APPOINTMENT LIST       */}
            {/* ================================== */}

            <div className="flex min-w-0 flex-col
                            rounded-xl border border-[#E8E5E1]
                            bg-white">

                {/* LIST HEADER */}
                <div className="flex items-center justify-between
                                gap-2 border-b border-[#E8E5E1]
                                px-3 py-3">

                    <h3 className="text-sm font-semibold
                                   text-[#1C1C1C]">

                        Appointments

                    </h3>

                    <span className="shrink-0 text-xs
                                     text-[#666666]">

                        {appointments.length} records

                    </span>

                </div>


                {/* APPOINTMENT RECORDS */}
                <div className="flex min-w-0 flex-col
                                gap-2 p-2 lg:p-3">

                    {appointments.map((appointment) => {

                        const isSelected =
                            selectedAppointment?.id === appointment.id;

                        return (
                            <button
                                key={appointment.id}
                                type="button"
                                onClick={() =>
                                    onSelectAppointment?.(appointment)
                                }
                                aria-pressed={isSelected}
                                className={`
                                    flex w-full min-w-0 flex-col
                                    gap-2 rounded-lg border
                                    p-3 text-left
                                    cursor-pointer transition-colors

                                    hover:bg-[#F8F4EF]
                                    hover:border-[#C5A68A]

                                    focus-visible:outline-2
                                    focus-visible:outline-offset-2
                                    focus-visible:outline-[#755B43]

                                    ${
                                        isSelected
                                            ? "border-[#C5A68A] bg-[#F8F4EF]"
                                            : "border-[#E8E5E1] bg-white"
                                    }
                                `}
                            >

                                {/* APPOINTMENT CODE AND STATUS */}
                                <div className="flex min-w-0
                                                flex-wrap items-center
                                                justify-between gap-2">

                                    <span className="text-xs font-medium
                                                     text-[#755B43]">

                                        {appointment.appointment_code ?? "—"}

                                    </span>

                                    <AppointmentStatus
                                        status={appointment.status}
                                    />

                                </div>


                                {/* CUSTOMER INFORMATION */}
                                <div className="min-w-0">

                                    <h4 className="truncate text-sm
                                                   font-semibold
                                                   text-[#1C1C1C]">

                                        {appointment.customer?.name ?? "—"}

                                    </h4>

                                    <p className="mt-1 truncate text-xs
                                                  text-[#666666]">

                                        {appointment.package_name ?? "—"}

                                    </p>

                                </div>


                                {/* BRANCH */}
                                {showBranch && (
                                    <div className="flex min-w-0
                                                    items-center gap-1.5
                                                    text-xs text-[#666666]">

                                        <FiMapPin className="h-3.5 w-3.5
                                                             shrink-0" />

                                        <span className="truncate">

                                            {appointment.branch?.name ?? "—"}

                                        </span>

                                    </div>
                                )}


                                {/* APPOINTMENT DATE */}
                                <div className="flex items-center
                                                gap-1.5 text-xs
                                                text-[#666666]">

                                    <FiCalendar className="h-3.5 w-3.5
                                                            shrink-0" />

                                    <span>
                                        {formatDate(
                                            appointment.appointment_date
                                        )}
                                    </span>

                                </div>


                                {/* APPOINTMENT TIME */}
                                <div className="flex items-center
                                                gap-1.5 text-xs
                                                text-[#666666]">

                                    <FiClock className="h-3.5 w-3.5
                                                         shrink-0" />

                                    <span>
                                        {formatTime(appointment.start_time)}
                                        {" – "}
                                        {formatTime(appointment.end_time)}
                                    </span>

                                </div>


                                {/* TOTAL AND ARROW */}
                                <div className="flex items-center
                                                justify-between gap-2
                                                border-t border-[#E8E5E1]
                                                pt-2">

                                    <span className="text-sm font-semibold
                                                     tabular-nums
                                                     text-[#1C1C1C]">

                                        {formatCurrency(
                                            appointment.total_amount
                                        )}

                                    </span>

                                    <FiChevronRight
                                        className={`
                                            h-4 w-4 shrink-0
                                            ${
                                                isSelected
                                                    ? "text-[#755B43]"
                                                    : "text-[#666666]"
                                            }
                                        `}
                                    />

                                </div>

                            </button>
                        );
                    })}

                </div>

            </div>


            {/* ================================== */}
            {/* RIGHT SIDE — APPOINTMENT DETAILS   */}
            {/* ================================== */}

            <div className="min-w-0 rounded-xl border
                            border-[#E8E5E1] bg-white">

                {children ?? (

                    <div className="flex min-h-[320px]
                                    flex-col items-center
                                    justify-center gap-3
                                    p-6 text-center">

                        <div className="flex h-14 w-14
                                        items-center justify-center
                                        rounded-full bg-[#F1E7DC]
                                        text-[#755B43]">

                            <FiClipboard className="h-7 w-7" />

                        </div>

                        <h3 className="text-sm font-semibold
                                       text-[#1C1C1C]">

                            Select an Appointment

                        </h3>

                        <p className="max-w-[240px] text-xs
                                      leading-relaxed text-[#666666]">

                            Select an appointment from the list
                            to view its information.

                        </p>

                    </div>

                )}

            </div>

        </section>
    );
}

export default AppointmentTabletView;