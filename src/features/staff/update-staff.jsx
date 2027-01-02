import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../../services/api";

const getAssignment = (payload) => {
    if (payload?.data?.data && !Array.isArray(payload.data.data)) {
        return payload.data.data;
    }
    if (payload?.data && !Array.isArray(payload.data)) return payload.data;
    if (payload?.assignment && !Array.isArray(payload.assignment)) {
        return payload.assignment;
    }
    if (payload?.staff_branch && !Array.isArray(payload.staff_branch)) {
        return payload.staff_branch;
    }
    if (payload && typeof payload === "object" && !Array.isArray(payload)) {
        return payload;
    }
    return null;
};

const UpdateStaffBranches = ({
    assignmentId: assignmentIdProp,
    endpoint = "/staff-branches",
}) => {
    const params = useParams();
    const assignmentId = assignmentIdProp ?? params.assignmentId;
    const [form, setForm] = useState({
        staff_id: "",
        branch_id: "",
        role: "",
        status: "active",
    });
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        let active = true;

        const loadAssignment = async () => {
            setLoading(true);
            setError("");

            if (!assignmentId) {
                setError("An assignment ID is required.");
                setLoading(false);
                return;
            }

            try {
                const response = await api.get(`${endpoint}/${assignmentId}`);
                if (!active) return;
                const assignment = getAssignment(response.data);
                if (!assignment) {
                    setError("Staff-to-branch assignment not found.");
                    return;
                }

                setForm({
                    staff_id: String(
                        assignment.staff_id ??
                            assignment.staff?.id ??
                            assignment.user_id ??
                            "",
                    ),
                    branch_id: String(
                        assignment.branch_id ?? assignment.branch?.id ?? "",
                    ),
                    role:
                        assignment.role ??
                        assignment.position ??
                        assignment.staff_role ??
                        "",
                    status:
                        assignment.status ??
                        (assignment.is_active === true
                            ? "active"
                            : assignment.is_active === false
                              ? "inactive"
                              : "active"),
                });
            } catch (requestError) {
                if (!active) return;
                setError(
                    requestError.response?.data?.message ??
                        requestError.message ??
                        "Failed to load staff-to-branch assignment.",
                );
            } finally {
                if (active) setLoading(false);
            }
        };

        loadAssignment();
        return () => {
            active = false;
        };
    }, [assignmentId, endpoint]);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setForm((current) => ({ ...current, [name]: value }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setSubmitting(true);
        setError("");
        setSuccess("");

        const payload = {
            staff_id: form.staff_id.trim(),
            branch_id: form.branch_id.trim(),
            role: form.role.trim() || null,
            status: form.status,
        };

        try {
            await api.put(`${endpoint}/${assignmentId}`, payload);
            setSuccess("Staff-to-branch assignment updated successfully.");
        } catch (requestError) {
            setError(
                requestError.response?.data?.message ??
                    requestError.message ??
                    "Failed to update staff-to-branch assignment.",
            );
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="rounded-xl border border-gray-200 bg-white p-6 text-sm text-gray-500">
                Loading staff-to-branch assignment...
            </div>
        );
    }

    if (error && !form.staff_id && !form.branch_id) {
        return (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
                {error}
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-2xl rounded-xl border border-gray-200 bg-white p-6">
            <h1 className="text-xl font-semibold text-gray-900">
                Update Staff-to-Branch Assignment
            </h1>
            <p className="mt-1 text-sm text-gray-500">
                Update the staff, branch, role, or status for this assignment.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                <div>
                    <label htmlFor="staff_id" className="mb-1 block text-sm font-medium text-gray-700">
                        Staff ID
                    </label>
                    <input
                        id="staff_id"
                        name="staff_id"
                        value={form.staff_id}
                        onChange={handleChange}
                        required
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                    />
                </div>

                <div>
                    <label htmlFor="branch_id" className="mb-1 block text-sm font-medium text-gray-700">
                        Branch ID
                    </label>
                    <input
                        id="branch_id"
                        name="branch_id"
                        value={form.branch_id}
                        onChange={handleChange}
                        required
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                    />
                </div>

                <div>
                    <label htmlFor="role" className="mb-1 block text-sm font-medium text-gray-700">
                        Role
                    </label>
                    <input
                        id="role"
                        name="role"
                        value={form.role}
                        onChange={handleChange}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                    />
                </div>

                <div>
                    <label htmlFor="status" className="mb-1 block text-sm font-medium text-gray-700">
                        Status
                    </label>
                    <select
                        id="status"
                        name="status"
                        value={form.status}
                        onChange={handleChange}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                    >
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                    </select>
                </div>

                {error && (
                    <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        {error}
                    </div>
                )}
                {success && (
                    <div role="status" className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                        {success}
                    </div>
                )}

                <button
                    type="submit"
                    disabled={submitting}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {submitting ? "Updating..." : "Update Assignment"}
                </button>
            </form>
        </div>
    );
};

export { UpdateStaffBranches };
export default UpdateStaffBranches;