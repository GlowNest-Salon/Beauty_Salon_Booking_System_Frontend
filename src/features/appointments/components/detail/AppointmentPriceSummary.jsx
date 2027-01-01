
import {
    FiCreditCard,
    FiDollarSign,
    FiCheckCircle,
    FiXCircle,
    FiClock,
    FiAlertCircle,
} from "react-icons/fi";


// ==========================================
// FORMAT CURRENCY
// ==========================================

function formatCurrency(value) {
    if (value == null || value === "") {
        return "—";
    }

    const amount = Number(value);

    return Number.isFinite(amount)
        ? `$${amount.toFixed(2)}`
        : "—";
}


// ==========================================
// PAYMENT STATUS CONFIGURATION
// ==========================================

const PAYMENT_STATUS_CONFIG = {
    unpaid: {
        label: "Not Paid",
        icon: FiXCircle,
        className: "bg-[#FBE6E6] text-[#B32929]",
    },

    partial: {
        label: "Partially Paid",
        icon: FiClock,
        className: "bg-[#FFF1DC] text-[#98600F]",
    },

    paid: {
        label: "Deposit Paid",
        icon: FiCheckCircle,
        className: "bg-[#E5F3EA] text-[#18723D]",
    },

    not_required: {
        label: "Not Required",
        icon: FiCheckCircle,
        className: "bg-[#F1F1F1] text-[#666666]",
    },

    partially_paid: {
        label: "Partially Paid",
        icon: FiClock,
        className: "bg-[#FFF1DC] text-[#98600F]",
    },

    fully_paid: {
        label: "Fully Paid",
        icon: FiCheckCircle,
        className: "bg-[#E5F3EA] text-[#18723D]",
    },
};


// ==========================================
// PAYMENT STATUS BADGE
// ==========================================

function PaymentStatusBadge({ status }) {

    const config = PAYMENT_STATUS_CONFIG[status] ?? {
        label: "Unavailable",
        icon: FiAlertCircle,
        className: "bg-[#F1F1F1] text-[#666666]",
    };

    const Icon = config.icon;

    return (
        <span className={`
            inline-flex w-fit shrink-0
            items-center gap-1
            rounded-full px-2 py-1
            text-[10px] sm:text-xs
            font-medium whitespace-nowrap
            ${config.className}
        `}>
            <Icon
                className="h-3 w-3 shrink-0"
                aria-hidden="true"
            />

            {config.label}
        </span>
    );
}


// ==========================================
// REUSABLE PRICE ROW
// ==========================================

function PriceRow({
    label,
    value,
    valueClassName = "text-[#1C1C1C]",
}) {
    return (
        <div className="
            flex min-w-0 items-center
            justify-between gap-3
        ">
            <span className="text-xs text-[#666666]">
                {label}
            </span>

            <span className={`
                text-sm font-medium
                tabular-nums
                ${valueClassName}
            `}>
                {value}
            </span>
        </div>
    );
}


// ==========================================
// APPOINTMENT PRICE SUMMARY
// ==========================================

