import {
    FiHash,
    FiCalendar,
    FiClock,
    FiPackage,
    FiCheckCircle,
    FiCreditCard,
} from "react-icons/fi";

import AppointmentStatus from "../AppointmentStatus";


// ==========================================
// REUSABLE OVERVIEW ITEM
// ==========================================

function OverviewItem({
    icon: Icon,
    label,
    value,
    children,
    className = "",
}) {
    return (
        <div
            className={`
                flex min-w-0 items-center
                gap-2 sm:gap-2.5
                ${className}
            `}
        >

            {/* ICON */}
            <div className="
                flex h-8 w-8
                lg:h-9 lg:w-9
                shrink-0 items-center
                justify-center rounded-full
                bg-[#F1E7DC]
                text-[#755B43]
            ">
                <Icon className="h-4 w-4" />
            </div>

            {/* INFORMATION */}
            <div className="min-w-0">

                <p className="
                    text-[11px]
                    leading-normal
                    text-[#666666]
                ">
                    {label}
                </p>

                {children ?? (
                    <p className="
                        mt-0.5
                        break-words
                        text-xs font-semibold
                        leading-normal
                        text-[#1C1C1C]
                    ">
                        {value ?? "—"}
                    </p>
                )}

            </div>

        </div>
    );
}


// ==========================================
// APPOINTMENT OVERVIEW
// ==========================================

function AppointmentOverview({
    appointment = null,
}) {

    // FORMAT TOTAL AMOUNT
    const amount = appointment?.total_amount;

    const totalAmount =
        amount != null &&
        amount !== "" &&
        Number.isFinite(Number(amount))
            ? `$${Number(amount).toFixed(2)}`
            : "—";

    // APPOINTMENT TIME
    const startTime = appointment?.start_time?.slice(0, 5);
    const endTime = appointment?.end_time?.slice(0, 5);

    const timeWindow =
        startTime && endTime
            ? `${startTime} – ${endTime}`
            : "—";

    return (
        <section className="
            w-full min-w-0
            rounded-xl
            border border-[#E8E5E1]
            bg-white
            p-3 sm:p-4
        ">

            <div className="
                grid grid-cols-2
                sm:grid-cols-3
                xl:grid-cols-7
                items-center
                gap-x-3 gap-y-4
            ">


                {/* APPOINTMENT CODE*/}
                <OverviewItem
                    icon={FiHash}
                    label="Code"
                    value={appointment?.appointment_code}
                    className="
                        hidden sm:flex
                        sm:order-1 xl:order-1
                    "
                />

                {/* APPOINTMENT DATE*/}
                <OverviewItem
                    icon={FiCalendar}
                    label="Date"
                    value={appointment?.appointment_date}
                    className="
                        order-1
                        sm:order-4 xl:order-2
                    "
                />

                {/*  START TIME - LAPTOP   */}
                <OverviewItem
                    icon={FiClock}
                    label="Start Time"
                    value={startTime}
                    className="
                        hidden xl:flex
                        xl:order-3
                    "
                />

                {/* END TIME - LAPTOP  */}
                <OverviewItem
                    icon={FiClock}
                    label="End Time"
                    value={endTime}
                    className="
                        hidden xl:flex
                        xl:order-4
                    "
                />

                {/* COMBINED TIME - TABLET AND MOBILE  */}
                <OverviewItem
                    icon={FiClock}
                    label="Time"
                    value={timeWindow}
                    className="
                        order-2
                        sm:order-5
                        xl:hidden
                    "
                />

                {/*  BOOKING TYPE */}
                <OverviewItem
                    icon={FiPackage}
                    label="Booking Type"
                    value={appointment?.booking_type}
                    className="
                        order-3
                        sm:order-6 xl:order-5
                    "
                />

                {/* APPOINTMENT STATUS  */}
                <OverviewItem
                    icon={FiCheckCircle}
                    label="Status"
                    className="
                        hidden sm:flex
                        sm:order-2 xl:order-6
                    "
                >
                    {appointment?.status ? (
                        <AppointmentStatus
                            status={appointment?.status}
                        />
                    ) : (
                        <span className="
                            text-xs font-medium
                            text-[#666666]
                        ">
                            —
                        </span>
                    )}

                </OverviewItem>
                {/*  TOTAL AMOUNT   */}
                <OverviewItem
                    icon={FiCreditCard}
                    label="Total Amount"
                    value={totalAmount}
                    className="
                        order-4
                        sm:order-3 xl:order-7
                    "
                />

            </div>

        </section>
    );
}

export default AppointmentOverview;