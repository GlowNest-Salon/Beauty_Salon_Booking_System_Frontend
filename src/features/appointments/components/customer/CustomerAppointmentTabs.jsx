
function CustomerAppointmentTabs({
    activeTab = "all",
    onTabChange,
}) {

    // TAB CONFIGURATION
    const tabs = [
        {
            key: "all",
            label: "All Bookings",
        },
        {
            key: "active",
            label: "Active",
        },
        {
            key: "pending_payment",
            label: "Pending Payment",
        },
        {
            key: "history",
            label: "History",
        },
    ];

    return (
        <nav aria-label="Appointment filters" className="w-full border-b border-[#E8E5E1]">

            <div className="flex items-center gap-4 sm:gap-6 lg:gap-8 overflow-x-auto">
                {tabs.map((tab) => {

                    const isActive = activeTab === tab.key;

                    return (
                        <button
                            key={tab.key}
                            type="button"
                            aria-pressed={isActive}
                            onClick={() => onTabChange?.(tab.key)}
                            className={`
                                relative shrink-0
                                whitespace-nowrap
                                py-2.5
                                text-xs sm:text-sm
                                transition-colors duration-200
                                focus-visible:outline
                                focus-visible:outline-2
                                focus-visible:outline-[#C5A68A]
                                ${
                                    isActive ? "font-semibold text-[#1C1C1C]" : "font-normal text-[#666666] hover:text-[#1C1C1C]"
                                }
                            `}
                        >

                            {tab.label}
                            {/* ACTIVE TAB INDICATOR */}
                            <span
                                aria-hidden="true"
                                className={`
                                    absolute bottom-0
                                    left-0 right-0 h-0.5
                                    rounded-full
                                    ${isActive ? "bg-[#1C1C1C]" : "bg-transparent"}
                                `}
                            />

                        </button>
                    );
                })}

            </div>

        </nav>
    );
}

export default CustomerAppointmentTabs;
