import { useNavigate, useParams } from "react-router-dom";
import { FiEdit2, FiMoreVertical } from "react-icons/fi";

// APPOINTMENT LAYOUT AND SHARED BREADCRUMB
import AppointmentLayout from "../../components/AppointmentLayout";

// APPOINTMENT COMPONENTS
import AppointmentHeader from "../../components/AppointmentHeader";
import AppointmentOverview from "../../components/detail/AppointmentOverview";
import AppointmentServiceList from "../../components/detail/AppointmentServiceList";
import AppointmentCustomerInfo from "../../components/detail/AppointmentCustomerInfo";
import AppointmentBookingInfo from "../../components/detail/AppointmentBookingInfo";
import AppointmentPriceSummary from "../../components/detail/AppointmentPriceSummary";
import AppointmentStatusHistory from "../../components/detail/AppointmentStatusHistory";
import AppointmentNotes from "../../components/detail/AppointmentNotes";
import AppointmentLoading from "../../components/AppointmentLoading";

// HOOKS
import useAppointmentDetails from "../../hooks/useAppointmentDetails";
import Breadcrumb from "../../../../components/layout/BreadCrumb";
import AppointmentCheckInInfo from "../../components/detail/AppointmentCheckInInfo";

function AdminAppointmentDetail() {
    const navigate = useNavigate();
    const { id } = useParams();

    // ==========================================
    // FETCH APPOINTMENT DETAILS
    // ==========================================

    const {
        appointment,
        services,
        histories,
        loading,
        error,
        refetch,
    } = useAppointmentDetails(id, "admin");

    const isEditDisabled = loading || !!error || !appointment;

    // ==========================================
    // NAVIGATION
    // ==========================================

    function handleEdit() {
        navigate(`/admin/appointment/${id}/edit`);
    }

    return (
        <AppointmentLayout contentClassName="gap-3 sm:gap-4 pb-20 sm:pb-5">
            <Breadcrumb
                items={[
                    { label: "Dashboard", home: true },
                    { label: "Appointments", path: "/admin/appointments" },
                    { label: "Details" },
                ]}
            />

            {/* APPOINTMENT HEADER */}
            <AppointmentHeader
                variant="detail"
                title="Appointment Details"
                description={null}
                showIcon={false}
                onRefresh={refetch}
                loading={loading}
                actions={
                    <>
                        {/* EDIT - LAPTOP AND TABLET */}

                        <button
                            type="button"
                            onClick={handleEdit}
                            disabled={isEditDisabled}
                            className="
                                hidden sm:inline-flex
                                items-center justify-center
                                gap-1.5 rounded-lg
                                bg-[#C5A68A]
                                px-3 py-2
                                text-xs font-medium
                                text-[#1C1C1C]
                                cursor-pointer
                                transition-colors
                                hover:bg-[#D8BFA5]
                                disabled:cursor-not-allowed
                                disabled:opacity-50
                            "
                        >
                            <FiEdit2 className="h-4 w-4" />

                            <span className="hidden xl:inline">
                                Edit Appointment
                            </span>

                            <span className="xl:hidden">
                                Edit
                            </span>
                        </button>

                        {/* MORE ACTIONS - IMPLEMENT LATER */}

                        <button
                            type="button"
                            disabled
                            aria-label="More actions"
                            title="More actions"
                            className="
                                inline-flex items-center
                                justify-center rounded-lg
                                border border-[#E8E5E1]
                                bg-white p-2
                                text-[#666666]
                                disabled:cursor-not-allowed
                                disabled:opacity-50
                            "
                        >
                            <FiMoreVertical className="h-4 w-4" />
                        </button>
                    </>
                }
            />

            {/* ================================== */}
            {/* 05. APPOINTMENT CONTENT            */}
            {/* ================================== */}

            {loading ? (

                /* LOADING STATE */

                <AppointmentLoading />

            ) : error || !appointment ? (

                /* ERROR STATE */

                <div
                    role="alert"
                    className="
                        rounded-xl border
                        border-[#E8E5E1]
                        bg-white p-6 text-center
                    "
                >
                    <p className="text-sm text-[#DC4545]">
                        {error || "Appointment not found."}
                    </p>

                    <button
                        type="button"
                        onClick={refetch}
                        className="
                            mt-3 rounded-lg
                            bg-[#C5A68A]
                            px-4 py-2
                            text-xs font-medium
                            cursor-pointer
                        "
                    >
                        Try Again
                    </button>
                </div>

            ) : (
                <>
                    {/* ================================== */}
                    {/* 06. APPOINTMENT OVERVIEW           */}
                    {/* ================================== */}

                    <AppointmentOverview
                        appointment={appointment}
                    />

                    {/* ================================== */}
                    {/* 07. APPOINTMENT DETAIL CONTENT     */}
                    {/* ================================== */}

                    <div
                        className="
                            grid w-full min-w-0
                            grid-cols-1 xl:grid-cols-3
                            items-start gap-4
                        "
                    >

                        {/* LEFT COLUMN */}

                        <div
                            className="
                                flex min-w-0 flex-col
                                gap-4 xl:col-span-2
                            "
                        >

                            {/* SERVICES LIST */}

                            <AppointmentServiceList
                                services={services}
                            />

                            {/* STATUS HISTORY */}

                            <AppointmentStatusHistory
                                histories={histories}
                            />

                            {/* APPOINTMENT NOTES */}

                            <AppointmentNotes
                                notes={appointment?.notes}
                            />

                        </div>

                        {/* RIGHT COLUMN */}

                        <div className="flex min-w-0 flex-col gap-4">

                            {/* CUSTOMER INFORMATION */}

                            <AppointmentCustomerInfo
                                customer={appointment?.customer}
                            />

                            {/** CHECK-IN INFO */}
                            <AppointmentCheckInInfo
                                appointment={appointment}
                            />

                            {/* BOOKING INFORMATION */}

                            <AppointmentBookingInfo
                                appointment={appointment}
                            />

                            {/* PRICE SUMMARY */}

                            <AppointmentPriceSummary
                                appointment={appointment}
                            />

                        </div>

                    </div>

                    {/* MOBILE BOTTOM NAVIGATION  */}
                    <div
                        className="
                            fixed bottom-0 left-0 right-0
                            z-30 border-t border-[#E8E5E1]
                            bg-white p-3 sm:hidden
                        "
                    >
                        <button
                            type="button"
                            onClick={handleEdit}
                            disabled={isEditDisabled}
                            className="
                                flex w-full items-center
                                justify-center gap-2
                                rounded-lg bg-[#C5A68A]
                                px-4 py-3
                                text-sm font-medium
                                text-[#1C1C1C]
                                cursor-pointer
                                transition-colors
                                hover:bg-[#D8BFA5]
                                disabled:cursor-not-allowed
                                disabled:opacity-50
                            "
                        >
                            <FiEdit2 className="h-4 w-4" />

                            Edit Appointment
                        </button>
                    </div>
                </>
            )}
        </AppointmentLayout>
    );
}

export default AdminAppointmentDetail;