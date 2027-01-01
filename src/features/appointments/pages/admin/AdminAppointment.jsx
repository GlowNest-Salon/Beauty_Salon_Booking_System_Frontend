import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import AppointmentLayout from "../../components/AppointmentLayout";

import AppointmentHeader from "../../components/AppointmentHeader";
import AppointmentSummary from "../../components/AppointmentSummary";
import AppointmentTabs from "../../components/AppointmentTabs";
import AppointmentFilter from "../../components/AppointmentFilter";

import AppointmentTable from "../../components/AppointmentTable";
import AppointmentTabletView from "../../components/AppointmentTabletView";
import AppointmentQuickDetails from "../../components/AppointmentQuickDetails";
import AppointmentMobileCard from "../../components/AppointmentMobileCard";

import AppointmentPagination from "../../components/AppointmentPagination";

import AppointmentLoading from "../../components/AppointmentLoading";
import AppointmentEmpty from "../../components/AppointmentEmpty";
import AppointmentError from "../../components/AppointmentError";

import AppointmentDeleteModal from "../../components/AppointmentDeleteModal";
import AppointmentRestoreModal from "../../components/AppointmentRestoreModal";
import useAppointments from "../../hooks/useAppointments";
import useAppointmentSummary from "../../hooks/useAppointmentSummary";

const DEFAULT_FILTERS = {
    search: "",
    branch_id: "",
    date_from: "",
    date_to: "",
    status: "",
};

