import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertCircle, RefreshCw, Search, Users } from "lucide-react";
import { Link } from "react-router-dom";

import { customerTierService } from "../../../services/customerTierService";

const getTierData = (response) => {
  let data = response?.data ?? response;

  if (!Array.isArray(data) && Array.isArray(data?.data)) {
    data = data.data;
  }

  return Array.isArray(data) ? data : [];
};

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

  if (!Number.isFinite(number)) {
    return String(value);
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(number);
};

const formatPercentage = (value) => {
  if (value === null || value === undefined || value === "") {
    return "-";
  }

  const number = Number(value);

  return Number.isFinite(number) ? `${number}%` : String(value);
};

export default function ViewCustomerTiers() {
  const [tiers, setTiers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const fetchTiers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await customerTierService.getAll();
      setTiers(getTierData(response));
    } catch (requestError) {
      console.error("Load customer tiers error:", requestError);
      setError(
        requestError.response?.data?.message ||
          "Failed to load customer tiers.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTiers();
  }, [fetchTiers]);

  const filteredTiers = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) {
      return tiers;
    }

    return tiers.filter((tier) =>
      [
        getTierName(tier),
        tier?.description,
        getStatus(tier),
      ].some((value) =>
        String(value ?? "")
          .toLowerCase()
          .includes(keyword),
      ),
    );
  }, [search, tiers]);

  return (
    <div className="min-h-full">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Customer Tiers</h1>
          <p className="mt-1 text-sm text-gray-500">
            View customer loyalty tiers and their benefits.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchTiers}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : undefined}
          />
          Refresh
        </button>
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
              placeholder="Search customer tiers..."
              className="w-full rounded-lg border border-gray-300 py-2 pl-10 pr-3 text-sm focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-200"
            />
          </div>
        </div>

        {error ? (
          <div className="flex flex-col items-center px-6 py-12 text-center">
            <AlertCircle size={32} className="text-red-500" />
            <h2 className="mt-3 font-semibold text-gray-900">
              Unable to load tiers
            </h2>
            <p className="mt-1 text-sm text-gray-500">{error}</p>
            <button
              type="button"
              onClick={fetchTiers}
              className="mt-4 rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700"
            >
              Try again
            </button>
          </div>
        ) : loading ? (
          <div className="px-6 py-12 text-center text-sm text-gray-500">
            Loading customer tiers...
          </div>
        ) : filteredTiers.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-12 text-center">
            <Users size={34} className="text-gray-400" />
            <h2 className="mt-3 font-semibold text-gray-900">
              No customer tiers found
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {search
                ? "Try a different search term."
                : "Customer tiers will appear here when they are available."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-6 py-3 font-medium">Tier</th>
                  <th className="px-6 py-3 font-medium">Minimum spend</th>
                  <th className="px-6 py-3 font-medium">Discount</th>
                  <th className="px-6 py-3 font-medium">Description</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredTiers.map((tier, index) => {
                  const status = getStatus(tier);
                  const isActive =
                    status === null ||
                    String(status).toLowerCase() === "active";

                  return (
                    <tr
                      key={tier?.id ?? `${getTierName(tier)}-${index}`}
                      className="hover:bg-gray-50"
                    >
                      <td className="px-6 py-4 font-medium text-gray-900">
                        {tier?.id ? (
                          <Link
                            to={`/branch/customer-tiers/${tier.id}`}
                            className="text-rose-600 hover:text-rose-700 hover:underline"
                          >
                            {getTierName(tier)}
                          </Link>
                        ) : (
                          getTierName(tier)
                        )}
                      </td>
                      <td className="px-6 py-4 text-gray-600">
                        {formatCurrency(getMinimumSpend(tier))}
                      </td>
                      <td className="px-6 py-4 text-gray-600">
                        {formatPercentage(getDiscount(tier))}
                      </td>
                      <td className="max-w-sm px-6 py-4 text-gray-600">
                        {tier?.description || "-"}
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