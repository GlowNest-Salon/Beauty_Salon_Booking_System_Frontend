import { useEffect, useMemo, useState } from "react";
import api from "../../services/api";

const getResponseItems = (payload) => {
    if (Array.isArray(payload)) return payload;
    if (Array.isArray(payload?.data)) return payload.data;
    if (Array.isArray(payload?.data?.data)) return payload.data.data;
    if (Array.isArray(payload?.assignments)) return payload.assignments;
    if (Array.isArray(payload?.staff_branches)) return payload.staff_branches;
    return [];
};

const getName = (value, fallback = "—") => {
    if (typeof value === "string") return value;
    if (!value || typeof value !== "object") return fallback;
    return value.name ?? value.full_name ?? value.username ?? value.email ?? fallback;
};

const normalizeAssignment = (assignment, index) => {
    const staff = assignment.staff ?? assignment.user ?? assignment.employee;
    const branch = assignment.branch;

    return {
        id:
            assignment.id ??
            assignment.staff_branch_id ??
            `${assignment.staff_id ?? staff?.id ?? "staff"}-${assignment.branch_id ?? branch?.id ?? "branch"}-${index}`,
        staffName: getName(staff ?? assignment.staff_name),
        staffId: assignment.staff_id ?? staff?.id ?? assignment.user_id ?? "—",
        branchName: getName(branch ?? assignment.branch_name),
        branchId: assignment.branch_id ?? branch?.id ?? "—",
        role: assignment.role ?? assignment.position ?? assignment.staff_role ?? "—",
        status:
            assignment.status ??
            (assignment.is_active === true
                ? "Active"
                : assignment.is_active === false
                  ? "Inactive"
                  : "—"),
    };
};

const ViewStaffBranches = ({ endpoint = "/staff-branches" }) => {
    const [assignments, setAssignments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        const loadAssignments = async () => {
            setLoading(true);
            setError("");

            try {
                const response = await api.get(endpoint);
                if (!active) return;
                setAssignments(getResponseItems(response.data));
            } catch (requestError) {
                if (!active) return;
                setError(
                    requestError.response?.data?.message ??
                        requestError.message ??
                        "Failed to load staff-to-branch assignments.",
                );
            } finally {
                if (active) setLoading(false);
            }
        };

        loadAssignments();
        return () => {
            active = false;
        };
    }, [endpoint]);

    const rows = useMemo(
        () => assignments.map(normalizeAssignment),
        [assignments],
    );

    if (loading) {
        return (
            <div className="rounded-xl border border-gray-200 bg-white p-6 text-sm text-gray-500">
                Loading staff-to-branch assignments...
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

    if (rows.length === 0) {
        return (
            <div className="rounded-xl border border-gray-200 bg-white p-6 text-sm text-gray-500">
                No staff-to-branch assignments found.
            </div>
        );
    }

    return (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-4 py-3 font-medium text-gray-700">Staff</th>
                            <th className="px-4 py-3 font-medium text-gray-700">Staff ID</th>
                            <th className="px-4 py-3 font-medium text-gray-700">Branch</th>
                            <th className="px-4 py-3 font-medium text-gray-700">Branch ID</th>
                            <th className="px-4 py-3 font-medium text-gray-700">Role</th>
                            <th className="px-4 py-3 font-medium text-gray-700">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {rows.map((row) => (
                            <tr key={row.id} className="hover:bg-gray-50">
                                <td className="px-4 py-3 text-gray-900">{row.staffName}</td>
                                <td className="px-4 py-3 text-gray-600">{row.staffId}</td>
                                <td className="px-4 py-3 text-gray-900">{row.branchName}</td>
                                <td className="px-4 py-3 text-gray-600">{row.branchId}</td>
                                <td className="px-4 py-3 text-gray-600">{row.role}</td>
                                <td className="px-4 py-3 text-gray-600">{row.status}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export { ViewStaffBranches };
export default ViewStaffBranches;