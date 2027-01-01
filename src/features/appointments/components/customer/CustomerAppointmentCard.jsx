import {
    FiMapPin,
    FiClock,
} from "react-icons/fi";

import AppointmentStatus from "../AppointmentStatus";
import CustomerAppointmentActions from "./CustomerAppointmentActions";

import {
    getDateParts,
    formatTimeRange,
    formatCurrency,
    formatDuration,
    getAppointmentDuration,
    getPaymentLabel,
} from "../../utils/appointmentHelpers";

function CustomerAppointmentCard({
    appointment,

    // APPOINTMENT ACTIONS
    onViewDetails,
    onBookAgain,
    onResumePayment,
    onViewPass,
    onCancel,

    // ACTION STATE
    canCancel = false,
    cancelLoading = false,
    remainingSeconds = null,
}) {

    // APPOINTMENT DATE
    const date = getDateParts(
        appointment.appointment_date
    );

    // APPOINTMENT TIME
    const timeRange = formatTimeRange(
        appointment.start_time,
        appointment.end_time
    );

    // APPOINTMENT DURATION
    const durationMinutes = getAppointmentDuration(
        appointment.start_time,
        appointment.end_time
    );

    const duration = formatDuration(durationMinutes);

    // TOTAL AMOUNT
    const totalAmount = formatCurrency(
        appointment.total_amount
    );

    // PAYMENT INFORMATION
    const paymentLabel = getPaymentLabel(appointment);

    // PACKAGE INFORMATION
    const packageType =
        appointment.booking_type ??
        appointment.salon_package?.package_type;

    const packageLabel =
        packageType === "custom_package"
            ? "Custom Package"
            : packageType === "salon_package"
                ? "Salon Package"
                : "Appointment";

    return (
        <article className="
            w-full min-w-0
            rounded-xl border border-[#E8E5E1]
            bg-white p-3
            font-sans antialiased
            transition-colors duration-200
            hover:border-[#C5A68A]
        ">

            {/* APPOINTMENT INFORMATION */}
            <div className="
                flex flex-col gap-3
                sm:flex-row sm:items-center
                sm:justify-between
            ">

                {/* LEFT SECTION */}
                <div className="
                    flex min-w-0 flex-1
                    items-center gap-3
                ">

                    {/* DATE BOX */}
                    <div className="
                        flex h-[68px] w-[62px]
                        shrink-0 flex-col
                        items-center justify-center
                        rounded-lg
                        border border-[#D8BFA5]
                        bg-[#F1E7DC]
                    ">

                        {/* MONTH */}
                        <span className="
                            text-[10px] font-medium
                            tracking-wide leading-tight
                            text-[#755B43]
                        ">
                            {date.month}
                        </span>

                        {/* DAY */}
                        <span className="
                            my-0.5 text-xl
                            font-semibold leading-tight
                            tracking-tight tabular-nums
                            text-[#1C1C1C]
                        ">
                            {date.day}
                        </span>

                        {/* YEAR */}
                        <span className="
                            text-[10px] font-normal
                            leading-tight tabular-nums
                            text-[#666666]
                        ">
                            {date.year}
                        </span>

                    </div>


                    {/* APPOINTMENT DETAILS */}
                    <div className="min-w-0 flex-1 space-y-1">

                        {/* PACKAGE TYPE AND CODE */}
                        <div className="
                            flex flex-wrap items-center gap-2
                        ">

                            <span className="
                                text-[11px] font-medium
                                leading-tight
                                text-[#666666]
                            ">
                                {packageLabel}
                            </span>

                            {appointment.appointment_code && (
                                <span className="
                                    rounded-md
                                    border border-[#E8E5E1]
                                    bg-[#F8F4EF]
                                    px-1.5 py-0.5
                                    text-[10px] font-medium
                                    leading-tight
                                    text-[#755B43]
                                ">
                                    {appointment.appointment_code}
                                </span>
                            )}

                        </div>


                        {/* PACKAGE NAME */}
                        <h3 className="
                            break-words
                            text-sm sm:text-[15px]
                            font-semibold leading-snug
                            tracking-tight
                            text-[#1C1C1C]
                        ">
                            {appointment.package_name || "Appointment"}
                        </h3>


                        {/* BRANCH, TIME AND DURATION */}
                        <div className="
                            flex flex-wrap items-center
                            gap-x-3 gap-y-1
                            text-[11px] sm:text-xs
                            font-normal leading-relaxed
                            text-[#666666]
                        ">

                            {/* BRANCH */}
                            <span className="
                                inline-flex items-center gap-1
                            ">
                                <FiMapPin
                                    aria-hidden="true"
                                    className="
                                        h-3.5 w-3.5 shrink-0
                                        text-[#888888]
                                    "
                                />

                                {appointment.branch?.name ||
                                    "Branch unavailable"}
                            </span>


                            {/* TIME AND DURATION */}
                            <span className="
                                inline-flex flex-wrap
                                items-center gap-1
                            ">
                                <FiClock
                                    aria-hidden="true"
                                    className="
                                        h-3.5 w-3.5 shrink-0
                                        text-[#888888]
                                    "
                                />

                                {timeRange}

                                {durationMinutes !== null && (
                                    <span>({duration})</span>
                                )}

                            </span>

                        </div>

                    </div>

                </div>


                {/* RIGHT SECTION */}
                <div className="
                    flex shrink-0 items-center
                    justify-between gap-2
                    border-t border-[#E8E5E1] pt-2
                    sm:flex-col sm:items-end
                    sm:border-0 sm:pt-0
                ">

                    {/* APPOINTMENT STATUS */}
                    <AppointmentStatus
                        status={appointment.status}
                    />


                    {/* PRICE AND PAYMENT INFORMATION */}
                    <div className="space-y-0.5 text-right">

                        {/* TOTAL PRICE */}
                        <p className="
                            text-base font-semibold
                            leading-tight tracking-tight
                            tabular-nums text-[#1C1C1C]
                        ">
                            {totalAmount}
                        </p>

                        {/* PAYMENT STATUS */}
                        {paymentLabel && (
                            <p className="
                                text-[11px] font-normal
                                leading-tight
                                text-[#666666]
                            ">
                                {paymentLabel}
                            </p>
                        )}

                    </div>

                </div>

            </div>


            {/* APPOINTMENT ACTIONS */}
            <CustomerAppointmentActions
                appointment={appointment}
                onViewDetails={onViewDetails}
                onBookAgain={onBookAgain}
                onResumePayment={onResumePayment}
                onViewPass={onViewPass}
                onCancel={onCancel}
                canCancel={canCancel}
                cancelLoading={cancelLoading}
                remainingSeconds={remainingSeconds}
            />
        </article>
    );
}

export default CustomerAppointmentCard;
