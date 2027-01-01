
import Breadcrumb from "../../../../components/layout/Breadcrumb";

function CustomerAppointmentHeader() {
    const breadcrumbItems = [
        {
            label: "Home",
            path: "/",
            home: true,
        },
        {
            label: "My Bookings",
        },
    ];

    return (
        <header className="min-w-0">

            {/* BREADCRUMB */}
            <Breadcrumb
                items={breadcrumbItems}
                className="mb-2"
                showMobileBack={true}
            />

            {/* PAGE HEADING */}
            <h1 className=" text-xl md:text-2xl font-semibold tracking-tight leading-tight text-[#1C1C1C]">
                My Bookings
            </h1>

            <p className=" mt-1 text-xs sm:text-sm font-normal leading-relaxed text-[#666666]">
                Manage your appointments and keep track
                of your beauty experiences.
            </p>

        </header>
    );
}

export default CustomerAppointmentHeader;
