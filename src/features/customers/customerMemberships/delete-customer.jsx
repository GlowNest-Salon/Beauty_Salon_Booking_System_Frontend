import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, ArrowLeft, Trash2 } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import { customerMembershipService } from "../../../services/customerMembershipService";

const getData = (response) =>
  response?.data?.data ??
  response?.data ??
  response?.membership ??
  response;

const getCustomer = (membership) =>
  membership?.customer ??
  membership?.user ??
  membership?.customer_data ??
  membership;

const getCustomerName = (membership) => {
  const customer = getCustomer(membership);
  const fullName =
    customer?.full_name ??
    customer?.name ??
    customer?.customer_name ??
    customer?.user?.full_name ??
    customer?.user?.name ??
    membership?.customer_name ??
    membership?.name;

  if (fullName) {
    return fullName;
  }

  const name = [
    customer?.first_name ?? customer?.user?.first_name,
    customer?.last_name ?? customer?.user?.last_name,
  ]
    .filter(Boolean)
    .join(" ");

  return name || "this customer membership";
};

const getTierName = (membership) =>
  membership?.tier?.name ??
  membership?.customer_tier?.name ??
  membership?.tier_name ??
  membership?.customer_tier_name ??
  "";

const getErrorMessage = (error) =>
  error.response?.data?.message ||
  error.message ||
  "Failed to delete customer membership.";

export default function DeleteCustomerMemberships() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [membership, setMembership] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const fetchMembership = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await customerMembershipService.getById(id);
      setMembership(getData(response));
    } catch (requestError) {
      console.error("Load customer membership error:", requestError);
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchMembership();
  }, [fetchMembership]);

  const handleDelete = async () => {
    setDeleting(true);
    setError("");

    try {
      await customerMembershipService.delete(id);
      navigate("/branch/customer-memberships");
    } catch (requestError) {
      console.error("Delete customer membership error:", requestError);
      setError(getErrorMessage(requestError));
    } finally {
      setDeleting(false);
    }
  };

  const customerName = membership
    ? getCustomerName(membership)
    : "this customer membership";
  const tierName = membership ? getTierName(membership) : "";

  return (
    <div className="min-h-full">
      <button
        type="button"
        onClick={() => navigate(`/branch/customer-memberships/${id}`)}
        className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900"
      >
        <ArrowLeft size={17} />
        Back to membership
      </button>

      <div className="mx-auto max-w-xl rounded-xl border border-gray-200 bg-white shadow-sm">
        {loading ? (
          <div className="px-6 py-12 text-center text-sm text-gray-500">
            Loading customer membership...
          </div>
        ) : error && !membership ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm text-red-600">{error}</p>
            <button
              type="button"
              onClick={fetchMembership}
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
              Delete customer membership?
            </h1>
            <p className="mt-2 text-sm text-gray-600">
              Are you sure you want to delete the membership for{" "}
              <span className="font-medium text-gray-900">{customerName}</span>
              {tierName ? (
                <>
                  {" "}
                  with the{" "}
                  <span className="font-medium text-gray-900">
                    {tierName}
                  </span>{" "}
                  tier
                </>
              ) : null}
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
                onClick={() =>
                  navigate(`/branch/customer-memberships/${id}`)
                }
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
                {deleting ? "Deleting..." : "Delete membership"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}