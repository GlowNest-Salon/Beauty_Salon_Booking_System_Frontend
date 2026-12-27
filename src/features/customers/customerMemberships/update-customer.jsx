import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Save } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import { customerMembershipService } from "../../../services/customerMembershipService";
import { customerTierService } from "../../../services/customerTierService";

const initialForm = {
  customer_id: "",
  customer_tier_id: "",
  start_date: "",
  expiry_date: "",
  status: "active",
};

const getMembershipData = (response) =>
  response?.data?.data ?? response?.data ?? response;

const getTierData = (response) => {
  let data = response?.data ?? response;

  if (!Array.isArray(data) && Array.isArray(data?.data)) {
    data = data.data;
  }

  return Array.isArray(data) ? data : [];
};

const getTierName = (tier) =>
  tier?.name ?? tier?.tier_name ?? tier?.title ?? "Unnamed tier";

const getDateValue = (value) => {
  if (!value) {
    return "";
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? String(value)
    : date.toISOString().slice(0, 10);
};

const getErrorMessage = (error) =>
  error.response?.data?.message ||
  error.message ||
  "Failed to update customer membership.";

export default function UpdateCustomerMemberships() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [tiers, setTiers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingTiers, setLoadingTiers] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setLoadingTiers(true);
      setError("");

      const [membershipResponse, tiersResponse] = await Promise.all([
        customerMembershipService.getById(id),
        customerTierService.getAll(),
      ]);
      const membership = getMembershipData(membershipResponse);

      if (!membership) {
        throw new Error("Customer membership not found.");
      }

      setTiers(getTierData(tiersResponse));
      setForm({
        customer_id:
          membership.customer_id ??
          membership.customer?.id ??
          "",
        customer_tier_id:
          membership.customer_tier_id ??
          membership.tier_id ??
          membership.tier?.id ??
          membership.customer_tier?.id ??
          "",
        start_date: getDateValue(
          membership.start_date ??
            membership.joined_at ??
            membership.created_at,
        ),
        expiry_date: getDateValue(
          membership.expiry_date ??
            membership.expires_at ??
            membership.end_date,
        ),
        status:
          membership.status ??
          (membership.is_active === true || membership.is_active === 1
            ? "active"
            : membership.is_active === false || membership.is_active === 0
              ? "inactive"
              : "active"),
      });
    } catch (requestError) {
      console.error("Load customer membership error:", requestError);
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
      setLoadingTiers(false);
    }
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => ({ ...current, [name]: undefined }));
  };

  const validate = () => {
    const errors = {};

    if (!form.customer_id) {
      errors.customer_id = "Customer ID is required.";
    }

    if (!form.customer_tier_id) {
      errors.customer_tier_id = "Customer tier is required.";
    }

    if (!form.start_date) {
      errors.start_date = "Start date is required.";
    }

    if (
      form.expiry_date &&
      form.start_date &&
      new Date(form.expiry_date) < new Date(form.start_date)
    ) {
      errors.expiry_date = "Expiry date cannot be before the start date.";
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
        start_date: form.start_date,
        expiry_date: form.expiry_date || null,
        status: form.status,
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
        Back to customer membership
      </button>

      <div className="mx-auto max-w-3xl rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-200 px-6 py-5">
          <h1 className="text-2xl font-bold text-gray-900">
            Update Customer Membership
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Change the assigned tier, dates, or status.
          </p>
        </div>

        {loading ? (
          <div className="px-6 py-12 text-center text-sm text-gray-500">
            Loading customer membership...
          </div>
        ) : error && !form.customer_id ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm text-red-600">{error}</p>
            <button
              type="button"
              onClick={fetchData}
              className="mt-4 rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700"
            >
              Try again
            </button>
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
                Customer ID *
              </label>
              <input
                id="customer_id"
                name="customer_id"
                type="number"
                value={form.customer_id}
                onChange={handleChange}
                min="1"
                required
                disabled={saving}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-200 disabled:bg-gray-100"
              />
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
                disabled={saving || loadingTiers}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-200 disabled:bg-gray-100"
              >
                <option value="">
                  {loadingTiers
                    ? "Loading tiers..."
                    : "Select a customer tier"}
                </option>
                {tiers.map((tier, index) => (
                  <option
                    key={tier?.id ?? `${getTierName(tier)}-${index}`}
                    value={tier?.id}
                    disabled={!tier?.id}
                  >
                    {getTierName(tier)}
                  </option>
                ))}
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
                  htmlFor="start_date"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Start date *
                </label>
                <input
                  id="start_date"
                  name="start_date"
                  type="date"
                  value={form.start_date}
                  onChange={handleChange}
                  required
                  disabled={saving}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-200 disabled:bg-gray-100"
                />
                {fieldErrors.start_date && (
                  <p className="mt-1 text-xs text-red-600">
                    {fieldErrors.start_date}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="expiry_date"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Expiry date
                </label>
                <input
                  id="expiry_date"
                  name="expiry_date"
                  type="date"
                  value={form.expiry_date}
                  onChange={handleChange}
                  min={form.start_date || undefined}
                  disabled={saving}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-200 disabled:bg-gray-100"
                />
                {fieldErrors.expiry_date && (
                  <p className="mt-1 text-xs text-red-600">
                    {fieldErrors.expiry_date}
                  </p>
                )}
              </div>
            </div>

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
                disabled={saving || loadingTiers}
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