import { useState } from "react";
import { useParams } from "react-router-dom";
import api from "../../services/api";

const DeleteStaffBranches = ({
    assignmentId: assignmentIdProp,
    endpoint = "/staff-branches",
}) => {
    const params = useParams();
    const assignmentId = assignmentIdProp ?? params.assignmentId;
    const [confirming, setConfirming] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleDelete = async () => {
        setSubmitting(true);
        setError("");
        setSuccess("");

        if (!assignmentId) {
            setError("An assignment ID is required.");
            setSubmitting(false);
            return;
        }

        try {
            await api.delete(`${endpoint}/${assignmentId}`);
            setSuccess("Staff-to-branch assignment removed successfully.");
            setConfirming(false);
        } catch (requestError) {
            setError(
                requestError.response?.data?.message ??
                    requestError.message ??
                    "Failed to remove staff-to-branch assignment.",
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="mx-auto max-w-xl rounded-xl border border-gray-200 bg-white p-6">
            <h1 className="text-xl font-semibold text-gray-900">
                Remove Staff-to-Branch Assignment
            </h1>
            <p className="mt-2 text-sm text-gray-500">
                This permanently removes assignment{" "}
                <span className="font-medium text-gray-700">
                    {assignmentId || "—"}
                </span>{" "}
                from the system.
            </p>

            {error && (
                <div role="alert" className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                </div>
            )}
            {success && (
                <div role="status" className="mt-5 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                    {success}
                </div>
            )}

            {!confirming ? (
                <button
                    type="button"
                    onClick={() => {
                        setError("");
                        setSuccess("");
                        setConfirming(true);
                    }}
                    className="mt-5 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
                >
                    Remove Assignment
                </button>
            ) : (
                <div className="mt-5 rounded-lg border border-red-200 bg-red-50 p-4">
                    <p className="text-sm font-medium text-red-800">
                        Are you sure you want to remove this assignment?
                    </p>
                    <div className="mt-4 flex gap-3">
                        <button
                            type="button"
                            onClick={handleDelete}
                            disabled={submitting}
                            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {submitting ? "Removing..." : "Yes, Remove"}
                        </button>
                        <button
                            type="button"
                            onClick={() => setConfirming(false)}
                            disabled={submitting}
                            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export { DeleteStaffBranches };
export default DeleteStaffBranches;