import { useState } from "react";
import api from "../../services/api";

const CreateStaffBranches = ({ endpoint = "/staff-branches" }) => {
    const [form, setForm] = useState({
        staff_id: "",
        branch_id: "",
        role: "",
        status: "active",
    });
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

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
            await api.post(endpoint, payload);
            setSuccess("Staff-to-branch assignment created successfully.");
            setForm({
                staff_id: "",
                branch_id: "",
                role: "",
                status: "active",
            });
        } catch (requestError) {
            setError(
                requestError.response?.data?.message ??
                    requestError.message ??
                    "Failed to create staff-to-branch assignment.",
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="mx-auto max-w-2xl rounded-xl border border-gray-200 bg-white p-6">
            <h1 className="text-xl font-semibold text-gray-900">
                Create Staff-to-Branch Assignment
            </h1>
            <p className="mt-1 text-sm text-gray-500">
                Assign a staff member to a branch.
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
                        placeholder="Enter staff ID"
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
                        placeholder="Enter branch ID"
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
                        placeholder="Optional role or position"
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
                    {submitting ? "Creating..." : "Create Assignment"}
                </button>
            </form>
        </div>
    );
};

export { CreateStaffBranches };
export default CreateStaffBranches;