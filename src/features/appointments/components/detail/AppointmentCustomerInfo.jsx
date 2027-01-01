import {
    FiUser,
    FiPhone,
} from "react-icons/fi";

// GET CUSTOMER INITIALS
function getInitials(name) {
    if (!name?.trim()) return "";

    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((word) => word.charAt(0))
        .join("")
        .toUpperCase();
}

function AppointmentCustomerInfo({
    customer = null,
}) {
    const initials = getInitials(customer?.name);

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
                <FiUser className="
                    h-5 w-5 shrink-0
                    text-[#755B43]
                "/>

                <h2 className="
                    text-sm font-semibold
                    text-[#1C1C1C]
                ">
                    Customer Information
                </h2>
            </div>

            {/* CUSTOMER INFORMATION */}
            <div className="p-3 sm:p-4">

                {/* CUSTOMER PROFILE */}
                <div className="
                    flex min-w-0
                    items-center gap-3
                ">

                    {/* AVATAR */}
                    <div className="
                        flex h-11 w-11 shrink-0
                        items-center justify-center
                        rounded-full
                        bg-[#F1E7DC]
                        text-sm font-semibold
                        text-[#755B43]
                    ">
                        {initials || (
                            <FiUser className="h-5 w-5" />
                        )}
                    </div>

                    {/* NAME AND CUSTOMER ID */}
                    <div className="min-w-0">
                        <p className="
                            break-words text-sm
                            font-semibold
                            text-[#1C1C1C]
                        ">
                            {customer?.name ?? "—"}
                        </p>

                        <p className="
                            mt-1 text-xs
                            text-[#666666]
                        ">
                            User Id: {customer?.id ?? "—"}
                        </p>
                    </div>

                </div>

                {/* DIVIDER */}
                <div className="
                    my-3 border-t
                    border-[#E8E5E1]
                "/>

                {/* PHONE NUMBER */}
                <div className="
                    flex min-w-0
                    items-center gap-3
                ">
                    <div className="
                        flex h-9 w-9 shrink-0
                        items-center justify-center
                        rounded-lg bg-[#F8F4EF]
                        text-[#755B43]
                    ">
                        <FiPhone className="h-4 w-4" />
                    </div>

                    <div className="min-w-0">

                        <p className="
                            text-[11px]
                            text-[#666666]
                        ">
                            Phone Number
                        </p>

                        {customer?.phone ? (
                            <a
                                href={`tel:${customer.phone}`}
                                className="
                                    mt-0.5 block
                                    break-words text-xs
                                    font-medium
                                    text-[#1C1C1C]
                                    hover:text-[#755B43]
                                    hover:underline
                                "
                            >
                                {customer.phone}
                            </a>
                        ) : (
                            <p className="
                                mt-0.5 text-xs
                                text-[#1C1C1C]
                            ">
                                —
                            </p>
                        )}

                    </div>
                </div>

            </div>

        </section>
    );
}

export default AppointmentCustomerInfo;