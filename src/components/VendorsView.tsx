import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  MapPin,
  Phone,
  Search,
  Star,
  X,
} from 'lucide-react';
import { SAMPLE_VENDORS } from '../data/vendors';
import {
  LanguageCode,
  QuoteRequest,
  SolarRecommendation,
  SolarVendor,
  UserProfile,
} from '../types/solar';
import { formatInr } from '../utils/solarCalculator';
import { t } from '../utils/i18n';

interface VendorsViewProps {
  profile: UserProfile;
  language: LanguageCode;
  activeCalculation: SolarRecommendation;
  quoteRequests: QuoteRequest[];
  onSubmitQuote: (quote: QuoteRequest) => void;
}

export const VendorsView: React.FC<VendorsViewProps> = ({
  profile,
  language,
  activeCalculation,
  quoteRequests,
  onSubmitQuote,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [cityFilter, setCityFilter] = useState('All');
  const [budgetFilter, setBudgetFilter] = useState<'all' | 'under58' | 'under62'>('all');
  const [capacityFilter, setCapacityFilter] = useState<'all' | '1-3' | '3-5' | '5plus'>('all');
  const [ratingFilter, setRatingFilter] = useState<'all' | '4.5' | '4.0'>('all');

  const [selectedVendor, setSelectedVendor] = useState<SolarVendor | null>(null);
  const [quoteKw, setQuoteKw] = useState<string>(String(activeCalculation.recommendedKw));
  const [quotePhone, setQuotePhone] = useState<string>(profile.phone || '');
  const [quoteCity, setQuoteCity] = useState<string>(profile.city || '');
  const [quoteNotes, setQuoteNotes] = useState<string>('');
  const [quoteError, setQuoteError] = useState<string | null>(null);

  const cities = useMemo(
    () => ['All', ...Array.from(new Set(SAMPLE_VENDORS.map((v) => v.city)))],
    []
  );

  const filteredVendors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SAMPLE_VENDORS.filter((v) => {
      if (cityFilter !== 'All' && v.city !== cityFilter) return false;
      if (budgetFilter === 'under58' && v.startingCostPerKw > 58000) return false;
      if (budgetFilter === 'under62' && v.startingCostPerKw > 62000) return false;
      if (capacityFilter === '1-3' && !(v.minCapacityKw <= 3 && v.maxCapacityKw >= 1))
        return false;
      if (capacityFilter === '3-5' && !(v.minCapacityKw <= 5 && v.maxCapacityKw >= 3))
        return false;
      if (capacityFilter === '5plus' && v.maxCapacityKw < 5) return false;
      if (ratingFilter === '4.5' && v.rating < 4.5) return false;
      if (ratingFilter === '4.0' && v.rating < 4.0) return false;

      if (!q) return true;
      return (
        v.name.toLowerCase().includes(q) ||
        v.city.toLowerCase().includes(q) ||
        v.state.toLowerCase().includes(q) ||
        v.panelBrands.some((b) => b.toLowerCase().includes(q)) ||
        v.services.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [searchQuery, cityFilter, budgetFilter, capacityFilter, ratingFilter]);

  const openQuoteModal = (vendor: SolarVendor) => {
    setSelectedVendor(vendor);
    setQuoteKw(String(activeCalculation.recommendedKw));
    setQuotePhone(profile.phone || '');
    setQuoteCity(profile.city || vendor.city);
    setQuoteNotes('');
    setQuoteError(null);
  };

  const handleQuoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVendor) return;
    setQuoteError(null);

    const kw = Number(quoteKw);
    if (!Number.isFinite(kw) || kw < 1 || kw > 100) {
      setQuoteError('Enter a valid capacity between 1 kW and 100 kW.');
      return;
    }
    if (!quoteCity.trim()) {
      setQuoteError('Please enter your installation city.');
      return;
    }
    if (quotePhone.replace(/\D/g, '').length < 10) {
      setQuoteError('Please enter a valid 10-digit contact phone number.');
      return;
    }

    onSubmitQuote({
      id: `quote_${Date.now()}`,
      userId: profile.uid,
      vendorId: selectedVendor.id,
      vendorName: selectedVendor.name,
      recommendedKw: kw,
      city: quoteCity.trim(),
      phone: quotePhone.trim(),
      notes: quoteNotes.trim(),
      status: 'Submitted',
      createdAt: new Date().toISOString(),
    });
    setSelectedVendor(null);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          {language === 'hi' ? 'सोलर विक्रेता निर्देशिका' : 'Solar Vendors & Installers'}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          {t(language, 'sampleVendorNotice')}
        </p>
      </div>

      {/* Search & Filters */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search vendor name, city, panel brand (Waaree, Tata, Adani)..."
            aria-label="Search solar vendors"
            className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="space-y-1">
            <label htmlFor="filter-city" className="block text-xs font-medium text-slate-500">
              City
            </label>
            <select
              id="filter-city"
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
            >
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c === 'All' ? 'All Cities' : c}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label htmlFor="filter-budget" className="block text-xs font-medium text-slate-500">
              Budget / kW
            </label>
            <select
              id="filter-budget"
              value={budgetFilter}
              onChange={(e) =>
                setBudgetFilter(e.target.value as 'all' | 'under58' | 'under62')
              }
              className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
            >
              <option value="all">Any Budget</option>
              <option value="under58">Up to ₹58,000/kW</option>
              <option value="under62">Up to ₹62,000/kW</option>
            </select>
          </div>

          <div className="space-y-1">
            <label htmlFor="filter-capacity" className="block text-xs font-medium text-slate-500">
              Plant Capacity
            </label>
            <select
              id="filter-capacity"
              value={capacityFilter}
              onChange={(e) =>
                setCapacityFilter(e.target.value as 'all' | '1-3' | '3-5' | '5plus')
              }
              className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
            >
              <option value="all">All Sizes</option>
              <option value="1-3">1–3 kW</option>
              <option value="3-5">3–5 kW</option>
              <option value="5plus">5+ kW</option>
            </select>
          </div>

          <div className="space-y-1">
            <label htmlFor="filter-rating" className="block text-xs font-medium text-slate-500">
              Rating
            </label>
            <select
              id="filter-rating"
              value={ratingFilter}
              onChange={(e) => setRatingFilter(e.target.value as 'all' | '4.5' | '4.0')}
              className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
            >
              <option value="all">All Ratings</option>
              <option value="4.5">4.5 & above</option>
              <option value="4.0">4.0 & above</option>
            </select>
          </div>
        </div>
      </div>

      {/* Submitted Quote Requests Banner */}
      {quoteRequests.length > 0 && (
        <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-4 space-y-2">
          <div className="text-sm font-semibold text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            Your Submitted Quote Requests ({quoteRequests.length})
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-emerald-800 dark:text-emerald-300">
            {quoteRequests.map((q) => (
              <div key={q.id} className="flex items-center justify-between gap-2 py-1">
                <span>
                  {q.vendorName} · {q.recommendedKw} kW ({q.city})
                </span>
                <span className="font-semibold">{q.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Vendor Grid */}
      {filteredVendors.length === 0 ? (
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center space-y-3">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            No sample vendors match the selected filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setCityFilter('All');
              setBudgetFilter('all');
              setCapacityFilter('all');
              setRatingFilter('all');
            }}
            className="min-h-[44px] px-5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredVendors.map((vendor) => (
            <article
              key={vendor.id}
              className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Sample Listing · {vendor.mnreEmpaneled ? 'MNRE Empaneled' : 'Installer'}
                    </p>
                    <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                      {vendor.name}
                    </h2>
                  </div>
                  <div className="flex items-center gap-1 text-sm font-semibold font-mono-num text-amber-600 dark:text-amber-400 shrink-0">
                    <Star className="w-4 h-4 fill-current" />
                    <span>{vendor.rating.toFixed(1)}</span>
                    <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                      ({vendor.reviewCount})
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                    {vendor.city}, {vendor.state}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-num">
                    {vendor.minCapacityKw}–{vendor.maxCapacityKw} kW
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-num font-semibold text-slate-900 dark:text-white">
                    From {formatInr(vendor.startingCostPerKw)}/kW
                  </span>
                </div>

                <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1">
                  <div>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      Services:{' '}
                    </span>
                    {vendor.services.join(' · ')}
                  </div>
                  <div>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      Panel Brands:{' '}
                    </span>
                    {vendor.panelBrands.join(' · ')}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                <a
                  href={`tel:${vendor.phone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-1.5 min-h-[44px] text-xs font-semibold font-mono-num text-slate-700 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400"
                >
                  <Phone className="w-3.5 h-3.5" />
                  {vendor.phone}
                </a>

                <button
                  type="button"
                  onClick={() => openQuoteModal(vendor)}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  {t(language, 'requestQuote')}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Quote Request Modal */}
      {selectedVendor && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quote-modal-title"
        >
          <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                  Site Survey & Quote Request (Sample Demo)
                </p>
                <h2
                  id="quote-modal-title"
                  className="font-display text-lg font-bold text-slate-900 dark:text-white"
                >
                  {selectedVendor.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedVendor(null)}
                aria-label="Close quote modal"
                className="min-w-[44px] min-h-[44px] rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {quoteError && (
              <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-900 text-xs text-red-800 dark:text-red-200">
                {quoteError}
              </div>
            )}

            <form onSubmit={handleQuoteSubmit} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor="quote-kw" className="block text-xs font-medium">
                    System Size (kW)
                  </label>
                  <input
                    id="quote-kw"
                    type="number"
                    step="0.5"
                    min={1}
                    max={100}
                    value={quoteKw}
                    onChange={(e) => setQuoteKw(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-mono-num"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="quote-city" className="block text-xs font-medium">
                    City
                  </label>
                  <input
                    id="quote-city"
                    type="text"
                    value={quoteCity}
                    onChange={(e) => setQuoteCity(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="quote-phone" className="block text-xs font-medium">
                  Contact Phone *
                </label>
                <input
                  id="quote-phone"
                  type="tel"
                  value={quotePhone}
                  onChange={(e) => setQuotePhone(e.target.value)}
                  placeholder="+91 98XXXXXXXX"
                  className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="quote-notes" className="block text-xs font-medium">
                  Roof Details / Notes
                </label>
                <textarea
                  id="quote-notes"
                  rows={2}
                  value={quoteNotes}
                  onChange={(e) => setQuoteNotes(e.target.value)}
                  placeholder="e.g., 3rd floor RCC roof, interested in DCR Mono PERC panels"
                  className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedVendor(null)}
                  className="min-h-[44px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 min-h-[44px] rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold"
                >
                  Submit Quote Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
