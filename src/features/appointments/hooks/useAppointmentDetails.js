import {
    useState,
    useEffect,
    useCallback,
    useRef,
} from "react";

import appointmentService from "../../../services/appointmentService";
const useAppointmentDetails = (id, scope) => {
    // STATES
    const [appointment, setAppointment] = useState(null);
    const [services, setServices] = useState([]);
    const [histories, setHistories] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const requestIdRef = useRef(0);

    // FETCH APPOINTMENT DETAILS
    const fetchAppointmentDetails = useCallback(async () => {

        const requestId = ++requestIdRef.current;

        setAppointment(null);
        setServices([]);
        setHistories([]);
        setError(null);

        if (!id) {
            setError("Appointment ID is required.");
            setLoading(false);
            return;
        }

        try {
            setLoading(true);

            let response;
            let servicesData = [];
            let historiesData = [];

            switch (scope) {

                // ADMIN / RECEPTIONIST
                case "admin":
                case "receptionist": {

                    const [
                        appointmentResponse,
                        servicesResponse,
                        historiesResponse,
                    ] = await Promise.all([

                        // Appointment Details
                        appointmentService.getAppointmentById(id),

                        // Appointment Services
                        appointmentService.getAppointmentService(id),

                        // Appointment Status Histories
                        appointmentService.getAppointmentStatusHistories(id),

                    ]);

                    response = appointmentResponse;

                    servicesData = servicesResponse.data?.data ?? servicesResponse.data;

                    historiesData = historiesResponse.data?.data ?? historiesResponse.data;

                    break;
                }

                // STYLIST
                case "stylist": {
                    response = await appointmentService.getAssignedAppointmentById(id);
                    break;
                }

                // CUSTOMER
                case "customer": {
                    response = await appointmentService.getMyAppointmentById(id);
                    break;
                }

                default:
                    throw new Error("Invalid appointment scope");
            }

            // IGNORE OUTDATED REQUESTS
            if (requestId !== requestIdRef.current) {
                return;
            }

            // RESPONSE DATA
            const data = response.data?.data ?? response.data;

            // VALIDATE APPOINTMENT DATA
            if (
                !data ||
                typeof data !== "object" ||
                Array.isArray(data)
            ) {
                throw new Error(
                    "Invalid appointment details response."
                );
            }

            // VALIDATE COLLECTIONS
            if (!Array.isArray(servicesData)) {
                throw new Error(
                    "Invalid appointment services response."
                );
            }

            if (!Array.isArray(historiesData)) {
                throw new Error(
                    "Invalid appointment status histories response."
                );
            }


            // UPDATE STATES
            setAppointment(data);
            setServices(servicesData);
            setHistories(historiesData);

        } catch (error) {

            if (requestId !== requestIdRef.current) {
                return;
            }

            setError(
                error.response?.data?.message ||
                error.message ||
                "Failed to fetch appointment details."
            );

        } finally {

            if (requestId === requestIdRef.current) {
                setLoading(false);
            }

        }

    }, [id, scope]);

    // INITIAL FETCH
    useEffect(() => {

        fetchAppointmentDetails();

        return () => {
            requestIdRef.current += 1;
        };

    }, [fetchAppointmentDetails]);

    // RETURN VALUES
    return {
        appointment,
        services,
        histories,
        loading,
        error,
        refetch: fetchAppointmentDetails,
    };
};

export default useAppointmentDetails;