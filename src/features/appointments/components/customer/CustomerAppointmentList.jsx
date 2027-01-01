
import {
    FiCalendar,
    FiAlertCircle,
    FiRefreshCw,
} from "react-icons/fi";

import CustomerAppointmentCard from "./CustomerAppointmentCard";

function CustomerAppointmentList({
    appointments = [],
    pagination = null,
    loading = false,
    error = null,
    onRetry,

    // APPOINTMENT ACTIONS
    onViewDetails,
    onBookAgain,
    onResumePayment,
    onViewPass,
    onCancel,

    // ACTION STATE
    actionStateById = {},
}) {

    // LOADING STATE
    if (loading) {
        return (
            <section
                aria-label="Loading appointments"
                aria-busy="true"
                className="flex flex-col gap-2.5"
            >
                {Array.from({ length: 3 }, (_, index) => (
                    <div
                        key={index}
                        className="
                            flex items-center gap-3
                            rounded-xl border border-[#E8E5E1]
                            bg-white p-3
                            animate-pulse
                            motion-reduce:animate-none
                        "
                    >

                        {/* DATE SKELETON */}
                        <div className="
                            h-[68px] w-[62px]
                            shrink-0 rounded-lg
                            bg-[#F1E7DC]
                        " />

                        {/* INFORMATION SKELETON */}
                        <div className="min-w-0 flex-1 space-y-2">

                            <div className="
                                h-2.5 w-20 rounded
                                bg-[#E8E5E1]
                            " />

                            <div className="
                                h-4 w-3/5 rounded
                                bg-[#E8E5E1]
                            " />

                            <div className="
                                h-2.5 w-4/5 rounded
                                bg-[#E8E5E1]
                            " />

                        </div>

                        {/* STATUS SKELETON */}
                        <div className="
                            hidden sm:block
                            h-5 w-16 rounded
                            bg-[#E8E5E1]
                        " />

                    </div>
                ))}
            </section>
        );
    }


    // ERROR STATE
    if (error) {
        return (
            <div
                role="alert"
                className="
                    flex flex-col items-center gap-2
                    rounded-xl border border-[#E8E5E1]
                    bg-white px-4 py-8 text-center
                "
            >

                <FiAlertCircle
                    className="h-7 w-7 text-[#DC4545]"
                />

                <h3 className="
                    text-sm font-semibold
                    text-[#1C1C1C]
                ">
                    Unable to load bookings
                </h3>

                <p className="text-xs text-[#666666]">
                    {error}
                </p>

                {onRetry && (
                    <button
                        type="button"
                        onClick={onRetry}
                        className="
                            inline-flex items-center gap-1.5
                            rounded-lg bg-[#1C1C1C]
                            px-3 py-2 text-xs text-white
                            hover:bg-[#333333]
                        "
                    >
                        <FiRefreshCw className="h-3.5 w-3.5" />

                        Try Again
                    </button>
                )}

            </div>
        );
    }


    // EMPTY STATE
    if (appointments.length === 0) {
        return (
            <div className="
                flex flex-col items-center gap-2
                rounded-xl border border-[#E8E5E1]
                bg-white px-4 py-8 text-center
            ">

                <div className="
                    flex h-11 w-11
                    items-center justify-center
                    rounded-full bg-[#F1E7DC]
                ">
                    <FiCalendar
                        className="h-5 w-5 text-[#755B43]"
                    />
                </div>

                <h3 className="
                    font-serif text-base font-semibold
                    text-[#1C1C1C]
                ">
                    No bookings found
                </h3>

                <p className="text-xs text-[#666666]">
                    There are no appointments to display.
                </p>

            </div>
        );
    }


    // SUCCESS STATE
    return (
        <section
            aria-label="Customer appointments"
            className="flex min-w-0 flex-col gap-2.5"
        >

            {/* RESULT COUNT */}
            <p
                aria-live="polite"
                className="text-xs text-[#666666]"
            >
                {pagination?.total != null &&
                 pagination?.from != null &&
                 pagination?.to != null
                    ? `Showing ${pagination.from}–${pagination.to} of ${pagination.total} bookings`
                    : `Showing ${appointments.length} bookings`
                }
            </p>


            {/* APPOINTMENT LIST */}
            {appointments.map((appointment) => {

                // INDIVIDUAL APPOINTMENT ACTION STATE
                const actionState =
                    actionStateById[appointment.id] ?? {};

                return (
                    <CustomerAppointmentCard
                        key={appointment.id}
                        appointment={appointment}

                        // APPOINTMENT ACTIONS
                        onViewDetails={onViewDetails}
                        onBookAgain={onBookAgain}
                        onResumePayment={onResumePayment}
                        onViewPass={onViewPass}
                        onCancel={onCancel}

                        // ACTION STATE
                        canCancel={
                            actionState.canCancel ?? false
                        }
                        cancelLoading={
                            actionState.cancelLoading ?? false
                        }
                        remainingSeconds={
                            actionState.remainingSeconds ?? null
                        }
                    />
                );
            })}

        </section>
    );
}

export default CustomerAppointmentList;
