import { useEffect, useState } from 'react';
import {
  getBranches,
  getPublicSalonPackageById,
  getPublicSalonPackages,
} from '../../../services/packageService.js';

export default function CustomerSalonPackages({ onProceedToBooking }) {
  const [branches, setBranches] = useState([]);
  const [selectedBranchId, setSelectedBranchId] = useState('all');
  const [search, setSearch] = useState('');

  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Customer Package Details state (FRD 5.2.7)
  const [detailPkg, setDetailPkg] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [bookingMessage, setBookingMessage] = useState('');

  useEffect(() => {
    let active = true;
    getBranches()
      .then((list) => {
        if (active) setBranches(list);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    getPublicSalonPackages({ branchId: selectedBranchId, search })
      .then((data) => {
        if (active) {
          setPackages(data);
          setError('');
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load salon packages.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedBranchId, search]);

  const handleOpenDetails = async (pkg) => {
    setLoadingDetail(true);
    setBookingMessage('');
    try {
      const fresh = await getPublicSalonPackageById(
        pkg.id,
        selectedBranchId !== 'all' ? selectedBranchId : undefined
      );
      setDetailPkg(fresh || pkg);
    } catch {
      setDetailPkg(pkg);
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleBook = (pkg) => {
    const branchToBook =
      selectedBranchId !== 'all' ? selectedBranchId : pkg.branch_id;

    if (!branchToBook) {
      setBookingMessage('Please select a branch before booking this package.');
      return;
    }

    if (onProceedToBooking) {
      onProceedToBooking({
        packageId: pkg.id,
        branchId: Number(branchToBook),
        packageType: 'salon_package',
      });
    } else {
      setBookingMessage(
        `Ready for Appointment Booking: "${pkg.name}" at Branch #${branchToBook}.`
      );
    }
  };

  // --- View 2: Customer Salon Package Details (FRD 5.2.7) ---
  if (detailPkg) {
    const services = detailPkg.services || [];
    const totalDuration =
      Number(detailPkg.total_duration) ||
      services.reduce((sum, s) => sum + Number(s.duration || 0), 0);
    const hasPrice =
      detailPkg.price !== null &&
      detailPkg.price !== undefined &&
      Number(detailPkg.price) > 0;
    const isAvailable =
      detailPkg.is_available !== false && selectedBranchId !== 'all' && hasPrice;

    return (
      <div className="min-h-screen bg-[#F8F4EF] text-[#1C1C1C] p-6">
        <div className="max-w-5xl mx-auto space-y-5">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                setDetailPkg(null);
                setBookingMessage('');
              }}
              className="px-4 py-2 rounded-xl bg-white border border-[#E8E5E1] text-sm font-medium hover:bg-[#F1E7DC] cursor-pointer"
            >
              &larr; Back to Available Packages
            </button>
          </div>

          {bookingMessage && (
            <div className="bg-emerald-50 border border-[#2E9D58] text-[#2E9D58] rounded-xl px-4 py-3 text-sm">
              {bookingMessage}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left: Package Overview & Included Services */}
            <div className="lg:col-span-8 space-y-5">
              <div className="bg-white border border-[#E8E5E1] rounded-2xl overflow-hidden">
                <div className="h-56 bg-[#F1E7DC] flex items-center justify-center text-sm text-[#666666] overflow-hidden">
                  {detailPkg.image ? (
                    <img
                      src={detailPkg.image}
                      alt={detailPkg.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    'Salon Package Image'
                  )}
                </div>
                <div className="p-5 space-y-2">
                  <span className="inline-block text-xs px-2.5 py-1 rounded-full bg-[#F1E7DC] font-semibold">
                    Salon Package
                  </span>
                  <h1 className="text-2xl font-bold text-[#1C1C1C]">
                    {detailPkg.name}
                  </h1>
                  <p className="text-sm text-[#666666]">
                    {detailPkg.description || 'Curated salon service package.'}
                  </p>
                </div>
              </div>

              <div className="bg-white border border-[#E8E5E1] rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold">
                    Included Services ({services.length})
                  </h2>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-[#F8F4EF] border border-[#E8E5E1] text-[#666666]">
                    Service Sequence: Fixed
                  </span>
                </div>

                {services.length === 0 ? (
                  <p className="text-sm text-[#666666]">
                    Included services will appear here.
                  </p>
                ) : (
                  <div className="divide-y divide-[#E8E5E1] border border-[#E8E5E1] rounded-xl overflow-hidden">
                    {services.map((svc, idx) => (
                      <div
                        key={svc.id || idx}
                        className="px-4 py-3 flex items-center justify-between text-sm bg-white"
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-6 h-6 rounded-full bg-[#F1E7DC] text-xs font-bold flex items-center justify-center">
                            {idx + 1}
                          </span>
                          <span className="font-semibold">{svc.name}</span>
                        </div>
                        <span className="text-xs text-[#666666]">
                          &approx; {svc.duration} min
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="pt-2 text-sm text-[#666666]">
                  Estimated Total Duration:{' '}
                  <strong className="text-[#1C1C1C]">
                    &approx; {totalDuration} minutes
                  </strong>
                </div>
              </div>
            </div>

            {/* Right: Book This Package Card */}
            <div className="lg:col-span-4">
              <div className="bg-white border border-[#E8E5E1] rounded-2xl p-5 space-y-4 sticky top-6">
                <h2 className="text-lg font-bold text-[#1C1C1C]">
                  Book This Package
                </h2>

                <div>
                  <label className="block text-xs font-semibold text-[#666666] mb-1">
                    Select Branch
                  </label>
                  <select
                    value={selectedBranchId}
                    onChange={(e) => setSelectedBranchId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E5E1] text-sm bg-white focus:outline-none focus:border-[#1C1C1C]"
                  >
                    <option value="all">Select a branch...</option>
                    {branches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center justify-between py-3 border-y border-[#E8E5E1]">
                  <span className="text-sm text-[#666666]">Package Price</span>
                  <span className="text-xl font-bold text-[#1C1C1C]">
                    {hasPrice ? `$${Number(detailPkg.price).toFixed(2)}` : 'Select branch'}
                  </span>
                </div>

                <div className="text-xs">
                  <span className="text-[#666666]">Availability: </span>
                  {selectedBranchId === 'all' ? (
                    <span className="font-semibold text-[#E99A32]">
                      Please select a branch
                    </span>
                  ) : isAvailable ? (
                    <span className="font-semibold text-[#2E9D58]">
                      Available at selected branch
                    </span>
                  ) : (
                    <span className="font-semibold text-[#DC4545]">
                      Unavailable at selected branch
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  disabled={!isAvailable}
                  onClick={() => handleBook(detailPkg)}
                  className="w-full py-3 rounded-xl bg-[#1C1C1C] text-white text-sm font-semibold hover:bg-[#D8BFA5] hover:text-[#1C1C1C] disabled:opacity-40 transition-colors cursor-pointer"
                >
                  {selectedBranchId === 'all'
                    ? 'Select Branch to Book'
                    : isAvailable
                      ? 'Proceed to Booking'
                      : 'Unavailable'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- View 1: Customer Available Salon Packages (FRD 5.2.6) ---
  return (
    <div className="min-h-screen bg-[#F8F4EF] text-[#1C1C1C] p-6">
      <div className="max-w-7xl mx-auto space-y-5">
        {/* Hero / Header */}
        <div className="bg-white border border-[#E8E5E1] rounded-2xl p-6 space-y-1">
          <p className="text-xs uppercase tracking-widest text-[#C5A68A] font-semibold">
            Beauty &bull; Relaxation &bull; Self-Care
          </p>
          <h1 className="text-2xl font-bold text-[#1C1C1C]">
            Available Salon Packages
          </h1>
          <p className="text-sm text-[#666666]">
            Discover our curated packages and book your preferred package at your selected branch.
          </p>
        </div>

        {/* Branch Selector & Search */}
        <div className="bg-white border border-[#E8E5E1] rounded-2xl p-4 grid grid-cols-1 md:grid-cols-3 gap-3">
          <select
            value={selectedBranchId}
            onChange={(e) => setSelectedBranchId(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-[#E8E5E1] text-sm bg-white focus:outline-none focus:border-[#1C1C1C]"
          >
            <option value="all">All Branches</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search package by name..."
            className="md:col-span-2 px-3.5 py-2.5 rounded-xl border border-[#E8E5E1] text-sm focus:outline-none focus:border-[#1C1C1C]"
          />
        </div>

        {bookingMessage && (
          <div className="bg-emerald-50 border border-[#2E9D58] text-[#2E9D58] rounded-xl px-4 py-3 text-sm">
            {bookingMessage}
          </div>
        )}

        {/* Package Cards Grid */}
        {loading ? (
          <div className="bg-white border border-[#E8E5E1] rounded-2xl p-12 text-center text-sm text-[#666666]">
            Loading available salon packages...
          </div>
        ) : error ? (
          <div className="bg-white border border-[#E8E5E1] rounded-2xl p-12 text-center text-sm text-[#DC4545]">
            {error}
          </div>
        ) : packages.length === 0 ? (
          <div className="bg-white border border-[#E8E5E1] rounded-2xl p-12 text-center space-y-1">
            <p className="text-base font-semibold text-[#1C1C1C]">
              No packages available
            </p>
            <p className="text-sm text-[#666666]">
              Try selecting a different branch or clearing your search.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {packages.map((pkg) => {
              const hasPrice =
                pkg.price !== null &&
                pkg.price !== undefined &&
                Number(pkg.price) > 0;
              const canBook =
                selectedBranchId !== 'all' &&
                pkg.is_available !== false &&
                hasPrice;

              return (
                <div
                  key={pkg.id}
                  className="bg-white border border-[#E8E5E1] rounded-2xl overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="h-44 bg-[#F1E7DC] flex items-center justify-center text-xs text-[#666666] overflow-hidden">
                      {pkg.image ? (
                        <img
                          src={pkg.image}
                          alt={pkg.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        'Package Image'
                      )}
                    </div>
                    <div className="p-4 space-y-2">
                      <span className="inline-block text-[11px] px-2.5 py-0.5 rounded-full bg-[#F1E7DC] font-medium">
                        Salon Package
                      </span>
                      <h2 className="text-lg font-bold text-[#1C1C1C]">
                        {pkg.name}
                      </h2>
                      <p className="text-xs text-[#666666] line-clamp-2">
                        {pkg.description || 'Curated salon package.'}
                      </p>
                      <div className="flex items-center gap-3 text-xs text-[#666666] pt-1">
                        <span>
                          {pkg.services_count || pkg.services?.length || 0} Services
                        </span>
                        <span>&bull;</span>
                        <span>&approx; {pkg.total_duration || 0} min</span>
                      </div>
                    </div>
                  </div>

                  <div className="px-4 py-3 border-t border-[#E8E5E1] flex items-center justify-between gap-2 bg-[#F8F4EF]/50">
                    <div>
                      <p className="text-[10px] uppercase text-[#666666]">
                        {selectedBranchId === 'all' ? 'Starting Price' : 'Branch Price'}
                      </p>
                      <p className="text-base font-bold text-[#1C1C1C]">
                        {hasPrice ? `$${Number(pkg.price).toFixed(2)}` : 'Select branch'}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={loadingDetail}
                        onClick={() => handleOpenDetails(pkg)}
                        className="px-3 py-1.5 rounded-lg border border-[#E8E5E1] bg-white text-xs font-medium hover:bg-[#F1E7DC] cursor-pointer"
                      >
                        View Details
                      </button>
                      <button
                        type="button"
                        disabled={!canBook}
                        onClick={() => handleBook(pkg)}
                        className="px-3 py-1.5 rounded-lg bg-[#1C1C1C] text-white text-xs font-semibold hover:bg-[#D8BFA5] hover:text-[#1C1C1C] disabled:opacity-40 cursor-pointer"
                      >
                        {selectedBranchId === 'all' ? 'Select Branch' : 'Book Now'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
