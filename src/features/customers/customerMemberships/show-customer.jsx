import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Mail,
  Phone,
  RefreshCw,
  User,
} from "lucide-react";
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

  return name || "Unnamed customer";
};

const getEmail = (membership) =>
  getCustomer(membership)?.email ??
  getCustomer(membership)?.user?.email ??
  membership?.email ??
  membership?.customer_email ??
  "-";

const getPhone = (membership) =>
  getCustomer(membership)?.phone ??
  getCustomer(membership)?.phone_number ??
  getCustomer(membership)?.user?.phone ??
  getCustomer(membership)?.user?.phone_number ??
  membership?.phone ??
  membership?.phone_number ??
  "-";

const getTierName = (membership) =>
  membership?.tier?.name ??
  membership?.customer_tier?.name ??
  membership?.tier_name ??
  membership?.customer_tier_name ??
  "No tier";

const getStatus = (membership) =>
  membership?.status ??
  membership?.membership_status ??
  (membership?.is_active === true || membership?.is_active === 1
    ? "active"
    : membership?.is_active === false || membership?.is_active === 0
      ? "inactive"
      : "active");

const formatDate = (value) => {
  if (!value) {
    return "-";
  }

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? String(value)
    : new Intl.DateTimeFormat("en-US", {
        dateStyle: "long",
      }).format(date);
};

const DetailItem = ({ icon: Icon, label, value }) => (
  <div className="flex gap-3 rounded-lg border border-gray-200 p-4">
    <Icon size={20} className="mt-0.5 shrink-0 text-rose-600" />
    <div className="min-w-0">
      <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
        {label}
      </p>
      <p className="mt-1 break-words text-sm font-medium text-gray-900">
        {value}
      </p>
    </div>
  </div>
);

export default function ShowCustomerMemberships() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [membership, setMembership] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchMembership = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await customerMembershipService.getById(id);
      setMembership(getData(response));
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

  const status = membership ? getStatus(membership) : "";
  const isActive = String(status).toLowerCase() === "active";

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

      <div className="mx-auto max-w-4xl rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-gray-200 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Customer Membership
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Membership details and customer information.
            </p>
          </div>
          {!loading && membership && (
            <button
              type="button"
              onClick={fetchMembership}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          )}
        </div>

        {error ? (
          <div className="flex flex-col items-center px-6 py-12 text-center">
            <AlertCircle size={32} className="text-red-500" />
            <h2 className="mt-3 font-semibold text-gray-900">
              Unable to load membership
            </h2>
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
          <div className="space-y-6 p-6">
            <div className="flex flex-col gap-3 rounded-lg bg-gray-50 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                  Customer
                </p>
                <h2 className="mt-1 text-xl font-semibold text-gray-900">
                  {getCustomerName(membership)}
                </h2>
              </div>
              <span
                className={`inline-flex w-fit rounded-full px-3 py-1 text-xs font-medium ${
                  isActive
                    ? "bg-green-100 text-green-700"
                    : "bg-gray-100 text-gray-600"
                }`}
              >
                {status}
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <DetailItem
                icon={User}
                label="Customer"
                value={getCustomerName(membership)}
              />
              <DetailItem
                icon={User}
                label="Membership tier"
                value={getTierName(membership)}
              />
              <DetailItem
                icon={Mail}
                label="Email"
                value={getEmail(membership)}
              />
              <DetailItem
                icon={Phone}
                label="Phone"
                value={getPhone(membership)}
              />
              <DetailItem
                icon={Calendar}
                label="Joined"
                value={formatDate(
                  membership?.joined_at ??
                    membership?.start_date ??
                    membership?.created_at,
                )}
              />
              <DetailItem
                icon={Calendar}
                label="Last updated"
                value={formatDate(membership?.updated_at)}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}