function AppointmentPriceSummary({
    appointment = null,
}) {

    // Pricing information
    const subtotal = formatCurrency(
        appointment?.subtotal
    );

    const discount = formatCurrency(
        appointment?.discount_amount
    );

    const totalAmount = formatCurrency(
        appointment?.total_amount
    );

    const depositAmount = formatCurrency(
        appointment?.deposit_amount
    );

    const hasDiscount =
        Number(appointment?.discount_amount) > 0;


    // Actual payment information
    const paidAmount = formatCurrency(
        appointment?.paid_amount
    );

    const depositPaidAmount = formatCurrency(
        appointment?.deposit_paid_amount
    );

    const remainingBalance = formatCurrency(
        appointment?.remaining_balance
    );

    const depositStatus =
        appointment?.deposit_status;

    const paymentStatus =
        appointment?.payment_status;


    // Check whether payment information is available
    const hasPaymentSummary =
        appointment?.paid_amount != null &&
        appointment?.paid_amount !== "" &&
        appointment?.remaining_balance != null &&
        Number.isFinite(Number(appointment?.paid_amount)) &&
        Number.isFinite(Number(appointment?.remaining_balance));


    // Calculate percentages
    const total = Number(appointment?.total_amount);
    const deposit = Number(appointment?.deposit_amount);
    const paid = Number(appointment?.paid_amount);

    const depositPercentage =
        Number.isFinite(total) &&
        Number.isFinite(deposit) &&
        total > 0
            ? Math.round((deposit / total) * 100)
            : 0;

    const paymentPercentage =
        hasPaymentSummary && total > 0
            ? Math.min(
                Math.max((paid / total) * 100, 0),
                100
            )
            : hasPaymentSummary &&
              paymentStatus === "fully_paid"
                ? 100
                : 0;


    return (
        <section className="
            w-full min-w-0
            rounded-xl border
            border-[#E8E5E1]
            bg-white
        ">

            {/* SECTION HEADER */}
            <div className="
                flex items-center gap-2
                border-b border-[#E8E5E1]
                px-3 py-3 sm:px-4
            ">
                <FiCreditCard className="
                    h-5 w-5 shrink-0
                    text-[#755B43]
                "/>

                <h2 className="
                    text-sm font-semibold
                    text-[#1C1C1C]
                ">
                    Pricing & Payment Summary
                </h2>
            </div>


            {/* PRICING CONTENT */}
            <div className="
                flex flex-col gap-4
                p-3 sm:p-4
            ">

                {/* SUBTOTAL */}
                <PriceRow
                    label="Subtotal"
                    value={subtotal}
                />


                {/* DISCOUNT */}
                <PriceRow
                    label="Discount"
                    value={
                        hasDiscount
                            ? `-${discount}`
                            : discount
                    }
                    valueClassName={
                        hasDiscount
                            ? "text-[#2E9D58]"
                            : "text-[#666666]"
                    }
                />


                {/* DIVIDER */}
                <div className="
                    border-t border-[#E8E5E1]
                "/>


                {/* TOTAL AMOUNT */}
                <div className="
                    flex min-w-0 flex-wrap
                    items-center justify-between
                    gap-2
                ">
                    <span className="
                        text-sm font-semibold
                        text-[#1C1C1C]
                    ">
                        Total Amount
                    </span>

                    <span className="
                        text-xl font-bold
                        tabular-nums
                        text-[#1C1C1C]
                    ">
                        {totalAmount}
                    </span>
                </div>


                {/* DEPOSIT INFORMATION */}
                <div className="
                    flex flex-col gap-3
                    rounded-lg border
                    border-[#E8E5E1]
                    bg-[#F8F4EF]
                    p-3
                ">

                    {/* REQUIRED DEPOSIT */}
                    <div className="
                        flex min-w-0
                        items-center
                        justify-between gap-2
                    ">

                        <div className="
                            flex min-w-0
                            items-center gap-2
                        ">
                            <FiDollarSign className="
                                h-4 w-4 shrink-0
                                text-[#755B43]
                            "/>

                            <span className="
                                text-xs font-medium
                                text-[#755B43]
                            ">
                                Required Deposit
                                {depositPercentage > 0
                                    ? ` (${depositPercentage}%)`
                                    : ""}
                            </span>
                        </div>

                        <span className="
                            text-sm font-semibold
                            tabular-nums
                            text-[#1C1C1C]
                        ">
                            {depositAmount}
                        </span>
                    </div>


                    {/* DEPOSIT PAID */}
                    <PriceRow
                        label="Deposit Paid"
                        value={depositPaidAmount}
                        valueClassName={
                            depositStatus === "paid"
                                ? "text-[#18723D]"
                                : "text-[#1C1C1C]"
                        }
                    />


                    {/* DEPOSIT STATUS */}
                    <div className="
                        flex flex-wrap items-center
                        justify-between gap-2
                    ">
                        <span className="
                            text-xs text-[#666666]
                        ">
                            Deposit Status
                        </span>

                        <PaymentStatusBadge
                            status={depositStatus}
                        />
                    </div>

                </div>


                {/* OVERALL PAYMENT STATUS */}
                <div className="
                    flex flex-wrap items-center
                    justify-between gap-2
                ">
                    <span className="
                        text-xs text-[#666666]
                    ">
                        Payment Status
                    </span>

                    <PaymentStatusBadge
                        status={paymentStatus}
                    />
                </div>


                {/* TOTAL PAID */}
                <PriceRow
                    label="Total Paid"
                    value={paidAmount}
                    valueClassName="text-[#18723D]"
                />


                {/* PAYMENT PROGRESS */}
                {hasPaymentSummary && (
                    <div className="flex flex-col gap-2">

                        <div
                            role="progressbar"
                            aria-label="Appointment payment progress"
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-valuenow={Math.round(
                                paymentPercentage
                            )}
                            className="
                                h-2 w-full overflow-hidden
                                rounded-full bg-[#E8E5E1]
                            "
                        >
                            <div
                                className="
                                    h-full rounded-full
                                    bg-[#2E9D58]
                                    transition-all duration-300
                                "
                                style={{
                                    width: `${paymentPercentage}%`,
                                }}
                            />
                        </div>

                        <p className="
                            text-right text-[11px]
                            text-[#666666]
                        ">
                            {Math.round(paymentPercentage)}%
                            of total amount paid
                        </p>

                    </div>
                )}


                {/* DIVIDER */}
                <div className="
                    border-t border-[#E8E5E1]
                "/>


                {/* REMAINING BALANCE */}
                <div className="
                    flex min-w-0 flex-wrap
                    items-center justify-between
                    gap-2
                ">
                    <span className="
                        text-sm font-semibold
                        text-[#1C1C1C]
                    ">
                        Remaining Balance
                    </span>

                    <span className={`
                        text-xl font-bold tabular-nums
                        ${
                            !hasPaymentSummary
                                ? "text-[#666666]"
                                : Number(appointment.remaining_balance) === 0
                                    ? "text-[#18723D]"
                                    : "text-[#98600F]"
                        }
                    `}>
                        {remainingBalance}
                    </span>
                </div>


                {/* PAYMENT INFORMATION FALLBACK */}
                {!hasPaymentSummary && (
                    <div className="
                        flex items-start gap-2
                        rounded-lg bg-[#F8F4EF]
                        p-3
                    ">
                        <FiAlertCircle className="
                            mt-0.5 h-4 w-4 shrink-0
                            text-[#755B43]
                        "/>

                        <p className="
                            text-xs leading-relaxed
                            text-[#666666]
                        ">
                            Payment information is currently
                            unavailable.
                        </p>
                    </div>
                )}

            </div>
        </section>
    );
}

export default AppointmentPriceSummary;
