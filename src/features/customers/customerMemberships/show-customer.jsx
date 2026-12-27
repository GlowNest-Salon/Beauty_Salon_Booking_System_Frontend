import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Pencil,
  RefreshCw,
  Trash2,
  Users,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import { customerMembershipService } from "../../../services/customerMembershipService";

const getMembershipData = (response) =>
  response?.data?.data ?? response?.data ?? response;

const getCustomerName = (membership) =>
  membership?.customer?.name ??
  membership?.customer?.full_name ??
  membership?.customer_name ??
  membership?.customer?.customer_name ??
  "Unnamed customer";

const getMembershipName = (membership) =>
  membership?.tier?.name ??
  membership?.customer_tier?.name ??
  membership?.tier_name ??
  membership?.membership_name ??
  membership?.name ??
  "Unnamed membership";

const getStatus = (membership) =>
  membership?.status ??
  (membership?.is_active === true || membership?.is_active === 1
    ? "active"
    : membership?.is_active === false || membership?.is_active === 0
      ? "inactive"
      : null);

const getStartDate = (membership) =>
  membership?.start_date ??
  membership?.joined_at ??
  membership?.created_at ??
  null;

const getExpiryDate = (membership) =>
  membership?.expiry_date ??
  membership?.expires_at ??
  membership?.end_date ??
  null;

const formatDate = (value) => {
  if (!value) {
    return "-";
  }

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? String(value)
    : new Intl.DateTimeFormat("en-US", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(date);
};

export default function ShowCustomerMemberships() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [membership, setMembership] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchMembership = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await customerMembershipService.getById(id);
      setMembership(getMembershipData(response));
    } catch (requestError) {
      console.error("Load customer membership error:", requestError);
      setError(
        requestError.response?.data?.message ||
          "Failed to load customer membership.",
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchMembership();
  }, [fetchMembership]);

  const status = getStatus(membership);
  const isActive =
    status === null || String(status).toLowerCase() === "active";

  return (
    <div className="min-h-full">
      <button
        type="button"
        onClick={() => navigate("/branch/customer-memberships")}
        className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900"
      >
        <ArrowLeft size={17} />
        Back to customer memberships
      </button>

      <div className="mx-auto max-w-3xl rounded-xl border border-gray-200 bg-white shadow-sm">
        {error ? (
          <div className="flex flex-col items-center px-6 py-12 text-center">
            <AlertCircle size={32} className="text-red-500" />
            <h1 className="mt-3 font-semibold text-gray-900">
              Unable to load customer membership
            </h1>
            <p className="mt-1 text-sm text-gray-500">{error}</p>
            <button
              type="button"
              onClick={fetchMembership}
              className="mt-4 rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700"
            >
              Try again
            </button>
          </div>
        ) : loading ? (
          <div className="px-6 py-12 text-center text-sm text-gray-500">
            Loading customer membership...
          </div>
        ) : !membership ? (
          <div className="px-6 py-12 text-center text-sm text-gray-500">
            Customer membership not found.
          </div>
        ) : (
          <>
            <div className="flex flex-col gap-4 border-b border-gray-200 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-rose-100 text-rose-600">
                  <Users size={22} />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">
                    {getCustomerName(membership)}
                  </h1>
                  <p className="text-sm text-gray-500">
                    Customer membership details
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                    isActive
                      ? "bg-green-100 text-green-700"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {status ? String(status) : "Active"}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    navigate(`/branch/customer-memberships/${id}/edit`)
                  }
                  className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  <Pencil size={15} />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() =>
                    navigate(`/branch/customer-memberships/${id}/delete`)
                  }
                  className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                >
                  <Trash2 size={15} />
                  Delete
                </button>
                <button
                  type="button"
                  onClick={fetchMembership}
                  className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  <RefreshCw size={15} />
                  Refresh
                </button>
              </div>
            </div>

            <dl className="grid gap-6 p-6 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-medium uppercase text-gray-500">
                  Customer
                </dt>
                <dd className="mt-1 text-sm font-medium text-gray-900">
                  {getCustomerName(membership)}
                </dd>
              </div>

              <div>
                <dt className="text-xs font-medium uppercase text-gray-500">
                  Customer ID
                </dt>
                <dd className="mt-1 text-sm text-gray-700">
                  {membership?.customer_id ??
                    membership?.customer?.id ??
                    "-"}
                </dd>
              </div>

              <div>
                <dt className="text-xs font-medium uppercase text-gray-500">
                  Membership tier
                </dt>
                <dd className="mt-1 text-sm font-medium text-gray-900">
                  {getMembershipName(membership)}
                </dd>
              </div>

              <div>
                <dt className="text-xs font-medium uppercase text-gray-500">
                  Tier ID
                </dt>
                <dd className="mt-1 text-sm text-gray-700">
                  {membership?.customer_tier_id ??
                    membership?.tier_id ??
                    membership?.tier?.id ??
                    "-"}
                </dd>
              </div>

              <div>
                <dt className="text-xs font-medium uppercase text-gray-500">
                  Start date
                </dt>
                <dd className="mt-1 text-sm text-gray-700">
                  {formatDate(getStartDate(membership))}
                </dd>
              </div>

              <div>
                <dt className="text-xs font-medium uppercase text-gray-500">
                  Expiry date
                </dt>
                <dd className="mt-1 text-sm text-gray-700">
                  {formatDate(getExpiryDate(membership))}
                </dd>
              </div>

              <div>
                <dt className="text-xs font-medium uppercase text-gray-500">
                  Created
                </dt>
                <dd className="mt-1 text-sm text-gray-700">
                  {formatDate(membership?.created_at)}
                </dd>
              </div>

              <div>
                <dt className="text-xs font-medium uppercase text-gray-500">
                  Last updated
                </dt>
                <dd className="mt-1 text-sm text-gray-700">
                  {formatDate(membership?.updated_at)}
                </dd>
              </div>
            </dl>
          </>
        )}
      </div>
    </div>
  );
}