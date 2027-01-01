
import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";

import CustomerAppointmentHeader from "../../components/customer/CustomerAppointmentHeader";
import CustomerAppointmentSummary from "../../components/customer/CustomerAppointmentSummary";
import CustomerAppointmentTabs from "../../components/customer/CustomerAppointmentTabs";
import CustomerAppointmentFilter from "../../components/customer/CustomerAppointmentFilter";
import CustomerAppointmentList from "../../components/customer/CustomerAppointmentList";
import AppointmentPagination from "../../components/AppointmentPagination";
import useAppointmentSummary from "../../hooks/useAppointmentSummary";
import useAppointments from "../../hooks/useAppointments";


// STATUS GROUPS
const STATUS_GROUPS = {
    active: [
        "confirmed",
        "in_progress",
    ],
    pending_payment: [
        "pending_payment",
    ],
    history: [
        "completed",
        "cancelled",
        "expired",
        "no_show",
    ],
};


function CustomerAppointment() {

    const navigate = useNavigate();

    // STATE
    const [activeTab, setActiveTab] = useState("all");
    const [search, setSearch] = useState("");
    const [sort, setSort] = useState("latest");


    // FRONTEND PAGINATION
    const [page, setPage] = useState(1);
    const perPage = 6;


    // FETCH CUSTOMER APPOINTMENT SUMMARY
    const {
        summary,
        loading: summaryLoading,
        error: summaryError,
        refetch: refetchSummary,
    } = useAppointmentSummary("customer");


    // FETCH ALL CUSTOMER APPOINTMENTS
    const {
        appointments,
        loading: appointmentsLoading,
        error: appointmentsError,
        refetch: refetchAppointments,
    } = useAppointments("customer", {
        fetchAll: true,
        perPage: 10,
    });


    // FRONTEND SEARCH, FILTER AND SORT
    const filteredAppointments = useMemo(() => {

        let result = [...appointments];

        // FILTER BY ACTIVE TAB
        const statuses = STATUS_GROUPS[activeTab];

        if (statuses) {
            result = result.filter((appointment) =>
                statuses.includes(appointment.status)
            );
        }


        // SEARCH APPOINTMENTS
        const keyword = search.trim().toLowerCase();

        if (keyword) {

            result = result.filter((appointment) => {

                const searchableFields = [
                    appointment.appointment_code,
                    appointment.package_name,
                    appointment.branch?.name,
                    appointment.appointment_date,
                    appointment.status?.replaceAll("_", " "),
                ];

                return searchableFields.some((field) =>
                    String(field ?? "")
                        .toLowerCase()
                        .includes(keyword)
                );
            });
        }


        // SORT BY APPOINTMENT DATE AND TIME
        result.sort((a, b) => {

            const dateA =
                `${a.appointment_date ?? ""} ${a.start_time ?? ""}`;

            const dateB =
                `${b.appointment_date ?? ""} ${b.start_time ?? ""}`;

            return sort === "oldest"
                ? dateA.localeCompare(dateB)
                : dateB.localeCompare(dateA);
        });

        return result;

    }, [appointments, activeTab, search, sort]);


    // FRONTEND PAGINATION
    const totalAppointments = filteredAppointments.length;

    const totalPages = Math.max(
        1,
        Math.ceil(totalAppointments / perPage)
    );

    const currentPage = Math.min(
        Math.max(page, 1),
        totalPages
    );

    const startIndex = (currentPage - 1) * perPage;

    const paginatedAppointments = filteredAppointments.slice(
        startIndex,
        startIndex + perPage
    );


    // PAGINATION INFORMATION
    const pagination = {
        current_page: currentPage,
        last_page: totalPages,
        per_page: perPage,
        total: totalAppointments,

        from: totalAppointments > 0
            ? startIndex + 1
            : null,

        to: totalAppointments > 0
            ? Math.min(
                startIndex + perPage,
                totalAppointments
            )
            : null,
    };


    // HANDLE TAB CHANGE
    function handleTabChange(tab) {
        setActiveTab(tab);
        setPage(1);
    }


    // HANDLE SEARCH
    function handleSearchChange(value) {
        setSearch(value);
        setPage(1);
    }


    // HANDLE SORT
    function handleSortChange(value) {
        setSort(value);
        setPage(1);
    }


    // HANDLE PAGE CHANGE
    function handlePageChange(nextPage) {

        if (
            !Number.isInteger(nextPage) ||
            nextPage < 1 ||
            nextPage > totalPages
        ) {
            return;
        }

        setPage(nextPage);
    }


    // HANDLE VIEW DETAILS
    function handleViewDetails(id) {

        if (id == null) {
            return;
        }

        navigate(`/my-booking/${id}`);
    }


    // HANDLE BOOK AGAIN
    function handleBookAgain(appointment) {

        const allowedStatuses = [
            "completed",
            "expired",
        ];

        // VALIDATE APPOINTMENT
        if (
            appointment?.id == null ||
            !allowedStatuses.includes(appointment.status)
        ) {
            return;
        }

        // NAVIGATE TO NEW BOOKING
        navigate("/booking", {
            state: {
                rebookAppointmentId: appointment.id,

                branchId:
                    appointment.branch_id ??
                    appointment.branch?.id ??
                    null,

                salonPackageId:
                    appointment.salon_package_id ??
                    appointment.salon_package?.id ??
                    null,
            },
        });
    }


    return (
        <main className="
            min-h-screen w-full
            font-sans antialiased
            text-[#1C1C1C] bg-[#F8F4EF]
        ">

            <div className="
                w-full px-3 sm:px-4 lg:px-5
                py-3 flex flex-col gap-3
            ">

                {/* PAGE HEADER */}
                <CustomerAppointmentHeader />


                {/* APPOINTMENT SUMMARY */}
                <CustomerAppointmentSummary
                    summary={summary}
                    loading={summaryLoading}
                    error={summaryError}
                    activeTab={activeTab}
                    onTabChange={handleTabChange}
                    onRetry={refetchSummary}
                />


                {/* APPOINTMENT TABS */}
                <CustomerAppointmentTabs
                    activeTab={activeTab}
                    onTabChange={handleTabChange}
                />


                {/* APPOINTMENT SEARCH AND SORT */}
                <CustomerAppointmentFilter
                    search={search}
                    sort={sort}
                    onSearchChange={handleSearchChange}
                    onSortChange={handleSortChange}
                />


                {/* APPOINTMENT LIST */}
                <CustomerAppointmentList
                    appointments={paginatedAppointments}
                    pagination={pagination}
                    loading={appointmentsLoading}
                    error={appointmentsError}
                    onRetry={refetchAppointments}
                    onViewDetails={handleViewDetails}
                    onBookAgain={handleBookAgain}
                />


                {/* PAGINATION */}
                {!appointmentsLoading &&
                    !appointmentsError &&
                    pagination.last_page > 1 && (

                        <AppointmentPagination
                            pagination={pagination}
                            onPageChange={handlePageChange}
                            loading={appointmentsLoading}
                            showRecordInfo={false}
                            showPerPage={false}
                        />

                )}

            </div>

        </main>
    );
}

export default CustomerAppointment;
