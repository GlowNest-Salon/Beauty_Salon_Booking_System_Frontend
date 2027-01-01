import {
    FiEye,
    FiEdit2,
    FiArchive,
    FiRotateCcw,
    FiCalendar,
} from "react-icons/fi";

import AppointmentStatus from "./AppointmentStatus";

function AppointmentTable({
    appointments = [],
    pagination = null,
    isArchived = false,
    showBranch = true,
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

        if (!Number.isFinite(value)) {
            return "—";
        }

        return `$${value.toFixed(2)}`;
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
            hours < 0 || hours > 23 ||
            minutes < 0 || minutes > 59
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
            <div className="flex flex-col items-center justify-center
                            gap-3 py-16 px-4 text-center">

                <div className="flex h-14 w-14 items-center justify-center
                                rounded-full bg-[#F1E7DC] text-[#C5A68A]">

                    <FiCalendar className="h-7 w-7" />

                </div>

                <h3 className="text-sm font-semibold text-[#1C1C1C]">
                    No appointments found
                </h3>

                <p className="text-xs text-[#666666]">
                    No records match your current filters.
                </p>

            </div>
        );
    }


    // ==========================================
    // APPOINTMENT TABLE
    // ==========================================

    return (
        <div className="w-full min-w-0 overflow-x-auto
                        rounded-lg border border-[#E8E5E1]">

            <table className="w-full min-w-[1100px]
                              border-collapse text-left">

                {/* ================================== */}
                {/* TABLE HEADER                       */}
                {/* ================================== */}

                <thead className="bg-[#F1E7DC] text-[#1C1C1C]">

                    <tr className="text-xs font-semibold">

                        <th scope="col" className="px-3 py-3">
                            #
                        </th>

                        <th scope="col" className="px-3 py-3 whitespace-nowrap">
                            Appointment Code
                        </th>

                        <th scope="col" className="px-3 py-3">
                            Customer
                        </th>

                        {showBranch && (
                            <th scope="col" className="px-3 py-3">
                                Branch
                            </th>
                        )}

                        <th scope="col" className="px-3 py-3">
                            Package
                        </th>

                        <th scope="col" className="px-3 py-3">
                            Date
                        </th>

                        <th scope="col" className="px-3 py-3">
                            Time
                        </th>

                        <th scope="col" className="px-3 py-3 text-right">
                            Total
                        </th>

                        <th scope="col" className="px-3 py-3 text-right">
                            Deposit
                        </th>

                        <th scope="col" className="px-3 py-3">
                            Status
                        </th>

                        <th scope="col" className="px-3 py-3 text-center">
                            Actions
                        </th>

                    </tr>

                </thead>


                {/* ================================== */}
                {/* TABLE BODY                         */}
                {/* ================================== */}

                <tbody className="divide-y divide-[#E8E5E1] bg-white">

                    {appointments.map((appointment, index) => (

                        <tr
                            key={appointment.id}
                            className="text-xs text-[#1C1C1C]
                                       transition-colors hover:bg-[#F8F4EF]"
                        >

                            {/* 01. ROW NUMBER */}
                            <td className="px-3 py-4 text-[#666666]">

                                {(pagination?.from ?? 1) + index}

                            </td>


                            {/* 02. APPOINTMENT CODE */}
                            <td className="px-3 py-4 whitespace-nowrap">

                                <span className="inline-flex rounded-md
                                                 bg-[#F8F4EF] px-2 py-1
                                                 font-medium text-[#755B43]">

                                    {appointment.appointment_code ?? "—"}

                                </span>

                            </td>


                            {/* 03. CUSTOMER */}
                            <td className="px-3 py-4">

                                <div className="flex flex-col gap-1">

                                    <span className="font-medium">
                                        {appointment.customer?.name ?? "—"}
                                    </span>

                                    <span className="text-[11px] text-[#666666]
                                                     whitespace-nowrap">

                                        {appointment.customer?.phone ?? "—"}

                                    </span>

                                </div>

                            </td>


                            {/* 04. BRANCH */}
                            {showBranch && (
                                <td className="px-3 py-4">

                                    {appointment.branch?.name ?? "—"}

                                </td>
                            )}


                            {/* 05. PACKAGE */}
                            <td className="px-3 py-4">

                                {appointment.package_name ?? "—"}

                            </td>


                            {/* 06. DATE */}
                            <td className="px-3 py-4 whitespace-nowrap">

                                {formatDate(appointment.appointment_date)}

                            </td>


                            {/* 07. TIME */}
                            <td className="px-3 py-4 whitespace-nowrap">

                                <div className="flex flex-col gap-1">

                                    <span className="font-medium">
                                        {formatTime(appointment.start_time)}
                                    </span>

                                    <span className="text-[11px] text-[#666666]">
                                        {formatTime(appointment.end_time)}
                                    </span>

                                </div>

                            </td>


                            {/* 08. TOTAL AMOUNT */}
                            <td className="px-3 py-4
                                           text-right font-medium
                                           whitespace-nowrap tabular-nums">

                                {formatCurrency(appointment.total_amount)}

                            </td>


                            {/* 09. DEPOSIT AMOUNT */}
                            <td className="px-3 py-4
                                           text-right text-[#666666]
                                           whitespace-nowrap tabular-nums">

                                {formatCurrency(appointment.deposit_amount)}

                            </td>


                            {/* 10. APPOINTMENT STATUS */}
                            <td className="px-3 py-4">

                                <AppointmentStatus
                                    status={appointment.status}
                                />

                            </td>


                            {/* 11. ACTION BUTTONS */}
                            <td className="px-3 py-4">

                                <div className="flex items-center
                                                justify-center gap-1.5">

                                    {/* VIEW DETAILS */}
                                    {onView && (
                                        <button
                                            type="button"
                                            title="View appointment"
                                            aria-label="View appointment"
                                            onClick={() => onView(appointment)}
                                            className="flex h-8 w-8 shrink-0
                                                       items-center justify-center
                                                       rounded-md border border-[#E8E5E1]
                                                       bg-white text-[#755B43]
                                                       cursor-pointer transition-colors
                                                       hover:bg-[#F1E7DC]
                                                       focus-visible:outline-2
                                                       focus-visible:outline-[#755B43]"
                                        >

                                            <FiEye className="h-4 w-4" />

                                        </button>
                                    )}


                                    {/* EDIT APPOINTMENT */}
                                    {!isArchived && onEdit && (
                                        <button
                                            type="button"
                                            title="Edit appointment"
                                            aria-label="Edit appointment"
                                            onClick={() => onEdit(appointment)}
                                            className="flex h-8 w-8 shrink-0
                                                       items-center justify-center
                                                       rounded-md border border-[#E8E5E1]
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
                                            className="flex h-8 w-8 shrink-0
                                                       items-center justify-center
                                                       rounded-md border border-[#E8E5E1]
                                                       bg-white text-[#DC4545]
                                                       cursor-pointer transition-colors
                                                       hover:border-[#DC4545]/30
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
                                            className="flex h-8 w-8 shrink-0
                                                       items-center justify-center
                                                       rounded-md border border-[#E8E5E1]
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

                            </td>

                        </tr>

                    ))}

                </tbody>

            </table>

        </div>
    );
}

export default AppointmentTable;