import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Plus,
  RefreshCw,
  Search,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";

import { customerMembershipService } from "../../../services/customerMembershipService";

const getMembershipData = (response) => {
  let data = response?.data?.data ?? response?.data ?? response;

  if (!Array.isArray(data) && Array.isArray(data?.data)) {
    data = data.data;
  }

  return Array.isArray(data) ? data : [];
};

const getCustomer = (membership) =>
  membership?.customer ?? membership?.user ?? membership;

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
      : null);

const formatDate = (value) => {
  if (!value) {
    return "-";
  }

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? String(value)
    : new Intl.DateTimeFormat("en-US", {
        dateStyle: "medium",
      }).format(date);
};

export default function ViewCustomerMemberships() {
  const [memberships, setMemberships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const fetchMemberships = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await customerMembershipService.getAll();
      setMemberships(getMembershipData(response));
    } catch (requestError) {
      console.error("Load customer memberships error:", requestError);
      setError(
        requestError.response?.data?.message ||
          "Failed to load customer memberships.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMemberships();
  }, [fetchMemberships]);

  const filteredMemberships = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) {
      return memberships;
    }

    return memberships.filter((membership) =>
      [
        getCustomerName(membership),
        getEmail(membership),
        getPhone(membership),
        getTierName(membership),
        getStatus(membership),
      ].some((value) =>
        String(value ?? "")
          .toLowerCase()
          .includes(keyword),
      ),
    );
  }, [memberships, search]);

  return (
    <div className="min-h-full">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Customer Memberships
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            View customers and their membership tiers.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchMemberships}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : undefined}
            />
            Refresh
          </button>
          <Link
            to="/branch/customer-memberships/create"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700"
          >
            <Plus size={16} />
            Create membership
          </Link>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-200 p-4">
          <div className="relative max-w-md">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search customer memberships..."
              className="w-full rounded-lg border border-gray-300 py-2 pl-10 pr-3 text-sm focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-200"
            />
          </div>
        </div>

        {error ? (
          <div className="flex flex-col items-center px-6 py-12 text-center">
            <AlertCircle size={32} className="text-red-500" />
            <h2 className="mt-3 font-semibold text-gray-900">
              Unable to load memberships
            </h2>
            <p className="mt-1 text-sm text-gray-500">{error}</p>
            <button
              type="button"
              onClick={fetchMemberships}
              className="mt-4 rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700"
            >
              Try again
            </button>
          </div>
        ) : loading ? (
          <div className="px-6 py-12 text-center text-sm text-gray-500">
            Loading customer memberships...
          </div>
        ) : filteredMemberships.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-12 text-center">
            <Users size={34} className="text-gray-400" />
            <h2 className="mt-3 font-semibold text-gray-900">
              No customer memberships found
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {search
                ? "Try a different search term."
                : "Customer memberships will appear here when available."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-6 py-3 font-medium">Customer</th>
                  <th className="px-6 py-3 font-medium">Email</th>
                  <th className="px-6 py-3 font-medium">Phone</th>
                  <th className="px-6 py-3 font-medium">Tier</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredMemberships.map((membership, index) => {
                  const id =
                    membership?.id ??
                    membership?.membership_id ??
                    membership?.customer_id;
                  const status = getStatus(membership);
                  const isActive =
                    status === null ||
                    String(status).toLowerCase() === "active";

                  return (
                    <tr
                      key={id ?? `${getCustomerName(membership)}-${index}`}
                      className="hover:bg-gray-50"
                    >
                      <td className="px-6 py-4 font-medium text-gray-900">
                        {id ? (
                          <Link
                            to={`/branch/customer-memberships/${id}`}
                            className="text-rose-600 hover:text-rose-700 hover:underline"
                          >
                            {getCustomerName(membership)}
                          </Link>
                        ) : (
                          getCustomerName(membership)
                        )}
                      </td>
                      <td className="px-6 py-4 text-gray-600">
                        {getEmail(membership)}
                      </td>
                      <td className="px-6 py-4 text-gray-600">
                        {getPhone(membership)}
                      </td>
                      <td className="px-6 py-4 text-gray-600">
                        {getTierName(membership)}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                            isActive
                              ? "bg-green-100 text-green-700"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {status ? String(status) : "Active"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-600">
                        {formatDate(
                          membership?.joined_at ??
                            membership?.start_date ??
                            membership?.created_at,
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
