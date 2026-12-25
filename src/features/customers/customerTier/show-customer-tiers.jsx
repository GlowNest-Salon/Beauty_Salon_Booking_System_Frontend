import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Pencil,
  RefreshCw,
  Star,
  Trash2,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import { customerTierService } from "../../../services/customerTierService";

const getTierData = (response) => response?.data?.data ?? response?.data ?? response;

const getTierName = (tier) =>
  tier?.name ?? tier?.tier_name ?? tier?.title ?? "Unnamed tier";

const getMinimumSpend = (tier) =>
  tier?.minimum_spend ??
  tier?.minimum_total_spent ??
  tier?.min_spend ??
  tier?.min_total_spent ??
  null;

const getDiscount = (tier) =>
  tier?.discount_percentage ??
  tier?.discount_percent ??
  tier?.discount ??
  tier?.benefit_percentage ??
  null;

const getStatus = (tier) =>
  tier?.status ??
  (tier?.is_active === true || tier?.is_active === 1
    ? "active"
    : tier?.is_active === false || tier?.is_active === 0
      ? "inactive"
      : null);

const formatCurrency = (value) => {
  if (value === null || value === undefined || value === "") {
    return "-";
  }

  const number = Number(value);

  return Number.isFinite(number)
    ? new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 2,
      }).format(number)
    : String(value);
};

const formatPercentage = (value) => {
  if (value === null || value === undefined || value === "") {
    return "-";
  }

  const number = Number(value);

  return Number.isFinite(number) ? `${number}%` : String(value);
};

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

export default function ShowCustomerTiers() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tier, setTier] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTier = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await customerTierService.getById(id);
      setTier(getTierData(response));
    } catch (requestError) {
      console.error("Load customer tier error:", requestError);
      setError(
        requestError.response?.data?.message ||
          "Failed to load customer tier.",
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchTier();
  }, [fetchTier]);

  const status = getStatus(tier);
  const isActive =
    status === null || String(status).toLowerCase() === "active";

  return (
    <div className="min-h-full">
      <button
        type="button"
        onClick={() => navigate("/branch/customer-tiers")}
        className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900"
      >
        <ArrowLeft size={17} />
        Back to customer tiers
      </button>

      <div className="mx-auto max-w-3xl rounded-xl border border-gray-200 bg-white shadow-sm">
        {error ? (
          <div className="flex flex-col items-center px-6 py-12 text-center">
            <AlertCircle size={32} className="text-red-500" />
            <h1 className="mt-3 font-semibold text-gray-900">
              Unable to load customer tier
            </h1>
            <p className="mt-1 text-sm text-gray-500">{error}</p>
            <button
              type="button"
              onClick={() =>
                navigate(`/branch/customer-tiers/${id}/edit`)
              }
              className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              <Pencil size={15} />
              Edit
            </button>
            <button
              type="button"
              onClick={fetchTier}
              className="mt-4 rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700"
            >
              Try again
            </button>
          </div>
        ) : loading ? (
          <div className="px-6 py-12 text-center text-sm text-gray-500">
            Loading customer tier...
          </div>
        ) : !tier ? (
          <div className="px-6 py-12 text-center text-sm text-gray-500">
            Customer tier not found.
          </div>
        ) : (
          <>
            <div className="flex flex-col gap-4 border-b border-gray-200 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-rose-100 text-rose-600">
                  <Star size={22} />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">
                    {getTierName(tier)}
                  </h1>
                  <p className="text-sm text-gray-500">
                    Customer tier details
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
                    navigate(`/branch/customer-tiers/${id}/delete`)
                  }
                  className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                >
                  <Trash2 size={15} />
                  Delete
                </button>
                <button
                  type="button"
                  onClick={fetchTier}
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
                  Minimum spend
                </dt>
                <dd className="mt-1 text-lg font-semibold text-gray-900">
                  {formatCurrency(getMinimumSpend(tier))}
                </dd>
              </div>

              <div>
                <dt className="text-xs font-medium uppercase text-gray-500">
                  Discount
                </dt>
                <dd className="mt-1 text-lg font-semibold text-gray-900">
                  {formatPercentage(getDiscount(tier))}
                </dd>
              </div>

              <div className="sm:col-span-2">
                <dt className="text-xs font-medium uppercase text-gray-500">
                  Description
                </dt>
                <dd className="mt-1 whitespace-pre-wrap text-sm text-gray-700">
                  {tier?.description || "-"}
                </dd>
              </div>

              <div>
                <dt className="text-xs font-medium uppercase text-gray-500">
                  Created
                </dt>
                <dd className="mt-1 text-sm text-gray-700">
                  {formatDate(tier?.created_at)}
                </dd>
              </div>

              <div>
                <dt className="text-xs font-medium uppercase text-gray-500">
                  Last updated
                </dt>
                <dd className="mt-1 text-sm text-gray-700">
                  {formatDate(tier?.updated_at)}
                </dd>
              </div>
            </dl>
          </>
        )}
      </div>
    </div>
  );
}