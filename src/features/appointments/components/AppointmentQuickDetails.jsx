import {
    FiUser,
    FiMapPin,
    FiPackage,
    FiCalendar,
    FiClock,
    FiEye,
    FiEdit2,
    FiArchive,
    FiRotateCcw,
    FiClipboard,
} from "react-icons/fi";

import AppointmentStatus from "./AppointmentStatus";

function AppointmentQuickDetails({
    appointment = null,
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
    // NO SELECTED APPOINTMENT
    // ==========================================

    if (!appointment) {
        return (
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
        );
    }


    // ==========================================
    // APPOINTMENT QUICK DETAILS
    // ==========================================

    return (
        <article className="flex w-full min-w-0 flex-col
                            gap-4 p-3 md:p-4 lg:p-5
                            text-[#1C1C1C]">

            {/* ================================== */}
            {/* 01. HEADER                         */}
            {/* ================================== */}

            <div className="flex min-w-0 items-center
                            justify-between gap-2">

                <h3 className="text-sm md:text-base
                               font-semibold">

                    Appointment Details

                </h3>

                <FiClipboard className="h-5 w-5 shrink-0
                                        text-[#755B43]" />

            </div>


            {/* ================================== */}
            {/* 02. APPOINTMENT CODE AND STATUS    */}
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
            {/* 03. CUSTOMER INFORMATION           */}
            {/* ================================== */}

            <section className="flex min-w-0 flex-col
                                gap-3 border-t
                                border-[#E8E5E1] pt-4">

                <h4 className="text-xs font-semibold">

                    Customer Information

                </h4>

                <div className="flex min-w-0
                                items-center gap-3">

                    {/* Customer Icon */}
                    <div className="flex h-10 w-10 shrink-0
                                    items-center justify-center
                                    rounded-lg bg-[#F1E7DC]
                                    text-[#755B43]">

                        <FiUser className="h-5 w-5" />

                    </div>

                    {/* Customer Name and Phone */}
                    <div className="min-w-0">

                        <p className="break-words text-sm
                                      font-semibold">

                            {appointment.customer?.name ?? "—"}

                        </p>

                        <p className="mt-1 break-words
                                      text-xs text-[#666666]">

                            {appointment.customer?.phone ?? "—"}

                        </p>

                    </div>

                </div>

            </section>


            {/* ================================== */}
            {/* 04. APPOINTMENT INFORMATION        */}
            {/* ================================== */}

            <section className="flex min-w-0 flex-col
                                gap-3 border-t
                                border-[#E8E5E1] pt-4">

                <h4 className="text-xs font-semibold">

                    Appointment Information

                </h4>


                {/* BRANCH */}
                {showBranch && (
                    <div className="flex min-w-0
                                    items-center gap-3">

                        <div className="flex h-9 w-9 shrink-0
                                        items-center justify-center
                                        rounded-lg bg-[#F8F4EF]
                                        text-[#755B43]">

                            <FiMapPin className="h-4 w-4" />

                        </div>

                        <div className="min-w-0">

                            <p className="text-[11px]
                                          text-[#666666]">

                                Branch

                            </p>

                            <p className="mt-0.5 break-words
                                          text-xs font-medium">

                                {appointment.branch?.name ?? "—"}

                            </p>

                        </div>

                    </div>
                )}


                {/* PACKAGE */}
                <div className="flex min-w-0
                                items-center gap-3">

                    <div className="flex h-9 w-9 shrink-0
                                    items-center justify-center
                                    rounded-lg bg-[#F8F4EF]
                                    text-[#755B43]">

                        <FiPackage className="h-4 w-4" />

                    </div>

                    <div className="min-w-0">

                        <p className="text-[11px] text-[#666666]">

                            Package

                        </p>

                        <p className="mt-0.5 break-words
                                      text-xs font-medium">

                            {appointment.package_name ?? "—"}

                        </p>

                    </div>

                </div>


                {/* APPOINTMENT DATE */}
                <div className="flex min-w-0
                                items-center gap-3">

                    <div className="flex h-9 w-9 shrink-0
                                    items-center justify-center
                                    rounded-lg bg-[#F8F4EF]
                                    text-[#755B43]">

                        <FiCalendar className="h-4 w-4" />

                    </div>

                    <div className="min-w-0">

                        <p className="text-[11px] text-[#666666]">

                            Appointment Date

                        </p>

                        <p className="mt-0.5 text-xs font-medium">

                            {formatDate(
                                appointment.appointment_date
                            )}

                        </p>

                    </div>

                </div>


                {/* APPOINTMENT TIME */}
                <div className="flex min-w-0
                                items-center gap-3">

                    <div className="flex h-9 w-9 shrink-0
                                    items-center justify-center
                                    rounded-lg bg-[#F8F4EF]
                                    text-[#755B43]">

                        <FiClock className="h-4 w-4" />

                    </div>

                    <div className="min-w-0">

                        <p className="text-[11px] text-[#666666]">

                            Appointment Time

                        </p>

                        <p className="mt-0.5 text-xs font-medium">

                            {formatTime(appointment.start_time)}

                            {" – "}

                            {formatTime(appointment.end_time)}

                        </p>

                    </div>

                </div>

            </section>


            {/* ================================== */}
            {/* 05. PRICE SUMMARY                  */}
            {/* ================================== */}

            <section className="flex min-w-0 flex-col
                                gap-3 rounded-lg
                                bg-[#F8F4EF] p-3">

                {/* Total Amount */}
                <div className="flex flex-wrap items-center
                                justify-between gap-2">

                    <span className="text-xs font-medium">

                        Total Amount

                    </span>

                    <span className="text-base font-semibold
                                     tabular-nums">

                        {formatCurrency(appointment.total_amount)}

                    </span>

                </div>


                {/* Required Deposit */}
                <div className="flex flex-wrap items-center
                                justify-between gap-2
                                border-t border-[#E8E5E1] pt-3">

                    <span className="text-xs text-[#666666]">

                        Required Deposit

                    </span>

                    <span className="text-sm font-medium
                                     tabular-nums">

                        {formatCurrency(appointment.deposit_amount)}

                    </span>

                </div>

            </section>


            {/* ================================== */}
            {/* 06. ACTION BUTTONS                 */}
            {/* ================================== */}

            <div className="flex min-w-0 flex-wrap
                            items-center gap-2">

                {/* VIEW DETAILS */}
                {onView && (
                    <button
                        type="button"
                        onClick={() => onView(appointment)}
                        className="inline-flex h-10 flex-1
                                   items-center justify-center gap-2
                                   rounded-lg bg-[#C5A68A]
                                   px-3 text-xs font-medium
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
                        className="flex h-10 w-10 shrink-0
                                   items-center justify-center
                                   rounded-lg border border-[#E8E5E1]
                                   bg-white text-[#755B43]
                                   cursor-pointer transition-colors
                                   hover:bg-[#F1E7DC]
                                   focus-visible:outline-2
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
                        className="flex h-10 w-10 shrink-0
                                   items-center justify-center
                                   rounded-lg border border-[#E8E5E1]
                                   bg-white text-[#DC4545]
                                   cursor-pointer transition-colors
                                   hover:bg-[#FBE6E6]
                                   focus-visible:outline-2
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
                        className="flex h-10 w-10 shrink-0
                                   items-center justify-center
                                   rounded-lg border border-[#E8E5E1]
                                   bg-white text-[#2E9D58]
                                   cursor-pointer transition-colors
                                   hover:bg-[#E5F3EA]
                                   focus-visible:outline-2
                                   focus-visible:outline-[#18723D]"
                    >

                        <FiRotateCcw className="h-4 w-4" />

                    </button>
                )}

            </div>

        </article>
    );
}

export default AppointmentQuickDetails;