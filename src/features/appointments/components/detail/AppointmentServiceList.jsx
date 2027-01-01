import {
    FiScissors,
    FiUser,
    FiClock,
} from "react-icons/fi";

// FORMAT ASSIGNMENT TYPE
function formatAssignmentType(value) {
    if (!value) return "—";

    return String(value)
        .replaceAll("_", " ")
        .replace(/\b\w/g, (char) => char.toUpperCase());
}

// FORMAT PRICE
function formatPrice(value) {
    if (value == null || value === "") return "—";

    const amount = Number(value);

    return Number.isFinite(amount)
        ? `$${amount.toFixed(2)}`
        : "—";
}

// APPOINTMENT SERVICE LIST
function AppointmentServiceList({ services = [] }) {
    const serviceList = Array.isArray(services)
        ? services
        : [];

    // SORT BY SERVICE SEQUENCE
    const sortedServices = [...serviceList].sort(
        (a, b) =>
            (a.sequence_order ?? 0) -
            (b.sequence_order ?? 0)
    );

    // TOTAL DURATION
    const totalDuration = sortedServices.reduce(
        (total, service) =>
            total + (Number(service.duration) || 0),
        0
    );

    return (
        <section className="
            w-full min-w-0
            rounded-xl border
            border-[#E8E5E1]
            bg-white
        ">

            {/* ================================== */}
            {/* 01. SECTION HEADER                 */}
            {/* ================================== */}

            <div className="
                flex flex-wrap items-center
                justify-between gap-2
                border-b border-[#E8E5E1]
                px-3 py-3 sm:px-4
            ">

                <div className="flex items-center gap-2">
                    <FiScissors className="
                        h-5 w-5 shrink-0
                        text-[#755B43]
                    "/>

                    <h2 className="
                        text-sm sm:text-base
                        font-semibold
                        text-[#1C1C1C]
                    ">
                        Booked Services & Assigned Stylists
                    </h2>
                </div>

                <span className="
                    rounded-md bg-[#F1E7DC]
                    px-2.5 py-1.5
                    text-xs font-medium
                    text-[#755B43]
                ">
                    {sortedServices.length} Services
                    {" · "}
                    {totalDuration} min
                </span>

            </div>

            {/* ================================== */}
            {/* 02. EMPTY STATE                    */}
            {/* ================================== */}

            {sortedServices.length === 0 ? (

                <div className="
                    flex flex-col items-center
                    justify-center gap-2
                    px-4 py-10 text-center
                ">
                    <FiScissors className="
                        h-8 w-8 text-[#C5A68A]
                    "/>

                    <p className="
                        text-sm font-medium
                        text-[#1C1C1C]
                    ">
                        No services available
                    </p>

                    <p className="
                        text-xs text-[#666666]
                    ">
                        Booked services will appear here.
                    </p>
                </div>

            ) : (

                <>

                    {/* ================================== */}
                    {/* 03. LAPTOP TABLE                   */}
                    {/* ================================== */}

                    <div className="
                        hidden xl:block
                        overflow-x-auto
                    ">

                        <table className="
                            w-full min-w-[600px]
                            border-collapse text-left
                        ">

                            <thead className="bg-[#F8F4EF]">
                                <tr className="
                                    border-b border-[#E8E5E1]
                                    text-xs font-medium
                                    text-[#666666]
                                ">
                                    <th className="px-3 py-3">
                                        #
                                    </th>

                                    <th className="px-3 py-3">
                                        Service Name
                                    </th>

                                    <th className="px-3 py-3">
                                        Assigned Stylist
                                    </th>

                                    <th className="px-3 py-3">
                                        Assignment Type
                                    </th>

                                    <th className="px-3 py-3">
                                        Duration
                                    </th>

                                    <th className="px-3 py-3 text-right">
                                        Price
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="
                                divide-y divide-[#E8E5E1]
                            ">

                                {sortedServices.map(
                                    (service, index) => (

                                    <tr
                                        key={service.id}
                                        className="
                                            text-xs
                                            hover:bg-[#F8F4EF]
                                            transition-colors
                                        "
                                    >

                                        <td className="
                                            px-3 py-4
                                            text-[#666666]
                                        ">
                                            {index + 1}
                                        </td>

                                        <td className="
                                            px-3 py-4
                                            font-medium
                                            text-[#1C1C1C]
                                        ">
                                            {service.service_name ?? "—"}
                                        </td>

                                        <td className="
                                            px-3 py-4
                                            text-[#666666]
                                        ">
                                            {service.stylist?.name
                                                ?? "Unassigned"}
                                        </td>

                                        <td className="px-3 py-4">
                                            <span className="
                                                inline-flex
                                                rounded-md
                                                bg-[#F1E7DC]
                                                px-2 py-1
                                                text-[11px]
                                                font-medium
                                                text-[#755B43]
                                            ">
                                                {formatAssignmentType(
                                                    service.assignment_type
                                                )}
                                            </span>
                                        </td>

                                        <td className="
                                            px-3 py-4
                                            whitespace-nowrap
                                            text-[#666666]
                                        ">
                                            {service.duration != null
                                                ? `${service.duration} min`
                                                : "—"}
                                        </td>

                                        <td className="
                                            px-3 py-4
                                            text-right
                                            font-semibold
                                            text-[#1C1C1C]
                                        ">
                                            {formatPrice(service.price)}
                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                    {/* ================================== */}
                    {/* 04. TABLET AND MOBILE CARDS        */}
                    {/* ================================== */}

                    <div className="
                        flex flex-col gap-3
                        p-3 sm:p-4
                        xl:hidden
                    ">

                        {sortedServices.map(
                            (service, index) => (

                            <article
                                key={service.id}
                                className="
                                    rounded-lg border
                                    border-[#E8E5E1]
                                    p-3
                                "
                            >

                                <div className="
                                    flex items-start
                                    justify-between gap-3
                                ">

                                    <div className="min-w-0">

                                        <p className="
                                            text-sm font-semibold
                                            text-[#1C1C1C]
                                        ">
                                            {index + 1}.{" "}
                                            {service.service_name ?? "—"}
                                        </p>

                                        <div className="
                                            mt-2 flex items-center
                                            gap-2 text-xs
                                            text-[#666666]
                                        ">
                                            <FiUser className="
                                                h-3.5 w-3.5
                                                shrink-0
                                            "/>

                                            {service.stylist?.name
                                                ?? "Unassigned"}
                                        </div>

                                    </div>

                                    <span className="
                                        shrink-0
                                        text-sm font-semibold
                                        text-[#1C1C1C]
                                    ">
                                        {formatPrice(service.price)}
                                    </span>

                                </div>

                                <div className="
                                    mt-3 flex flex-wrap
                                    items-center
                                    justify-between gap-2
                                ">

                                    <span className="
                                        rounded-md
                                        bg-[#F1E7DC]
                                        px-2 py-1
                                        text-[11px]
                                        font-medium
                                        text-[#755B43]
                                    ">
                                        {formatAssignmentType(
                                            service.assignment_type
                                        )}
                                    </span>

                                    <div className="
                                        flex items-center gap-1
                                        text-xs text-[#666666]
                                    ">
                                        <FiClock className="
                                            h-3.5 w-3.5
                                        "/>

                                        {service.duration != null
                                            ? `${service.duration} min`
                                            : "—"}
                                    </div>

                                </div>

                            </article>

                        ))}

                    </div>

                </>

            )}

        </section>
    );
}

export default AppointmentServiceList;