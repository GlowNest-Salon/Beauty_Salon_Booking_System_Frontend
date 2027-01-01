
import { useState, useEffect, useCallback, useRef } from "react";
import appointmentService from "../../../services/appointmentService";

function useAppointmentSummary(scope = "admin") {

    // STATE
    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const requestId = useRef(0);

    // FETCH APPOINTMENT SUMMARY
    const fetchSummary = useCallback(async () => {

        const currentRequest = ++requestId.current;

        setLoading(true);
        setError(null);
        setSummary(null);

        try {

            // FETCH BY USER SCOPE
            let response;

            switch (scope) {

                // ADMIN & RECEPTIONIST
                case "admin":
                case "receptionist":

                    response = await appointmentService
                        .getSummary();

                    break;

                // CUSTOMER
                case "customer":

                    response = await appointmentService
                        .getMySummary();

                    break;

                default:

                    throw new Error(
                        "Invalid appointment summary scope."
                    );
            }

            // PREVENT OUTDATED RESPONSE
            if (currentRequest !== requestId.current) {
                return;
            }

            // HANDLE API RESPONSE
            const data = response.data?.data;

            if (!data || typeof data !== "object" || Array.isArray(data)) {
                throw new Error(
                    "Unexpected appointment summary response."
                );
            }

            setSummary(data);

        } catch (err) {

            if (currentRequest !== requestId.current) {
                return;
            }

            setSummary(null);

            setError(
                err.response?.data?.message ||
                err.message ||
                "Failed to load appointment summary."
            );

        } finally {

            if (currentRequest === requestId.current) {
                setLoading(false);
            }

        }

    }, [scope]);

    // AUTOMATIC FETCH
    useEffect(() => {

        fetchSummary();

        return () => {
            requestId.current++;
        };

    }, [fetchSummary]);

    // RETURN DATA
    return {
        summary,
        loading,
        error,
        refetch: fetchSummary,
    };
}

export default useAppointmentSummary;
