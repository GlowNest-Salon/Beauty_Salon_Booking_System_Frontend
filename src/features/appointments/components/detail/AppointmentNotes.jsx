import { FiFileText } from "react-icons/fi";

// ==========================================
// APPOINTMENT NOTES
// ==========================================

function AppointmentNotes({
    notes = null,
}) {

    const hasNotes =
        typeof notes === "string" &&
        notes.trim().length > 0;

    return (
        <section className="
            w-full min-w-0
            rounded-xl border
            border-[#E8E5E1]
            bg-white
        ">

            {/* ================================== */}
            {/* SECTION HEADER                     */}
            {/* ================================== */}

            <div className="
                flex items-center gap-2
                border-b border-[#E8E5E1]
                px-3 py-3 sm:px-4
            ">

                <FiFileText
                    className="
                        h-5 w-5 shrink-0
                        text-[#755B43]
                    "
                    aria-hidden="true"
                />

                <h2 className="
                    text-sm font-semibold
                    text-[#1C1C1C]
                ">
                    Appointment Notes
                </h2>

            </div>

            {/* ================================== */}
            {/* NOTES CONTENT                      */}
            {/* ================================== */}

            <div className="p-3 sm:p-4">

                {hasNotes ? (

                    /* APPOINTMENT NOTES */

                    <div className="
                        rounded-lg
                        border border-[#E8E5E1]
                        bg-[#F8F4EF]
                        p-3 sm:p-4
                    ">

                        <p className="
                            whitespace-pre-wrap
                            wrap-anywhere
                            text-xs sm:text-sm
                            leading-relaxed
                            text-[#666666]
                        ">
                            {notes}
                        </p>

                    </div>

                ) : (

                    /* EMPTY STATE */

                    <div className="
                        flex flex-col
                        items-center justify-center
                        gap-2 py-5 text-center
                    ">

                        <FiFileText
                            className="
                                h-8 w-8
                                text-[#C5A68A]
                            "
                            aria-hidden="true"
                        />

                        <p className="
                            text-sm font-medium
                            text-[#1C1C1C]
                        ">
                            No appointment notes
                        </p>

                        <p className="
                            text-xs text-[#666666]
                        ">
                            No additional notes have been provided.
                        </p>

                    </div>

                )}

            </div>

        </section>
    );
}

export default AppointmentNotes;