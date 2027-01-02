import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../../services/api";

const getStaff = (payload) => {
    if (payload?.data?.data && !Array.isArray(payload.data.data)) {
        return payload.data.data;
    }
    if (payload?.data && !Array.isArray(payload.data)) return payload.data;
    if (payload?.staff && !Array.isArray(payload.staff)) return payload.staff;
    if (payload && typeof payload === "object" && !Array.isArray(payload)) {
        return payload;
    }
    return null;
};

const getValue = (value, fallback = "—") => {
    if (value === null || value === undefined || value === "") return fallback;
    if (typeof value === "object") return value.name ?? value.full_name ?? fallback;
    return String(value);
};

const ShowStaff = ({ staffId: staffIdProp, endpoint = "/staff" }) => {
    const params = useParams();
    const staffId = staffIdProp ?? params.staffId;
    const [staff, setStaff] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        const loadStaff = async () => {
            setLoading(true);
            setError("");
            setStaff(null);

            if (!staffId) {
                setError("A staff ID is required.");
                setLoading(false);
                return;
            }

            try {
                const response = await api.get(`${endpoint}/${staffId}`);
                if (!active) return;
                const result = getStaff(response.data);
                if (!result) {
                    setError("Staff member not found.");
                } else {
                    setStaff(result);
                }
            } catch (requestError) {
                if (!active) return;
                setError(
                    requestError.response?.data?.message ??
                        requestError.message ??
                        "Failed to load staff member.",
                );
            } finally {
                if (active) setLoading(false);
            }
        };

        loadStaff();
        return () => {
            active = false;
        };
    }, [endpoint, staffId]);

    if (loading) {
        return (
            <div className="rounded-xl border border-gray-200 bg-white p-6 text-sm text-gray-500">
                Loading staff member...
            </div>
        );
    }

    if (error) {
        return (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
                {error}
            </div>
        );
    }

    const fields = [
        ["ID", staff.id ?? staff.staff_id],
        ["Name", staff.name ?? staff.full_name ?? staff.username],
        ["Email", staff.email],
        ["Phone", staff.phone ?? staff.phone_number],
        ["Role", staff.role ?? staff.position ?? staff.staff_role],
        ["Status", staff.status ?? (staff.is_active === true ? "Active" : staff.is_active === false ? "Inactive" : null)],
        ["Branch", staff.branch?.name ?? staff.branch_name],
        ["Created", staff.created_at],
        ["Updated", staff.updated_at],
    ];

    return (
        <div className="mx-auto max-w-3xl rounded-xl border border-gray-200 bg-white">
            <div className="border-b border-gray-200 px-6 py-5">
                <h1 className="text-xl font-semibold text-gray-900">Staff Details</h1>
                <p className="mt-1 text-sm text-gray-500">
                    {getValue(staff.name ?? staff.full_name ?? staff.username)}
                </p>
            </div>
            <dl className="grid grid-cols-1 gap-px bg-gray-200 sm:grid-cols-2">
                {fields.map(([label, value]) => (
                    <div key={label} className="bg-white px-6 py-4">
                        <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">{label}</dt>
                        <dd className="mt-1 text-sm text-gray-900">{getValue(value)}</dd>
                    </div>
                ))}
            </dl>
        </div>
    );
};

export { ShowStaff };
export default ShowStaff;