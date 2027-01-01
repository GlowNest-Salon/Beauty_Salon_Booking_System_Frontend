import { FiCalendar } from "react-icons/fi";

function AppointmentEmpty({
    title = "No appointments found",
    description = "There are no appointments to display at the moment.",
    actionLabel,
    onAction,
}) {
    return (
        <div
            className="flex w-full min-w-0
                       min-h-[200px] sm:min-h-[260px] lg:min-h-[320px]
                       flex-col items-center justify-center
                       gap-3 sm:gap-4
                       rounded-lg bg-white
                       px-4 py-6 sm:px-6 sm:py-8
                       text-center"
        >

            {/* ================================== */}
            {/* 01. EMPTY STATE ICON               */}
            {/* ================================== */}

            <div className="flex h-12 w-12
                            sm:h-14 sm:w-14
                            lg:h-16 lg:w-16
                            shrink-0 items-center justify-center
                            rounded-full bg-[#F1E7DC]">

                <FiCalendar
                    aria-hidden="true"
                    className="h-6 w-6
                               sm:h-7 sm:w-7
                               lg:h-8 lg:w-8
                               text-[#755B43]"
                />

            </div>


            {/* ================================== */}
            {/* 02. EMPTY STATE MESSAGE            */}
            {/* ================================== */}

            <div className="flex min-w-0 flex-col gap-1.5">

                {/* Title */}
                <h3 className="text-sm sm:text-base
                               lg:text-lg font-semibold
                               text-[#1C1C1C]
                               wrap-break-word">

                    {title}

                </h3>


                {/* Description */}
                <p className="max-w-xs sm:max-w-sm
                              text-xs sm:text-sm
                              leading-relaxed
                              text-[#666666]
                              wrap-break-word">

                    {description}

                </p>

            </div>


            {/* ================================== */}
            {/* 03. OPTIONAL ACTION BUTTON         */}
            {/* ================================== */}

            {actionLabel && onAction && (

                <button
                    type="button"
                    onClick={onAction}
                    className="inline-flex h-11 sm:h-10
                               w-full max-w-xs sm:w-auto
                               items-center justify-center
                               gap-2 rounded-lg
                               bg-[#C5A68A] px-4 sm:px-5
                               text-xs sm:text-sm font-medium
                               text-[#1C1C1C]
                               cursor-pointer
                               transition-colors
                               hover:bg-[#D8BFA5]

                               focus-visible:outline-2
                               focus-visible:outline-offset-2
                               focus-visible:outline-[#755B43]"
                >

                    {actionLabel}

                </button>

            )}

        </div>
    );
}

export default AppointmentEmpty;