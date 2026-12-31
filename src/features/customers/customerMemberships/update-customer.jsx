import { useEffect, useState } from "react";
import { ArrowLeft, Save } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import api from "../../../services/api";
import { customerMembershipService } from "../../../services/customerMembershipService";

const initialForm = {
  customer_id: "",
  customer_tier_id: "",
  status: "active",
  joined_at: "",
};

const getCollection = (response) => {
  let data = response?.data?.data ?? response?.data ?? response;

  if (!Array.isArray(data) && Array.isArray(data?.data)) {
    data = data.data;
  }

  return Array.isArray(data) ? data : [];
};

const getData = (response) =>
  response?.data?.data ??
  response?.data ??
  response?.membership ??
  response;

const getCustomerName = (customer) => {
  const fullName =
    customer?.full_name ??
    customer?.name ??
    customer?.customer_name ??
    customer?.user?.full_name ??
    customer?.user?.name;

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

const getCustomerId = (customer) =>
  customer?.id ?? customer?.customer_id ?? customer?.user_id;

const getTierId = (tier) =>
  tier?.id ?? tier?.customer_tier_id ?? tier?.tier_id;

const getTierName = (tier) => tier?.name ?? tier?.tier_name ?? "Unnamed tier";

const getMembershipCustomerId = (membership) =>
  membership?.customer_id ??
  membership?.customer?.id ??
  membership?.customer?.customer_id ??
  membership?.user_id ??
  membership?.user?.id;

const getMembershipTierId = (membership) =>
  membership?.customer_tier_id ??
  membership?.tier_id ??
  membership?.tier?.id ??
  membership?.customer_tier?.id;

const getStatus = (membership) =>
  membership?.status ??
  membership?.membership_status ??
  (membership?.is_active === true || membership?.is_active === 1
    ? "active"
    : membership?.is_active === false || membership?.is_active === 0
      ? "inactive"
      : "active");

const toDateInput = (value) => {
  if (!value) {
    return "";
  }

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? String(value).slice(0, 10)
    : date.toISOString().slice(0, 10);
};

const getErrorMessage = (error) =>
  error.response?.data?.message ||
  error.message ||
  "Failed to update customer membership.";

export default function UpdateCustomerMemberships() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [form, setForm] = useState(initialForm);
  const [customers, setCustomers] = useState([]);
  const [tiers, setTiers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    let active = true;

    const loadData = async () => {
      try {
        const [membershipResponse, customersResponse, tiersResponse] =
          await Promise.all([
            customerMembershipService.getById(id),
            api.get("/customers"),
            api.get("/customer-tiers"),
          ]);

        if (!active) {
          return;
        }

        const membership = getData(membershipResponse);
        setCustomers(getCollection(customersResponse));
        setTiers(getCollection(tiersResponse));
        setForm({
          customer_id: String(getMembershipCustomerId(membership) ?? ""),
          customer_tier_id: String(getMembershipTierId(membership) ?? ""),
          status: getStatus(membership),
          joined_at: toDateInput(
            membership?.joined_at ??
              membership?.start_date ??
              membership?.created_at,
          ),
        });
      } catch (requestError) {
        if (active) {
          console.error("Load customer membership update data error:", requestError);
          setError(
            requestError.response?.data?.message ||
              "Failed to load customer membership.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadData();

    return () => {
      active = false;
    };
  }, [id]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => ({ ...current, [name]: undefined }));
  };

  const validate = () => {
    const errors = {};

    if (!form.customer_id) {
      errors.customer_id = "Customer is required.";
    }

    if (!form.customer_tier_id) {
      errors.customer_tier_id = "Customer tier is required.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!validate()) {
      return;
    }

    setSaving(true);

    try {
      await customerMembershipService.update(id, {
        customer_id: Number(form.customer_id),
        customer_tier_id: Number(form.customer_tier_id),
        status: form.status,
        joined_at: form.joined_at || null,
      });

      navigate(`/branch/customer-memberships/${id}`);
    } catch (requestError) {
      console.error("Update customer membership error:", requestError);
      setError(getErrorMessage(requestError));

      const errors = requestError.response?.data?.errors;
      if (errors) {
        setFieldErrors(
          Object.fromEntries(
            Object.entries(errors).map(([field, messages]) => [
              field,
              Array.isArray(messages) ? messages[0] : messages,
            ]),
          ),
        );
      }
    } finally {
      setSaving(false);
    }
  };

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

      <div className="mx-auto max-w-3xl rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-200 px-6 py-5">
          <h1 className="text-2xl font-bold text-gray-900">
            Update Customer Membership
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Change the customer, loyalty tier, status, or joined date.
          </p>
        </div>

        {loading ? (
          <div className="px-6 py-12 text-center text-sm text-gray-500">
            Loading customer membership...
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5 p-6">
            {error && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            <div>
              <label
                htmlFor="customer_id"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Customer *
              </label>
              <select
                id="customer_id"
                name="customer_id"
                value={form.customer_id}
                onChange={handleChange}
                required
                disabled={saving}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-200 disabled:bg-gray-100"
              >
                <option value="">Select a customer</option>
                {customers.map((customer) => {
                  const customerId = getCustomerId(customer);

                  return customerId ? (
                    <option key={customerId} value={customerId}>
                      {getCustomerName(customer)}
                      {customer?.email ? ` — ${customer.email}` : ""}
                    </option>
                  ) : null;
                })}
              </select>
              {fieldErrors.customer_id && (
                <p className="mt-1 text-xs text-red-600">
                  {fieldErrors.customer_id}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="customer_tier_id"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Customer tier *
              </label>
              <select
                id="customer_tier_id"
                name="customer_tier_id"
                value={form.customer_tier_id}
                onChange={handleChange}
                required
                disabled={saving}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-200 disabled:bg-gray-100"
              >
                <option value="">Select a customer tier</option>
                {tiers.map((tier) => {
                  const tierId = getTierId(tier);

                  return tierId ? (
                    <option key={tierId} value={tierId}>
                      {getTierName(tier)}
                    </option>
                  ) : null;
                })}
              </select>
              {fieldErrors.customer_tier_id && (
                <p className="mt-1 text-xs text-red-600">
                  {fieldErrors.customer_tier_id}
                </p>
              )}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="status"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Status
                </label>
                <select
                  id="status"
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  disabled={saving}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-200 disabled:bg-gray-100"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="joined_at"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Joined date
                </label>
                <input
                  id="joined_at"
                  name="joined_at"
                  type="date"
                  value={form.joined_at}
                  onChange={handleChange}
                  disabled={saving}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-200 disabled:bg-gray-100"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-gray-200 pt-5">
              <button
                type="button"
                onClick={() =>
                  navigate(`/branch/customer-memberships/${id}`)
                }
                disabled={saving}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Save size={17} />
                {saving ? "Updating..." : "Update membership"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}