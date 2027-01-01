
import {
    FiArrowRight,
    FiClock,
    FiMaximize,
} from "react-icons/fi";

import {
    formatCountdown,
} from "../../utils/appointmentHelpers";

function CustomerAppointmentActions({
    appointment,
    onViewDetails,
    onResumePayment,
    onViewPass,
    onBookAgain,
    onCancel,
    canCancel = false,
    cancelLoading = false,
    remainingSeconds = null,
}) {

    // ==========================================
    // APPOINTMENT STATUS
    // ==========================================

    const status = appointment.status;

    const isPendingPayment =
        status === "pending_payment";

    const isConfirmed =
        status === "confirmed";

    const isInProgress =
        status === "in_progress";


    // ==========================================
    // PAYMENT INFORMATION
    // ==========================================

    const paidAmount = appointment.paid_amount;

    const hasPaymentInformation =
        ["number", "string"].includes(typeof paidAmount) &&
        String(paidAmount).trim() !== "" &&
        Number.isFinite(Number(paidAmount)) &&
        Number(paidAmount) >= 0;

    // No successful payment has been recorded
    const isUnpaid =
        hasPaymentInformation &&
        Number(paidAmount) === 0;


    // ==========================================
    // ACTION CONDITIONS
    // ==========================================

    const showViewDetails =
        typeof onViewDetails === "function";

    // Only completed and expired appointments
    const showBookAgain = [
        "completed",
        "expired",
    ].includes(status);

    // Only unpaid pending-payment appointments
    // Confirmed appointments cannot be cancelled
    // by customers under the current policy.
    const showCancel =
        isPendingPayment && isUnpaid;


    // ==========================================
    // PAYMENT COUNTDOWN
    // ==========================================

    const hasCountdown =
        Number.isFinite(remainingSeconds);

    const isPaymentExpired =
        isPendingPayment &&
        hasCountdown &&
        remainingSeconds <= 0;


    // ==========================================
    // HIDE FOOTER WHEN NO ACTION IS AVAILABLE
    // ==========================================

    if (
        !showViewDetails &&
        !isPendingPayment &&
        !isConfirmed &&
        !isInProgress &&
        !showBookAgain
    ) {
        return null;
    }


    // ==========================================
    // PRIMARY BUTTON STYLE
    // ==========================================

    const primaryButtonClass = `
        inline-flex items-center justify-center
        gap-1.5 rounded-xl
        border border-[#1C1C1C]
        bg-[#1C1C1C]
        px-3.5 py-2
        text-xs font-medium
        text-white whitespace-nowrap
        cursor-pointer
        transition-colors duration-200
        enabled:hover:bg-[#333333]
        focus-visible:outline-2
        focus-visible:outline-offset-2
        focus-visible:outline-[#755B43]
        disabled:bg-[#666666]
        disabled:border-[#666666]
        disabled:cursor-not-allowed
    `;


    // ==========================================
    // SECONDARY BUTTON STYLE
    // ==========================================

    const secondaryButtonClass = `
        inline-flex items-center justify-center
        rounded-xl border border-[#E8E5E1]
        bg-white px-4 py-2
        text-xs font-medium
        text-[#1C1C1C] whitespace-nowrap
        cursor-pointer
        transition-colors duration-200
        enabled:hover:bg-[#F8F4EF]
        enabled:hover:border-[#C5A68A]
        focus-visible:outline-2
        focus-visible:outline-offset-2
        focus-visible:outline-[#755B43]
        disabled:text-[#999999]
        disabled:cursor-not-allowed
    `;


    // ==========================================
    // APPOINTMENT ACTIONS
    // ==========================================

    return (
        <div className="
            mt-2.5 flex flex-wrap
            items-center justify-between
            gap-x-3 gap-y-2
            border-t border-[#E8E5E1]
            pt-2.5
        ">

            {/* ================================== */}
            {/* LEFT ACTION - VIEW DETAILS         */}
            {/* ================================== */}

            {showViewDetails && (
                <button
                    type="button"
                    onClick={() =>
                        onViewDetails(appointment.id)
                    }
                    className="
                        inline-flex items-center gap-1.5
                        text-xs font-medium
                        text-[#1C1C1C]
                        whitespace-nowrap
                        cursor-pointer
                        transition-colors duration-200
                        hover:text-[#755B43]
                        focus-visible:outline-2
                        focus-visible:outline-offset-2
                        focus-visible:outline-[#755B43]
                    "
                >
                    View Details

                    <FiArrowRight
                        aria-hidden="true"
                        className="h-3.5 w-3.5"
                    />
                </button>
            )}


            {/* ================================== */}
            {/* RIGHT ACTIONS                      */}
            {/* ================================== */}

            <div className="
                ml-auto flex min-w-0
                flex-wrap items-center
                justify-end gap-2
            ">

                {/* ============================== */}
                {/* PAYMENT COUNTDOWN              */}
                {/* ============================== */}

                {isPendingPayment &&
                    hasCountdown &&
                    !isPaymentExpired && (

                    <span className="
                        inline-flex items-center
                        gap-1 whitespace-nowrap
                        text-[11px] font-medium
                        tabular-nums text-[#98600F]
                    ">

                        <FiClock
                            aria-hidden="true"
                            className="h-3.5 w-3.5"
                        />

                        {formatCountdown(
                            remainingSeconds
                        )} left

                    </span>

                )}


                {/* ============================== */}
                {/* PAYMENT EXPIRED MESSAGE        */}
                {/* ============================== */}

                {isPaymentExpired && (
                    <span className="
                        text-[11px] font-medium
                        text-[#DC4545]
                    ">
                        Payment expired
                    </span>
                )}


                {/* ============================== */}
                {/* CANCEL APPOINTMENT             */}
                {/* Unpaid pending payment only    */}
                {/* ============================== */}

                {showCancel && !isPaymentExpired && (
                    <button
                        type="button"
                        disabled={
                            !canCancel ||
                            cancelLoading ||
                            typeof onCancel !== "function"
                        }
                        onClick={() =>
                            onCancel?.(appointment)
                        }
                        className={`
                            ${secondaryButtonClass}
                            enabled:hover:text-[#B32929]
                        `}
                    >
                        {cancelLoading
                            ? "Cancelling..."
                            : "Cancel"}
                    </button>
                )}


                {/* ============================== */}
                {/* RESUME PAYMENT                 */}
                {/* ============================== */}

                {isPendingPayment && (
                    <button
                        type="button"
                        disabled={
                            !hasCountdown ||
                            isPaymentExpired ||
                            cancelLoading ||
                            typeof onResumePayment !== "function"
                        }
                        onClick={() =>
                            onResumePayment?.(appointment.id)
                        }
                        className={primaryButtonClass}
                    >
                        Resume Payment
                    </button>
                )}


                {/* ============================== */}
                {/* VIEW APPOINTMENT PASS          */}
                {/* ============================== */}

                {isConfirmed && (
                    <button
                        type="button"
                        disabled={
                            cancelLoading ||
                            typeof onViewPass !== "function"
                        }
                        onClick={() =>
                            onViewPass?.(appointment.id)
                        }
                        className={primaryButtonClass}
                    >
                        <FiMaximize
                            aria-hidden="true"
                            className="h-3.5 w-3.5 shrink-0"
                        />

                        View Appointment Pass
                    </button>
                )}


                {/* ============================== */}
                {/* SERVICE IN PROGRESS            */}
                {/* ============================== */}

                {isInProgress && (
                    <div className="
                        inline-flex items-center gap-1.5
                        text-[11px] text-[#666666]
                    ">
                        <span className="
                            h-1.5 w-1.5 shrink-0
                            rounded-full bg-[#D8BFA5]
                        " />

                        Service in progress
                    </div>
                )}


                {/* ============================== */}
                {/* BOOK AGAIN                     */}
                {/* ============================== */}

                {showBookAgain && (
                    <button
                        type="button"
                        disabled={
                            typeof onBookAgain !== "function"
                        }
                        onClick={() =>
                            onBookAgain?.(appointment)
                        }
                        className={secondaryButtonClass}
                    >
                        Book Again
                    </button>
                )}

            </div>

        </div>
    );
}

export default CustomerAppointmentActions;
