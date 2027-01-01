import { FiAlertCircle, FiRefreshCw } from "react-icons/fi";

function AppointmentError({
    title = "Unable to load appointments",
    message = "Something went wrong. Please try again.",
    onRetry,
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
            {/* 01. ERROR ICON                     */}
            {/* ================================== */}

            <div className="flex h-12 w-12
                            sm:h-14 sm:w-14
                            lg:h-16 lg:w-16
                            shrink-0 items-center justify-center
                            rounded-full bg-[#FBE6E6]">

                <FiAlertCircle
                    aria-hidden="true"
                    className="h-6 w-6
                               sm:h-7 sm:w-7
                               lg:h-8 lg:w-8
                               text-[#DC4545]"
                />

            </div>


            {/* ================================== */}
            {/* 02. ERROR MESSAGE                  */}
            {/* ================================== */}

            <div
                role="alert"
                className="flex min-w-0 flex-col gap-1.5"
            >

                {/* Error Title */}
                <h3 className="text-sm sm:text-base
                               lg:text-lg font-semibold
                               text-[#1C1C1C]
                               wrap-break-word">

                    {title}

                </h3>


                {/* Error Description */}
                <p className="max-w-xs sm:max-w-sm
                              text-xs sm:text-sm
                              leading-relaxed
                              text-[#666666]
                              wrap-break-word">

                    {message}

                </p>

            </div>


            {/* ================================== */}
            {/* 03. RETRY BUTTON                   */}
            {/* ================================== */}

            {typeof onRetry === "function" && (

                <button
                    type="button"
                    onClick={onRetry}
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

                    <FiRefreshCw
                        className="h-4 w-4 shrink-0"
                        aria-hidden="true"
                    />

                    Try Again

                </button>

            )}

        </div>
    );
}

export default AppointmentError;