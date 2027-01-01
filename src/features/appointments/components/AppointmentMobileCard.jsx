import {
    FiMapPin,
    FiPackage,
    FiCalendar,
    FiClock,
    FiEye,
    FiEdit2,
    FiArchive,
    FiRotateCcw,
} from "react-icons/fi";

import AppointmentStatus from "./AppointmentStatus";

function AppointmentMobileCard({
    appointment,
    showBranch = true,
    isArchived = false,
    onView,
    onEdit,
    onDelete,
    onRestore,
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
        if (typeof time !== "string" || !time) {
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
    // VALIDATE APPOINTMENT
    // ==========================================

    if (!appointment) {
        return null;
    }


    // ==========================================
    // MOBILE APPOINTMENT CARD
    // ==========================================

    return (
        <article className="flex w-full min-w-0 flex-col
                            gap-3 rounded-xl border
                            border-[#E8E5E1] bg-white p-3">

            {/* ================================== */}
            {/* 01. APPOINTMENT CODE AND STATUS    */}
            {/* ================================== */}

            <div className="flex min-w-0 flex-wrap
                            items-center justify-between gap-2">

                <span className="rounded-md bg-[#F1E7DC]
                                 px-2 py-1 text-xs
                                 font-medium text-[#755B43]">

                    {appointment.appointment_code ?? "—"}

                </span>

                <AppointmentStatus
                    status={appointment.status}
                />

            </div>


            {/* ================================== */}
            {/* 02. CUSTOMER INFORMATION           */}
            {/* ================================== */}

            <div className="min-w-0">

                <h3 className="break-words text-sm
                               font-semibold text-[#1C1C1C]">

                    {appointment.customer?.name ?? "—"}

                </h3>

                <p className="mt-1 break-words text-xs
                              text-[#666666]">

                    {appointment.customer?.phone ?? "—"}

                </p>

            </div>


            {/* ================================== */}
            {/* 03. APPOINTMENT INFORMATION        */}
            {/* ================================== */}

            <section className="flex min-w-0 flex-col
                                gap-3 border-t
                                border-[#E8E5E1] pt-3">


                {/* BRANCH */}
                {showBranch && (
                    <div className="flex min-w-0 items-center
                                    gap-2 text-xs text-[#1C1C1C]">

                        <FiMapPin className="h-4 w-4 shrink-0
                                             text-[#755B43]" />

                        <span className="min-w-0 break-words">

                            {appointment.branch?.name ?? "—"}

                        </span>

                    </div>
                )}


                {/* PACKAGE */}
                <div className="flex min-w-0 items-center
                                gap-2 text-xs text-[#1C1C1C]">

                    <FiPackage className="h-4 w-4 shrink-0
                                          text-[#755B43]" />

                    <span className="min-w-0 break-words">

                        {appointment.package_name ?? "—"}

                    </span>

                </div>


                {/* APPOINTMENT DATE */}
                <div className="flex min-w-0 items-center
                                gap-2 text-xs text-[#1C1C1C]">

                    <FiCalendar className="h-4 w-4 shrink-0
                                           text-[#755B43]" />

                    <span>

                        {formatDate(appointment.appointment_date)}

                    </span>

                </div>


                {/* APPOINTMENT TIME */}
                <div className="flex min-w-0 items-center
                                gap-2 text-xs text-[#1C1C1C]">

                    <FiClock className="h-4 w-4 shrink-0
                                        text-[#755B43]" />

                    <span>

                        {formatTime(appointment.start_time)}

                        {" – "}

                        {formatTime(appointment.end_time)}

                    </span>

                </div>

            </section>


            {/* ================================== */}
            {/* 04. PRICE SUMMARY                  */}
            {/* ================================== */}

            <section className="grid min-w-0 grid-cols-2
                                gap-3 rounded-lg
                                bg-[#F8F4EF] p-3">


                {/* TOTAL AMOUNT */}
                <div className="min-w-0">

                    <p className="text-[11px] text-[#666666]">

                        Total Amount

                    </p>

                    <p className="mt-1 break-words text-base
                                  font-semibold tabular-nums
                                  text-[#1C1C1C]">

                        {formatCurrency(appointment.total_amount)}

                    </p>

                </div>


                {/* REQUIRED DEPOSIT */}
                <div className="min-w-0 border-l
                                border-[#E8E5E1] pl-3">

                    <p className="text-[11px] text-[#666666]">

                        Required Deposit

                    </p>

                    <p className="mt-1 break-words text-base
                                  font-semibold tabular-nums
                                  text-[#1C1C1C]">

                        {formatCurrency(appointment.deposit_amount)}

                    </p>

                </div>

            </section>


            {/* ================================== */}
            {/* 05. ACTION BUTTONS                 */}
            {/* ================================== */}

            <div className="flex min-w-0 flex-wrap
                            items-center gap-2">


                {/* VIEW DETAILS */}
                {onView && (
                    <button
                        type="button"
                        onClick={() => onView(appointment)}
                        className="inline-flex h-11 flex-1
                                   items-center justify-center gap-2
                                   rounded-lg bg-[#C5A68A]
                                   px-3 text-xs font-medium
                                   text-[#1C1C1C]
                                   cursor-pointer transition-colors
                                   hover:bg-[#D8BFA5]

                                   focus-visible:outline-2
                                   focus-visible:outline-offset-2
                                   focus-visible:outline-[#755B43]"
                    >

                        <FiEye className="h-4 w-4 shrink-0" />

                        View Details

                    </button>
                )}


                {/* EDIT APPOINTMENT */}
                {!isArchived && onEdit && (
                    <button
                        type="button"
                        title="Edit appointment"
                        aria-label="Edit appointment"
                        onClick={() => onEdit(appointment)}
                        className="flex h-11 w-11 shrink-0
                                   items-center justify-center
                                   rounded-lg border border-[#E8E5E1]
                                   bg-white text-[#755B43]
                                   cursor-pointer transition-colors
                                   hover:bg-[#F1E7DC]

                                   focus-visible:outline-2
                                   focus-visible:outline-offset-2
                                   focus-visible:outline-[#755B43]"
                    >

                        <FiEdit2 className="h-4 w-4" />

                    </button>
                )}


                {/* ARCHIVE APPOINTMENT */}
                {!isArchived && onDelete && (
                    <button
                        type="button"
                        title="Archive appointment"
                        aria-label="Archive appointment"
                        onClick={() => onDelete(appointment)}
                        className="flex h-11 w-11 shrink-0
                                   items-center justify-center
                                   rounded-lg border border-[#E8E5E1]
                                   bg-white text-[#DC4545]
                                   cursor-pointer transition-colors
                                   hover:bg-[#FBE6E6]

                                   focus-visible:outline-2
                                   focus-visible:outline-offset-2
                                   focus-visible:outline-[#DC4545]"
                    >

                        <FiArchive className="h-4 w-4" />

                    </button>
                )}


                {/* RESTORE APPOINTMENT */}
                {isArchived && onRestore && (
                    <button
                        type="button"
                        title="Restore appointment"
                        aria-label="Restore appointment"
                        onClick={() => onRestore(appointment)}
                        className="flex h-11 w-11 shrink-0
                                   items-center justify-center
                                   rounded-lg border border-[#E8E5E1]
                                   bg-white text-[#2E9D58]
                                   cursor-pointer transition-colors
                                   hover:bg-[#E5F3EA]

                                   focus-visible:outline-2
                                   focus-visible:outline-offset-2
                                   focus-visible:outline-[#18723D]"
                    >

                        <FiRotateCcw className="h-4 w-4" />

                    </button>
                )}

            </div>

        </article>
    );
}

export default AppointmentMobileCard;