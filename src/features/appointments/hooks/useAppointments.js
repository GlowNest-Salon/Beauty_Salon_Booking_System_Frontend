import {useState, useEffect, useCallback, useRef,} from "react";

import appointmentService from "../../../services/appointmentService";


// NORMALIZE LARAVEL PAGINATION RESPONSE
function parseAppointmentResponse(response) {

    const result = response.data;

    const payload = Array.isArray(result?.data)
        ? result
        : result?.data;

    if (!Array.isArray(payload?.data)) {
        throw new Error(
            "Unexpected appointment response format."
        );
    }

    const meta = payload.meta ?? payload;

    return {
        appointments: payload.data,
        pagination: {
            current_page: meta.current_page,
            last_page: meta.last_page,
            per_page: meta.per_page,
            total: meta.total,
            from: meta.from,
            to: meta.to,
        },
    };
}


function useAppointments(
    scope,
    {
        filters = {},
        page = 1,
        perPage = 10,
        isArchived = false,
        fetchAll = false,
    } = {}
) {

    // STATE
    const [appointments, setAppointments] = useState([]);
    const [pagination, setPagination] = useState(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const requestId = useRef(0);


    // ARCHIVE & RESTORE ACTION STATE
    const [actionLoading, setActionLoading] = useState(false);
    const [actionError, setActionError] = useState(null);

    const actionLock = useRef(false);


    // FILTERS
    const {
        search = "",
        status = "",
        branch_id = "",
        date_from = "",
        date_to = "",
    } = filters;


    // FETCH APPOINTMENTS
    const fetchAppointments = useCallback(async () => {

        const currentRequest = ++requestId.current;

        setLoading(true);
        setError(null);

        try {

            // FETCH ALL CUSTOMER APPOINTMENTS
            if (scope === "customer" && fetchAll) {

                const allAppointments = [];

                let currentPage = 1;
                let lastPage = 1;

                do {

                    const response = await appointmentService
                        .getMyAppointments({
                            page: currentPage,
                            per_page: perPage,
                        });

                    // Ignore outdated requests
                    if (currentRequest !== requestId.current) {
                        return;
                    }

                    // Normalize response
                    const result =
                        parseAppointmentResponse(response);

                    // Validate pagination metadata
                    lastPage = Number(
                        result.pagination.last_page
                    );

                    if (
                        !Number.isInteger(lastPage) ||
                        lastPage < 1 ||
                        Number(result.pagination.current_page)
                            !== currentPage
                    ) {
                        throw new Error(
                            "Invalid appointment pagination response."
                        );
                    }

                    // Collect appointment records
                    allAppointments.push(
                        ...result.appointments
                    );

                    currentPage++;

                } while (currentPage <= lastPage);


                // Remove duplicate appointment records
                const uniqueAppointments = [
                    ...new Map(
                        allAppointments.map((appointment) => [
                            appointment.id,
                            appointment,
                        ])
                    ).values(),
                ];

                setAppointments(uniqueAppointments);

                // Customer uses frontend pagination
                setPagination(null);

                return;
            }


            // NORMAL BACKEND PAGINATION
            const params = {
                page,
                per_page: perPage,
            };

            if (search.trim()) {
                params.search = search.trim();
            }

            if (status) {
                params.status = status;
            }

            if (branch_id) {
                params.branch_id = branch_id;
            }

            if (date_from) {
                params.date_from = date_from;
            }

            if (date_to) {
                params.date_to = date_to;
            }


            // FETCH BY USER SCOPE
            let response;

            switch (scope) {

                // ADMIN & RECEPTIONIST
                case "admin":
                case "receptionist":

                    response = isArchived
                        ? await appointmentService
                            .getArchivedAppointments(params)
                        : await appointmentService
                            .getAppointments(params);

                    break;


                // STYLIST
                case "stylist":

                    response = await appointmentService
                        .getAssignedAppointments(params);

                    break;


                // CUSTOMER
                case "customer":

                    response = await appointmentService
                        .getMyAppointments(params);

                    break;


                default:

                    throw new Error(
                        "Invalid appointment scope."
                    );
            }


            // PREVENT OUTDATED RESPONSE
            if (currentRequest !== requestId.current) {
                return;
            }


            // NORMALIZE API RESPONSE
            const result =
                parseAppointmentResponse(response);

            setAppointments(result.appointments);
            setPagination(result.pagination);


        } catch (err) {

            if (currentRequest !== requestId.current) {
                return;
            }

            setAppointments([]);
            setPagination(null);

            setError(
                err.response?.data?.message ||
                err.message ||
                "Failed to load appointments."
            );

        } finally {

            if (currentRequest === requestId.current) {
                setLoading(false);
            }

        }

    }, [
        scope,
        page,
        perPage,
        isArchived,
        fetchAll,
        search,
        status,
        branch_id,
        date_from,
        date_to,
    ]);


    // AUTOMATIC FETCH
    useEffect(() => {

        fetchAppointments();

        return () => {
            requestId.current++;
        };

    }, [fetchAppointments]);


    // EXECUTE ARCHIVE OR RESTORE ACTION
    async function executeArchive(action, id) {

        // Prevent duplicate requests
        if (actionLock.current) {
            return null;
        }

        actionLock.current = true;

        setActionLoading(true);
        setActionError(null);

        try {

            const response = await action(id);

            if (response.data?.success !== true) {
                throw new Error(
                    response.data?.message ||
                    "Appointment action failed."
                );
            }

            await fetchAppointments();

            return response.data;

        } catch (err) {

            setActionError(
                err.response?.data?.message ||
                err.message ||
                "Failed to process appointment."
            );

            return null;

        } finally {

            actionLock.current = false;
            setActionLoading(false);

        }
    }


    // ARCHIVE APPOINTMENT
    async function archiveAppointment(id) {

        return executeArchive(
            appointmentService.deleteAppointment,
            id
        );
    }


    // RESTORE APPOINTMENT
    async function restoreAppointment(id) {

        return executeArchive(
            appointmentService.restoreAppointment,
            id
        );
    }


    // CLEAR ACTION ERROR
    function clearActionError() {
        setActionError(null);
    }


    // RETURN DATA
    return {
        appointments,
        pagination,
        loading,
        error,
        refetch: fetchAppointments,
        archiveAppointment,
        restoreAppointment,
        actionLoading,
        actionError,
        clearActionError,
    };
}

export default useAppointments;