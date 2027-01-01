import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";

import {
    FiRotateCcw,
    FiX,
    FiInfo,
    FiLoader,
    FiAlertCircle,
} from "react-icons/fi";

function AppointmentRestoreModal({
    isOpen = false,
    appointment = null,
    loading = false,
    error = null,
    onClose,
    onConfirm,
}) {

    // ==========================================
    // REFERENCES AND ACCESSIBILITY
    // ==========================================

    const dialogRef = useRef(null);
    const cancelButtonRef = useRef(null);
    const titleRef = useRef(null);

    const titleId = useId();
    const descriptionId = useId();

    const shouldOpen = isOpen && Boolean(appointment);

    const canClose =
        !loading &&
        typeof onClose === "function";

    const canConfirm =
        !loading &&
        appointment?.id != null &&
        typeof onConfirm === "function";


    // ==========================================
    // OPEN AND CLOSE NATIVE DIALOG
    // ==========================================

    useEffect(() => {

        const dialog = dialogRef.current;

        if (!shouldOpen || !dialog) {
            return;
        }

        const previousFocus = document.activeElement;

        const previousOverflow =
            document.body.style.overflow;

        if (!dialog.open) {
            dialog.showModal();
        }

        document.body.style.overflow = "hidden";

        return () => {

            if (dialog.open) {
                dialog.close();
            }

            document.body.style.overflow =
                previousOverflow;

            if (
                previousFocus instanceof HTMLElement &&
                previousFocus.isConnected
            ) {
                previousFocus.focus();
            }
        };

    }, [shouldOpen]);


    // ==========================================
    // KEYBOARD FOCUS MANAGEMENT
    // ==========================================

    useEffect(() => {

        if (!shouldOpen) {
            return;
        }

        if (loading) {
            titleRef.current?.focus();
        } else {
            cancelButtonRef.current?.focus();
        }

    }, [shouldOpen, loading]);


    // ==========================================
    // EVENT HANDLERS
    // ==========================================

    function handleClose() {

        if (canClose) {
            onClose();
        }

    }


    function handleConfirm() {

        if (canConfirm) {
            onConfirm(appointment);
        }

    }


    function handleCancel(event) {

        event.preventDefault();

        handleClose();

    }


    function handleBackdropClick(event) {

        if (event.target !== event.currentTarget) {
            return;
        }

        const rect =
            event.currentTarget.getBoundingClientRect();

        const outside =
            event.clientX < rect.left ||
            event.clientX > rect.right ||
            event.clientY < rect.top ||
            event.clientY > rect.bottom;

        if (outside) {
            handleClose();
        }

    }


    // ==========================================
    // VALIDATE MODAL STATE
    // ==========================================

    if (!shouldOpen) {
        return null;
    }


    // ==========================================
    // RESTORE CONFIRMATION MODAL
    // ==========================================

    return createPortal(

        <dialog
            ref={dialogRef}
            role="alertdialog"
            aria-labelledby={titleId}
            aria-describedby={descriptionId}
            aria-busy={loading}
            onCancel={handleCancel}
            onClick={handleBackdropClick}
            className="fixed inset-0 m-auto
                       w-[calc(100%_-_1.5rem)]
                       sm:w-[calc(100%_-_2rem)]
                       max-w-sm lg:max-w-md
                       max-h-[90dvh] overflow-y-auto
                       rounded-xl sm:rounded-2xl
                       border border-[#E8E5E1]
                       bg-white p-0
                       text-[#1C1C1C]
                       shadow-xl outline-none
                       backdrop:bg-black/45
                       backdrop:backdrop-blur-[2px]"
        >

            {/* ================================== */}
            {/* 01. MODAL BODY                     */}
            {/* ================================== */}

            <div className="flex min-w-0 flex-col
                            gap-3 sm:gap-4
                            p-4 sm:p-5 lg:p-6">


                {/* ICON AND CLOSE BUTTON */}
                <div className="flex items-center
                                justify-between gap-3">

                    {/* Restore Icon */}
                    <div className="flex h-11 w-11
                                    sm:h-12 sm:w-12
                                    shrink-0 items-center
                                    justify-center rounded-full
                                    bg-[#E5F3EA]">

                        <FiRotateCcw
                            className="h-5 w-5 sm:h-6 sm:w-6
                                       text-[#18723D]"
                            aria-hidden="true"
                        />

                    </div>


                    {/* Close Button */}
                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={!canClose}
                        aria-label="Close confirmation"
                        className="flex h-10 w-10
                                   sm:h-9 sm:w-9
                                   shrink-0 items-center
                                   justify-center rounded-lg
                                   text-[#666666]
                                   cursor-pointer transition-colors

                                   hover:bg-[#F1E7DC]
                                   hover:text-[#1C1C1C]

                                   focus-visible:outline-2
                                   focus-visible:outline-offset-2
                                   focus-visible:outline-[#755B43]

                                   disabled:opacity-40
                                   disabled:cursor-not-allowed"
                    >

                        <FiX
                            className="h-5 w-5"
                            aria-hidden="true"
                        />

                    </button>

                </div>


                {/* ================================== */}
                {/* 02. TITLE AND DESCRIPTION          */}
                {/* ================================== */}

                <div className="flex min-w-0 flex-col gap-1.5">

                    <h2
                        ref={titleRef}
                        id={titleId}
                        tabIndex={-1}
                        className="text-base sm:text-lg
                                   lg:text-xl font-semibold
                                   text-[#1C1C1C]
                                   outline-none"
                    >

                        Restore appointment?

                    </h2>

                    <p
                        id={descriptionId}
                        className="text-xs sm:text-sm
                                   leading-relaxed
                                   text-[#666666]
                                   wrap-break-word"
                    >

                        Are you sure you want to restore
                        this appointment?

                    </p>

                </div>


                {/* ================================== */}
                {/* 03. APPOINTMENT INFORMATION        */}
                {/* ================================== */}

                <div className="flex min-w-0 flex-col gap-3
                                rounded-lg border
                                border-[#E8E5E1]
                                bg-[#F8F4EF] p-3">


                    {/* Appointment Code */}
                    <div className="flex min-w-0 flex-wrap
                                    items-center justify-between
                                    gap-2">

                        <span className="text-xs text-[#666666]">

                            Appointment Code

                        </span>

                        <span className="min-w-0 text-xs
                                         font-semibold
                                         text-[#755B43]
                                         wrap-break-word">

                            {appointment.appointment_code
                                ?? `#${appointment.id}`}

                        </span>

                    </div>


                    {/* Customer Name */}
                    <div className="flex min-w-0 flex-wrap
                                    items-center justify-between
                                    gap-2 border-t
                                    border-[#E8E5E1] pt-3">

                        <span className="text-xs text-[#666666]">

                            Customer

                        </span>

                        <span className="min-w-0 text-xs
                                         font-medium
                                         text-[#1C1C1C]
                                         wrap-break-word">

                            {appointment.customer?.name ?? "—"}

                        </span>

                    </div>

                </div>


                {/* ================================== */}
                {/* 04. RESTORE INFORMATION            */}
                {/* ================================== */}

                <div className="flex min-w-0 items-start gap-2">

                    <FiInfo
                        className="mt-0.5 h-4 w-4
                                   shrink-0 text-[#18723D]"
                        aria-hidden="true"
                    />

                    <p className="min-w-0 text-xs
                                  leading-relaxed
                                  text-[#666666]">

                        This appointment will be removed
                        from the archive and returned to
                        the appointment list.

                    </p>

                </div>


                {/* ================================== */}
                {/* 05. API ERROR MESSAGE              */}
                {/* ================================== */}

                {error && (

                    <div
                        role="alert"
                        className="flex min-w-0 items-start
                                   gap-2 rounded-lg
                                   border border-[#DC4545]/20
                                   bg-[#FBE6E6] p-3
                                   text-xs text-[#B32929]"
                    >

                        <FiAlertCircle
                            className="mt-0.5 h-4 w-4 shrink-0"
                            aria-hidden="true"
                        />

                        <span className="min-w-0 wrap-break-word">

                            {error}

                        </span>

                    </div>

                )}

            </div>


            {/* ================================== */}
            {/* 06. MODAL FOOTER                   */}
            {/* ================================== */}

            <div className="flex min-w-0 items-center
                            justify-end gap-2
                            border-t border-[#E8E5E1]
                            px-4 py-3
                            sm:px-5 sm:py-4 lg:px-6">


                {/* CANCEL BUTTON */}
                <button
                    ref={cancelButtonRef}
                    type="button"
                    onClick={handleClose}
                    disabled={!canClose}
                    className="inline-flex h-11 sm:h-10
                               min-w-0 flex-1 sm:flex-none
                               items-center justify-center
                               rounded-lg border
                               border-[#E8E5E1]
                               bg-white px-3 sm:px-4
                               text-xs sm:text-sm
                               font-medium text-[#1C1C1C]

                               cursor-pointer transition-colors
                               hover:bg-[#F1E7DC]

                               focus-visible:outline-2
                               focus-visible:outline-offset-2
                               focus-visible:outline-[#755B43]

                               disabled:opacity-50
                               disabled:cursor-not-allowed"
                >

                    Cancel

                </button>


                {/* RESTORE BUTTON */}
                <button
                    type="button"
                    onClick={handleConfirm}
                    disabled={!canConfirm}
                    className="inline-flex h-11 sm:h-10
                               min-w-0 flex-1 sm:flex-none
                               items-center justify-center gap-2
                               rounded-lg px-3 sm:px-4
                               bg-[#18723D] text-white
                               text-xs sm:text-sm font-medium

                               cursor-pointer transition-colors
                               hover:bg-[#145C32]

                               focus-visible:outline-2
                               focus-visible:outline-offset-2
                               focus-visible:outline-[#18723D]

                               disabled:opacity-60
                               disabled:cursor-not-allowed"
                >

                    {loading ? (

                        <>

                            <FiLoader
                                className="h-4 w-4 shrink-0
                                           animate-spin
                                           motion-reduce:animate-none"
                                aria-hidden="true"
                            />

                            <span>Restoring...</span>

                        </>

                    ) : (

                        <>

                            <FiRotateCcw
                                className="h-4 w-4 shrink-0"
                                aria-hidden="true"
                            />

                            <span>Restore</span>

                        </>

                    )}

                </button>

            </div>

        </dialog>,

        document.body
    );
}

export default AppointmentRestoreModal;