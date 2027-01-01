import {
    FiCalendar,
    FiPackage,
    FiBookmark,
    FiUsers,
    FiClock,
} from "react-icons/fi";

// FORMAT LABEL
function formatLabel(value) {
    if (!value) return "—";

    return String(value)
        .replaceAll("_", " ")
        .replace(/\b\w/g, (char) => char.toUpperCase());
}

// REUSABLE BOOKING INFORMATION ITEM
function BookingInfoItem({
    icon: Icon,
    label,
    value,
}) {
    return (
        <div className="
            flex min-w-0 items-center gap-3
        ">

            {/* ICON */}
            <div className="
                flex h-9 w-9 shrink-0
                items-center justify-center
                rounded-lg bg-[#F8F4EF]
                text-[#755B43]
            ">
                <Icon className="h-4 w-4" />
            </div>

            {/* INFORMATION */}
            <div className="min-w-0">

                <p className="
                    text-[11px] text-[#666666]
                ">
                    {label}
                </p>

                <p className="
                    mt-0.5 break-words
                    text-xs font-medium
                    text-[#1C1C1C]
                ">
                    {value ?? "—"}
                </p>

            </div>

        </div>
    );
}

// APPOINTMENT BOOKING INFORMATION
function AppointmentBookingInfo({
    appointment = null,
}) {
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
                <FiCalendar className="
                    h-5 w-5 shrink-0
                    text-[#755B43]
                "/>

                <h2 className="
                    text-sm font-semibold
                    text-[#1C1C1C]
                ">
                    Booking Information
                </h2>
            </div>

            {/* BOOKING INFORMATION CONTENT */}
            <div className="
                flex flex-col
                gap-4 p-3 sm:p-4
            ">

                {/* PACKAGE NAME */}
                <BookingInfoItem
                    icon={FiPackage}
                    label="Package Name"
                    value={appointment?.package_name}
                />

                {/* BOOKING TYPE */}
                <BookingInfoItem
                    icon={FiBookmark}
                    label="Booking Type"
                    value={formatLabel(
                        appointment?.booking_type
                    )}
                />

                {/* ASSIGNMENT MODE */}
                <BookingInfoItem
                    icon={FiUsers}
                    label="Assignment Mode"
                    value={formatLabel(
                        appointment?.assignment_mode
                    )}
                />

                {/* APPOINTMENT DATE */}
                <BookingInfoItem
                    icon={FiCalendar}
                    label="Appointment Date"
                    value={appointment?.appointment_date}
                />

                {/* START TIME */}
                <BookingInfoItem
                    icon={FiClock}
                    label="Start Time"
                    value={appointment?.start_time}
                />

                {/* END TIME */}
                <BookingInfoItem
                    icon={FiClock}
                    label="End Time"
                    value={appointment?.end_time}
                />

            </div>

        </section>
    );
}

export default AppointmentBookingInfo;