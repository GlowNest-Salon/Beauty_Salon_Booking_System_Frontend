import { FiLoader } from "react-icons/fi";

function AppointmentLoading({
    message = "Loading appointments...",
    description = "Please wait while we retrieve your appointments.",
}) {
    return (
        <div
            role="status"
            aria-live="polite"
            className="flex w-full min-w-0
                       min-h-[200px] sm:min-h-[260px] lg:min-h-[320px]
                       flex-col items-center justify-center
                       gap-3 sm:gap-4
                       rounded-lg bg-white
                       px-4 py-6 sm:px-6 sm:py-8
                       text-center"
        >

            {/* ================================== */}
            {/* 01. LOADING ICON                   */}
            {/* ================================== */}

            <div className="flex h-12 w-12
                            sm:h-14 sm:w-14
                            lg:h-16 lg:w-16
                            shrink-0 items-center justify-center
                            rounded-full bg-[#F1E7DC]">

                <FiLoader
                    aria-hidden="true"
                    className="h-6 w-6
                               sm:h-7 sm:w-7
                               lg:h-8 lg:w-8
                               animate-spin
                               motion-reduce:animate-none
                               text-[#755B43]"
                />

            </div>


            {/* ================================== */}
            {/* 02. LOADING MESSAGE                */}
            {/* ================================== */}

            <div className="flex min-w-0 flex-col gap-1.5">

                <h3 className="text-sm sm:text-base
                               lg:text-lg font-semibold
                               text-[#1C1C1C]
                               wrap-break-word">

                    {message}

                </h3>


                {/* LOADING DESCRIPTION */}
                <p className="max-w-xs sm:max-w-sm
                              text-xs sm:text-sm
                              leading-relaxed
                              text-[#666666]
                              wrap-break-word">

                    {description}

                </p>

            </div>

        </div>
    );
}

export default AppointmentLoading;