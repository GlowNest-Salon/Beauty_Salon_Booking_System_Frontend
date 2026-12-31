import { useEffect, useState } from "react";
import { ArrowLeft, Save } from "lucide-react";
import { useNavigate } from "react-router-dom";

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

const getCustomerName = (customer) => {
  const fullName =
    customer?.full_name ??
    customer?.name ??
    customer?.customer_name ??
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

const getErrorMessage = (error) =>
  error.response?.data?.message ||
  error.message ||
  "Failed to create customer membership.";

export default function CreateCustomerMemberships() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [customers, setCustomers] = useState([]);
  const [tiers, setTiers] = useState([]);
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    let active = true;

    const loadOptions = async () => {
      try {
        const [customersResponse, tiersResponse] = await Promise.all([
          api.get("/customers"),
          api.get("/customer-tiers"),
        ]);

        if (active) {
          setCustomers(getCollection(customersResponse));
          setTiers(getCollection(tiersResponse));
        }
      } catch (requestError) {
        if (active) {
          console.error("Load customer membership options error:", requestError);
          setError(
            requestError.response?.data?.message ||
              "Failed to load customers and customer tiers.",
          );
        }
      } finally {
        if (active) {
          setLoadingOptions(false);
        }
      }
    };

    loadOptions();

    return () => {
      active = false;
    };
  }, []);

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
      await customerMembershipService.create({
        customer_id: Number(form.customer_id),
        customer_tier_id: Number(form.customer_tier_id),
        status: form.status,
        ...(form.joined_at ? { joined_at: form.joined_at } : {}),
      });

      navigate("/branch/customer-memberships");
    } catch (requestError) {
      console.error("Create customer membership error:", requestError);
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
        onClick={() => navigate("/branch/customer-memberships")}
        className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900"
      >
        <ArrowLeft size={17} />
        Back to customer memberships
      </button>

      <div className="mx-auto max-w-3xl rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-200 px-6 py-5">
          <h1 className="text-2xl font-bold text-gray-900">
            Create Customer Membership
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Assign a customer to a loyalty tier.
          </p>
        </div>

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
              disabled={saving || loadingOptions}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-200 disabled:bg-gray-100"
            >
              <option value="">
                {loadingOptions ? "Loading customers..." : "Select a customer"}
              </option>
              {customers.map((customer) => {
                const id = getCustomerId(customer);

                return id ? (
                  <option key={id} value={id}>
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
              disabled={saving || loadingOptions}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-200 disabled:bg-gray-100"
            >
              <option value="">
                {loadingOptions ? "Loading tiers..." : "Select a customer tier"}
              </option>
              {tiers.map((tier) => {
                const id = getTierId(tier);

                return id ? (
                  <option key={id} value={id}>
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
              onClick={() => navigate("/branch/customer-memberships")}
              disabled={saving}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || loadingOptions}
              className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save size={17} />
              {saving ? "Creating..." : "Create membership"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}