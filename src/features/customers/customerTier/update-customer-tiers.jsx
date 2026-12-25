import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Save } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import { customerTierService } from "../../../services/customerTierService";

const initialForm = {
  name: "",
  minimum_spend: "",
  discount_percentage: "",
  description: "",
  is_active: true,
};

const getTierData = (response) =>
  response?.data?.data ?? response?.data ?? response;

const getMinimumSpend = (tier) =>
  tier?.minimum_spend ??
  tier?.minimum_total_spent ??
  tier?.min_spend ??
  tier?.min_total_spent ??
  "";

const getDiscount = (tier) =>
  tier?.discount_percentage ??
  tier?.discount_percent ??
  tier?.discount ??
  tier?.benefit_percentage ??
  "";

const getErrorMessage = (error) =>
  error.response?.data?.message ||
  error.message ||
  "Failed to update customer tier.";

export default function UpdateCustomerTiers() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const fetchTier = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await customerTierService.getById(id);
      const tier = getTierData(response);

      if (!tier) {
        throw new Error("Customer tier not found.");
      }

      setForm({
        name: tier.name ?? tier.tier_name ?? tier.title ?? "",
        minimum_spend: getMinimumSpend(tier),
        discount_percentage: getDiscount(tier),
        description: tier.description ?? "",
        is_active:
          tier.is_active === true ||
          tier.is_active === 1 ||
          tier.is_active === "1" ||
          String(tier.status).toLowerCase() === "active",
      });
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

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
    setFieldErrors((current) => ({ ...current, [name]: undefined }));
  };

  const validate = () => {
    const errors = {};
    const minimumSpend = Number(form.minimum_spend);
    const discount = Number(form.discount_percentage);

    if (!form.name.trim()) {
      errors.name = "Tier name is required.";
    }

    if (
      form.minimum_spend === "" ||
      !Number.isFinite(minimumSpend) ||
      minimumSpend < 0
    ) {
      errors.minimum_spend = "Minimum spend must be zero or greater.";
    }

    if (
      form.discount_percentage === "" ||
      !Number.isFinite(discount) ||
      discount < 0 ||
      discount > 100
    ) {
      errors.discount_percentage =
        "Discount must be between 0 and 100 percent.";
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
      await customerTierService.update(id, {
        name: form.name.trim(),
        minimum_spend: Number(form.minimum_spend),
        discount_percentage: Number(form.discount_percentage),
        description: form.description.trim(),
        is_active: form.is_active,
      });

      navigate(`/branch/customer-tiers/${id}`);
    } catch (requestError) {
      console.error("Update customer tier error:", requestError);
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
        onClick={() => navigate(`/branch/customer-tiers/${id}`)}
        className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900"
      >
        <ArrowLeft size={17} />
        Back to customer tier
      </button>

      <div className="mx-auto max-w-3xl rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-200 px-6 py-5">
          <h1 className="text-2xl font-bold text-gray-900">
            Update Customer Tier
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Change the tier requirements and benefits.
          </p>
        </div>

        {loading ? (
          <div className="px-6 py-12 text-center text-sm text-gray-500">
            Loading customer tier...
          </div>
        ) : error && !form.name ? (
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
                htmlFor="name"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Tier name *
              </label>
              <input
                id="name"
                name="name"
                type="text"
                value={form.name}
                onChange={handleChange}
                required
                disabled={saving}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-200 disabled:bg-gray-100"
              />
              {fieldErrors.name && (
                <p className="mt-1 text-xs text-red-600">
                  {fieldErrors.name}
                </p>
              )}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="minimum_spend"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Minimum spend *
                </label>
                <input
                  id="minimum_spend"
                  name="minimum_spend"
                  type="number"
                  value={form.minimum_spend}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  required
                  disabled={saving}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-200 disabled:bg-gray-100"
                />
                {fieldErrors.minimum_spend && (
                  <p className="mt-1 text-xs text-red-600">
                    {fieldErrors.minimum_spend}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="discount_percentage"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Discount percentage *
                </label>
                <input
                  id="discount_percentage"
                  name="discount_percentage"
                  type="number"
                  value={form.discount_percentage}
                  onChange={handleChange}
                  min="0"
                  max="100"
                  step="0.01"
                  required
                  disabled={saving}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-200 disabled:bg-gray-100"
                />
                {fieldErrors.discount_percentage && (
                  <p className="mt-1 text-xs text-red-600">
                    {fieldErrors.discount_percentage}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="description"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Description
              </label>
              <textarea
                id="description"
                name="description"
                value={form.description}
                onChange={handleChange}
                rows="4"
                disabled={saving}
                className="w-full resize-y rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-200 disabled:bg-gray-100"
              />
            </div>

            <label className="flex items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 p-4">
              <input
                name="is_active"
                type="checkbox"
                checked={form.is_active}
                onChange={handleChange}
                disabled={saving}
                className="h-4 w-4 rounded accent-rose-600"
              />
              <span>
                <span className="block text-sm font-medium text-gray-700">
                  Active tier
                </span>
                <span className="block text-xs text-gray-500">
                  Customers can receive this tier when eligible.
                </span>
              </span>
            </label>

            <div className="flex justify-end gap-3 border-t border-gray-200 pt-5">
              <button
                type="button"
                onClick={() => navigate(`/branch/customer-tiers/${id}`)}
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
                {saving ? "Updating..." : "Update tier"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}