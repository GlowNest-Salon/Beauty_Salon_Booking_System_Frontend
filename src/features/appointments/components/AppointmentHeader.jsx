import {
    FiCalendar,
    FiRefreshCw,
    FiArrowLeft,
} from "react-icons/fi";

import AppointmentStatus from "./AppointmentStatus";

function AppointmentHeader({
    variant = "list",
    title = "Appointment Management",
    description = "Manage salon appointments, schedules and stylist assignments.",

    icon: HeaderIcon = FiCalendar,
    showIcon = true,

    appointmentCode = null,
    status = null,

    onBack,
    backLabel = "Back to Appointments",

    onRefresh,
    loading = false,

    actions = null,
}) {
    const isCompact =
        variant === "detail" || variant === "edit";

    const isDetail = variant === "detail";

    return (
        <header
            className={`
                flex w-full min-w-0
                ${
                    isCompact
                        ? "flex-wrap items-center gap-2"
                        : "flex-wrap items-start sm:items-center gap-3"
                }
            `}
        >

            {/* ================================== */}
            {/* 01. BACK NAVIGATION                */}
            {/* ================================== */}

            {onBack && (
                <div className="shrink-0">
                    <button
                        type="button"
                        onClick={onBack}
                        aria-label={backLabel}
                        title={backLabel}
                        className="
                            inline-flex items-center
                            justify-center gap-1.5
                            rounded-lg
                            border border-[#E8E5E1]
                            bg-white
                            p-2 sm:px-3 sm:py-2
                            text-xs font-medium
                            text-[#666666]
                            cursor-pointer
                            transition-colors
                            hover:bg-[#F1E7DC]
                            hover:text-[#1C1C1C]
                        "
                    >
                        <FiArrowLeft
                            className="h-4 w-4 shrink-0"
                        />

                        {/* LAPTOP */}
                        <span className="hidden xl:inline">
                            {backLabel}
                        </span>

                        {/* TABLET */}
                        <span className="hidden sm:inline xl:hidden">
                            {isDetail ? "Appointments" : "Back"}
                        </span>

                    </button>
                </div>
            )}

            {/* ================================== */}
            {/* 02. TITLE SECTION                  */}
            {/* ================================== */}

            <div className="
                flex min-w-0 flex-1
                items-center gap-2 sm:gap-3
            ">

                {/* HEADER ICON */}
                {showIcon && HeaderIcon && (
                    <div className="
                        flex h-8 w-8
                        sm:h-10 sm:w-10
                        lg:h-11 lg:w-11
                        shrink-0 items-center
                        justify-center rounded-full
                        bg-[#D8BFA5]
                        text-[#1C1C1C]
                    ">
                        <HeaderIcon
                            className="h-4 w-4 sm:h-5 sm:w-5"
                        />
                    </div>
                )}

                <div className="min-w-0">

                    {/* PAGE TITLE */}
                    <div className="
                        flex flex-wrap items-center
                        gap-x-2 gap-y-1
                    ">
                        <h1
                            className={`
                                font-semibold
                                leading-tight
                                text-[#1C1C1C]
                                ${
                                    isCompact
                                        ? "text-base sm:text-lg xl:text-xl"
                                        : "text-base sm:text-xl lg:text-2xl"
                                }
                            `}
                        >
                            {title}
                        </h1>

                        {/* APPOINTMENT CODE */}
                        {!isDetail && appointmentCode && (
                            <span className="
                                rounded-md
                                bg-[#F1E7DC]
                                px-2 py-1
                                text-[10px] sm:text-xs
                                font-medium
                                text-[#755B43]
                            ">
                                {appointmentCode}
                            </span>
                        )}

                        {/* APPOINTMENT STATUS */}
                        {!isDetail && status && (
                            <AppointmentStatus
                                status={status}
                            />
                        )}

                    </div>

                    {/* DESCRIPTION */}
                    {description && (
                        <p className="
                            mt-1
                            text-[11px] sm:text-xs
                            leading-normal
                            text-[#666666]
                        ">
                            {description}
                        </p>
                    )}

                </div>
            </div>

            {/* ================================== */}
            {/* 03. ACTION SECTION                 */}
            {/* ================================== */}

            {(onRefresh || actions) && (
                <div className="
                    ml-auto flex shrink-0
                    items-center
                    gap-1.5 sm:gap-2
                ">

                    {/* REFRESH BUTTON */}
                    {onRefresh && (
                        <button
                            type="button"
                            onClick={onRefresh}
                            disabled={loading}
                            aria-label={
                                loading
                                    ? "Refreshing appointments"
                                    : "Refresh appointments"
                            }
                            aria-busy={loading}
                            title="Refresh appointments"
                            className={`
                                inline-flex items-center
                                justify-center gap-1.5
                                rounded-lg
                                border border-[#E8E5E1]
                                bg-white
                                font-medium
                                text-[#1C1C1C]
                                cursor-pointer
                                transition-colors
                                hover:bg-[#F1E7DC]
                                disabled:cursor-not-allowed
                                disabled:opacity-60
                                ${
                                    isCompact
                                        ? "p-2 xl:px-3 text-xs"
                                        : "px-2.5 py-2 sm:px-4 sm:py-2.5 text-sm"
                                }
                            `}
                        >
                            <FiRefreshCw
                                className={`
                                    shrink-0
                                    ${
                                        isCompact
                                            ? "h-4 w-4"
                                            : "h-[18px] w-[18px]"
                                    }
                                    ${
                                        loading
                                            ? "animate-spin"
                                            : ""
                                    }
                                `}
                            />

                            <span
                                className={
                                    isCompact
                                        ? "hidden xl:inline"
                                        : "hidden sm:inline"
                                }
                            >
                                {loading
                                    ? "Refreshing..."
                                    : "Refresh"}
                            </span>
                        </button>
                    )}

                    {/* CUSTOM ACTIONS */}
                    {actions}

                </div>
            )}

        </header>
    );
}

export default AppointmentHeader;