function AdminAppointment() {
    const navigate = useNavigate();

    // PAGE STATE
    const [activeTab, setActiveTab] = useState("active");
    const isArchived = activeTab === "archived";
    const [page, setPage] = useState(1);
    const [perPage, setPerPage] = useState(10);
    const [selectedAppointmentId, setSelectedAppointmentId] = useState(null);

    const {
        summary,
        loading: summaryLoading,
        error: summaryError,
        refetch: refetchSummary,
    } = useAppointmentSummary();

    // FILTER STATE
    const [filters, setFilters] = useState(DEFAULT_FILTERS);

    // ==============================
    // FETCH APPOINTMENTS FROM API
    // ==============================
    const {
        appointments,
        pagination,
        loading,
        error,
        refetch,
        archiveAppointment,
        restoreAppointment,
        actionLoading,
        actionError,
        clearActionError,
    } = useAppointments("admin", {
        page,
        perPage,
        isArchived,
    });

    const filteredAppointments = useMemo(() => {
        const search = filters.search.trim().toLowerCase();

        return appointments.filter((appointment) => {
            // SEARCH FILTER
            // SEARCH FILTER
            const matchesSearch =
                !search ||
                [
                    appointment.appointment_code,
                    appointment.customer?.name,
                    appointment.customer?.phone, // Already supports phone
                    appointment.package_name,
                ].some((value) =>
                    String(value ?? "")
                        .toLowerCase()
                        .includes(search),
                );
            // STATUS FILTER
            const matchesStatus =
                !filters.status || appointment.status === filters.status;

            // BRANCH FILTER
            const matchesBranch =
                !filters.branch_id ||
                String(appointment.branch_id) === String(filters.branch_id);

            // NORMALIZE APPOINTMENT DATE
            const appointmentDate = String(appointment.appointment_date ?? "").slice(
                0,
                10,
            );

            // FROM DATE FILTER
            const matchesFromDate =
                !filters.date_from ||
                (appointmentDate && appointmentDate >= filters.date_from);

            // TO DATE FILTER
            const matchesToDate =
                !filters.date_to ||
                (appointmentDate && appointmentDate <= filters.date_to);
            return (
                matchesSearch &&
                matchesStatus &&
                matchesBranch &&
                matchesFromDate &&
                matchesToDate
            );
        });
    }, [appointments, filters]);

    // ==========================================
    // SELECTED APPOINTMENT
    // ==========================================
    const selectedAppointment =
        filteredAppointments.find(
            (appointment) => appointment.id === selectedAppointmentId,
        ) ??
        filteredAppointments[0] ??
        null;

    // ARCHIVE & RESTORE MODAL STATE
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [isRestoreModalOpen, setIsRestoreModalOpen] = useState(false);

    const [actionAppointment, setActionAppointment] = useState(null);

    useEffect(() =>{
        if(!loading && pagination?.last_page && page> pagination.last_page){
            setPage(pagination.last_page);
            setSelectedAppointmentId(null);
        }
    },[loading, pagination, page]);

    async function handleRefresh() {
        await Promise.all([refetch(), refetchSummary()]);
    }

    function handleView(appointment) {
        navigate(`/admin/appointment/${appointment.id}`);
    }

    function handleEdit(appointment) {
        console.log("Edit:", appointment);
    }

    // Open Archived Modal
    function handleDelete(appointment) {
        if (actionLoading || isArchived || !appointment) {
            return;
        }

        clearActionError();
        setActionAppointment(appointment);
        setIsDeleteModalOpen(true);
    }

    // Open Restore Modal
    function handleRestore(appointment) {
        if (actionLoading || !isArchived || !appointment) {
            return;
        }

        clearActionError();
        setActionAppointment(appointment);
        setIsRestoreModalOpen(true);
    }

    // CONFIRM ARCHIVE
    async function handleConfirmArchive(appointment) {

        if (actionLoading || appointment?.id == null) {
            return;
        }

        const result = await archiveAppointment(appointment.id);

        if (!result?.success) {
            return;
        }

        setIsDeleteModalOpen(false);
        setActionAppointment(null);
        setSelectedAppointmentId(null);

        await refetchSummary();
    }

    // CONFIRM RESTORE
    async function handleConfirmRestore(appointment) {

        if (actionLoading || appointment?.id == null) {
            return;
        }

        const result = await restoreAppointment(appointment.id);

        if (!result?.success) {
            return;
        }

        setIsRestoreModalOpen(false);
        setActionAppointment(null);
        setSelectedAppointmentId(null);

        await refetchSummary();
    }


    // Tab Change
    function handleTabChange(tab) {
        setActiveTab(tab);
        handleResetFilters();
    }

    // Status Change
    function handleStatusChange(status) {
        setActiveTab("active");

        setFilters((previous) => ({
            ...previous,
            status: status,
        }));

        setPage(1);
        setSelectedAppointmentId(null);
    }

    // Filter
    function handleFilterChange(updatedFilters) {
        setFilters(updatedFilters);
        setPage(1);
        setSelectedAppointmentId(null);
    }

    // reset filter
    function handleResetFilters() {
        handleFilterChange({ ...DEFAULT_FILTERS });
    }

    // Appointment Selection 
    function handleSelectAppointment(appointment) {
        setSelectedAppointmentId(appointment.id);
    }

    // page 
    function handlePageChange(newPage) {
        setPage(newPage);
        setSelectedAppointmentId(null);
    }

    function handlePerPageChange(newPerPage) {
        setPerPage(Number(newPerPage));
        setPage(1);
        setSelectedAppointmentId(null);
    }

    function handleCloseModal() {

        if (actionLoading) {
            return;
        }

        setIsDeleteModalOpen(false);
        setIsRestoreModalOpen(false);
        setActionAppointment(null);

        clearActionError();
    }

    // ==========================================
    // ADMIN APPOINTMENT PAGE
    // ==========================================
    return (
        <AppointmentLayout>
            {/*  APPOINTMENT HEADER   */}
            <AppointmentHeader
                onRefresh={handleRefresh}
                loading={loading || summaryLoading}
            />

            {/*  APPOINTMENT SUMMARY    */}

            <AppointmentSummary
                summary={summary ?? {}}
                activeStatus={isArchived ? "__archived__" : filters.status}
                onStatusChange={handleStatusChange}
                loading={summaryLoading}
            />

            {/* APPOINTMENT RECORDS CONTAINER  */}
            <section
                className="w-full min-w-0
                                rounded-xl border
                                border-[#E8E5E1] bg-white"
            >

                {/* APPOINTMENT TABS                   */}
                <AppointmentTabs
                    activeTab={activeTab}
                    onTabChange={handleTabChange}
                    totalRecords={filteredAppointments.length}
                    loading={loading}
                />

                {/* APPOINTMENT FILTER */}
                <div className="p-3 sm:p-4">
                    <AppointmentFilter
                        filters={filters}
                        showBranchFilter={false}
                        onFilterChange={handleFilterChange}
                    />
                </div>

                {/* APPOINTMENT CONTENT */}
                <div
                    className="w-full min-w-0
                                px-3 pb-3 sm:px-4 sm:pb-4"
                >
                    {loading ? (
                        /* LOADING STATE */

                        <AppointmentLoading />
                    ) : error ? (
                        /* ERROR STATE */

                        <AppointmentError message={error} onRetry={handleRefresh} />
                    ) : filteredAppointments.length === 0 ? (
                        /* EMPTY STATE */

                        <AppointmentEmpty
                            title={
                                appointments.length > 0
                                    ? "No matching appointments"
                                    : isArchived
                                        ? "No archived appointments"
                                        : "No appointments found"
                            }
                            description={
                                appointments.length > 0
                                    ? "No appointments on this page match your current filters."
                                    : isArchived
                                        ? "There are no archived appointments to display."
                                        : "There are no appointments to display at the moment."
                            }
                            actionLabel={
                                appointments.length > 0 ? "Reset Filters" : "Refresh"
                            }
                            onAction={
                                appointments.length > 0
                                    ? handleResetFilters
                                    : handleRefresh
                            }
                        />
                    ) : (
                        <>
                            {/* 05. LAPTOP VIEW */}
                            <div className="hidden w-full min-w-0 xl:block">
                                <AppointmentTable
                                    appointments={filteredAppointments}
                                    pagination={pagination}
                                    isArchived={isArchived}
                                    showBranch={false}
                                    onView={handleView}
                                    onEdit={handleEdit}
                                    onDelete={handleDelete}
                                    onRestore={handleRestore}
                                />
                            </div>

                            {/* 06. TABLET VIEW  */}
                            <div
                                className="hidden w-full
                                            min-w-0
                                            md:block xl:hidden"
                            >
                                <AppointmentTabletView
                                    appointments={filteredAppointments}
                                    selectedAppointment={selectedAppointment}
                                    onSelectAppointment={handleSelectAppointment}
                                    showBranch={false}
                                >
                                    <AppointmentQuickDetails
                                        appointment={selectedAppointment}
                                        isArchived={isArchived}
                                        showBranch={false}
                                        onView={handleView}
                                        onEdit={handleEdit}
                                        onDelete={handleDelete}
                                        onRestore={handleRestore}
                                    />
                                </AppointmentTabletView>
                            </div>


                            {/*  MOBILE VIEW  */}
                            <div
                                className="flex w-full min-w-0
                                            flex-col gap-3
                                            md:hidden"
                            >
                                {filteredAppointments.map((appointment) => (
                                    <AppointmentMobileCard
                                        key={appointment.id}
                                        appointment={appointment}
                                        isArchived={isArchived}
                                        showBranch={false}
                                        onView={handleView}
                                        onEdit={handleEdit}
                                        onDelete={handleDelete}
                                        onRestore={handleRestore}
                                    />
                                ))}
                            </div>
                        </>
                    )}
                </div>

                {/*  APPOINTMENT PAGINATION         */}
                {!error && appointments.length > 0 && (
                    <AppointmentPagination
                        pagination={pagination}
                        onPageChange={handlePageChange}
                        onPerPageChange={handlePerPageChange}
                        loading={loading}
                    />
                )}
            </section>

            {/* ARCHIVE CONFIRMATION MODAL     */}
            <AppointmentDeleteModal
                isOpen={isDeleteModalOpen}
                appointment={actionAppointment}
                loading={actionLoading}
                error={actionError}
                onClose={handleCloseModal}
                onConfirm={handleConfirmArchive}
            />

            {/* RESTORE CONFIRMATION MODAL     */}
            <AppointmentRestoreModal
                isOpen={isRestoreModalOpen}
                appointment={actionAppointment}
                loading={actionLoading}
                error={actionError}
                onClose={handleCloseModal}
                onConfirm={handleConfirmRestore}
            />
        </AppointmentLayout>
    );
}

export default AdminAppointment;
