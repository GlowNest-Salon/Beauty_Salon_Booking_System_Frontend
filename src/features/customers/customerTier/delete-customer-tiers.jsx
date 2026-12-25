import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, ArrowLeft, Trash2 } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import { customerTierService } from "../../../services/customerTierService";

const getTierData = (response) =>
  response?.data?.data ?? response?.data ?? response;

const getTierName = (tier) =>
  tier?.name ?? tier?.tier_name ?? tier?.title ?? "this customer tier";

const getErrorMessage = (error) =>
  error.response?.data?.message ||
  error.message ||
  "Failed to delete customer tier.";

export default function DeleteCustomerTiers() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tier, setTier] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const fetchTier = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await customerTierService.getById(id);
      setTier(getTierData(response));
    } catch (requestError) {
      console.error("Load customer tier error:", requestError);
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchTier();
  }, [fetchTier]);

  const handleDelete = async () => {
    setDeleting(true);
    setError("");

    try {
      await customerTierService.delete(id);
      navigate("/branch/customer-tiers");
    } catch (requestError) {
      console.error("Delete customer tier error:", requestError);
      setError(getErrorMessage(requestError));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="min-h-full">
      <button
        type="button"
        onClick={() => navigate(`/branch/customer-tiers/${id}`)}
        className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900"
      >
        <ArrowLeft size={17} />
        Back to customer tier
      </button>

      <div className="mx-auto max-w-xl rounded-xl border border-gray-200 bg-white shadow-sm">
        {loading ? (
          <div className="px-6 py-12 text-center text-sm text-gray-500">
            Loading customer tier...
          </div>
        ) : error && !tier ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm text-red-600">{error}</p>
            <button
              type="button"
              onClick={fetchTier}
              className="mt-4 rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700"
            >
              Try again
            </button>
          </div>
        ) : (
          <div className="p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
              <AlertTriangle size={24} />
            </div>

            <h1 className="mt-4 text-xl font-bold text-gray-900">
              Delete customer tier?
            </h1>
            <p className="mt-2 text-sm text-gray-600">
              Are you sure you want to delete{" "}
              <span className="font-medium text-gray-900">
                {getTierName(tier)}
              </span>
              ? This action cannot be undone.
            </p>

            {error && (
              <div
                role="alert"
                className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => navigate(`/branch/customer-tiers/${id}`)}
                disabled={deleting}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Trash2 size={17} />
                {deleting ? "Deleting..." : "Delete tier"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}