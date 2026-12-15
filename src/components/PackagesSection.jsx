import React from 'react';
import {
  Star,
  Clock,
  MapPin,
  Search,
  ArrowRight,
  CheckCircle2,
  X,
} from 'lucide-react';
import {
  PACKAGES,
  PACKAGE_CATEGORIES,
  formatINR,
} from '../data/travelData';

export default function PackagesSection({
  packages = PACKAGES,
  packagesSource = 'fallback',
  selectedState,
  onChangeState,
  selectedCategory,
  onChangeCategory,
  searchQuery,
  onChangeSearch,
  activeDestinationFilter,
  onClearDestinationFilter,
  onViewItinerary,
  onBookPackage,
}) {
  const filteredPackages = packages.filter((pkg) => {
    if (selectedState !== 'All' && pkg.state !== selectedState) return false;
    if (
      selectedCategory !== 'All Types' &&
      pkg.category !== selectedCategory
    ) {
      return false;
    }
    if (
      activeDestinationFilter &&
      pkg.destinationId !== activeDestinationFilter.id
    ) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const hay = `${pkg.title} ${pkg.destinationLabel} ${pkg.state} ${pkg.category} ${pkg.route.join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return (
    <section
      id="packages"
      className="bg-white py-16 sm:py-24 px-4 sm:px-6 lg:px-8 border-t border-neutral-100"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section Header matching reference bottom section */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          {packagesSource === 'supabase' && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-semibold text-emerald-700 mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Live Packages Synced via Supabase
            </span>
          )}
          <h2 className="text-3xl sm:text-4xl font-medium tracking-tight text-neutral-900">
            Get a good travel experience
          </h2>
          <p className="mt-3 text-sm sm:text-base text-neutral-500">
            A great mountain trip isn’t just about the passes you cross—it’s the
            stays, local drives, and stories you bring back home. Pick a package
            and reserve in seconds.
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-neutral-50 rounded-3xl p-4 sm:p-5 border border-neutral-200/80 mb-8 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* State Tabs */}
            <div className="flex flex-wrap items-center gap-2">
              {['All', 'Himachal Pradesh', 'Uttarakhand'].map((st) => (
                <button
                  key={st}
                  onClick={() => {
                    onChangeState(st);
                    if (activeDestinationFilter) onClearDestinationFilter();
                  }}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    selectedState === st
                      ? 'bg-neutral-900 text-white shadow-xs'
                      : 'bg-white text-neutral-600 border border-neutral-200 hover:border-neutral-400'
                  }`}
                >
                  {st === 'All' ? 'All States' : st}
                </button>
              ))}
            </div>

            {/* Search Input */}
            <div className="relative w-full lg:w-80">
              <Search className="w-4 h-4 text-neutral-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onChangeSearch(e.target.value)}
                placeholder="Search Manali, Spiti, Kedarnath..."
                className="w-full pl-10 pr-9 py-2.5 rounded-full bg-white border border-neutral-200 text-sm text-neutral-800 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900"
              />
              {searchQuery && (
                <button
                  onClick={() => onChangeSearch('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-800 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Category Pills */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {PACKAGE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => onChangeCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-emerald-700 text-white'
                    : 'bg-white text-neutral-600 border border-neutral-200 hover:bg-neutral-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Active Destination Pill if filtered from Bento */}
          {activeDestinationFilter && (
            <div className="flex items-center justify-between bg-amber-50 border border-amber-200 rounded-2xl px-4 py-2.5 text-xs sm:text-sm text-amber-900">
              <span>
                Showing packages for{' '}
                <strong>{activeDestinationFilter.fullName}</strong>
              </span>
              <button
                onClick={onClearDestinationFilter}
                className="inline-flex items-center gap-1 font-semibold underline cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>
          )}
        </div>

        {/* Packages Grid */}
        {filteredPackages.length === 0 ? (
          <div className="text-center py-16 bg-neutral-50 rounded-3xl border border-dashed border-neutral-300">
            <p className="text-base font-semibold text-neutral-800">
              No exact packages matched that combination.
            </p>
            <p className="text-sm text-neutral-500 mt-1 mb-5">
              Reset filters or ask our Shimla desk to build a custom trip for
              you.
            </p>
            <button
              onClick={() => {
                onChangeState('All');
                onChangeCategory('All Types');
                onChangeSearch('');
                onClearDestinationFilter();
              }}
              className="px-5 py-2.5 rounded-full bg-neutral-900 text-white text-sm font-semibold cursor-pointer"
            >
              Show All Packages
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
            {filteredPackages.map((pkg) => {
              const savings = pkg.originalPrice - pkg.pricePerPerson;
              return (
                <article
                  key={pkg.id}
                  className="bg-white rounded-[26px] border border-neutral-200/90 overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col group"
                >
                  {/* Card Image */}
                  <div className="relative h-56 overflow-hidden">
                    <img
                      src={pkg.image}
                      alt={pkg.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/20" />

                    <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                      <span className="px-3 py-1 rounded-full bg-white/95 text-neutral-900 text-[11px] font-bold shadow-xs">
                        {pkg.state}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-[11px] font-semibold">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        {pkg.rating} ({pkg.reviews})
                      </span>
                    </div>

                    <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between text-white">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium bg-black/45 backdrop-blur-md px-3 py-1 rounded-full">
                        <Clock className="w-3.5 h-3.5" />
                        {pkg.duration}
                      </span>
                      <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-600/90">
                        {pkg.category}
                      </span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-medium text-neutral-500 mb-1.5">
                        <MapPin className="w-3.5 h-3.5 text-neutral-400" />
                        <span className="truncate">
                          {pkg.route.slice(0, 4).join(' → ')}
                          {pkg.route.length > 4 ? ' +' : ''}
                        </span>
                      </div>

                      <h3 className="text-lg font-semibold text-neutral-900 leading-snug">
                        {pkg.title}
                      </h3>

                      <ul className="mt-3 space-y-1.5">
                        {pkg.highlights.slice(0, 2).map((hl, i) => (
                          <li
                            key={i}
                            className="flex items-start gap-2 text-xs text-neutral-600 leading-relaxed"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                            <span>{hl}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Price + Actions */}
                    <div className="pt-4 border-t border-neutral-100 space-y-3">
                      <div className="flex items-end justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-neutral-400 line-through">
                              {formatINR(pkg.originalPrice)}
                            </span>
                            <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                              Save {formatINR(savings)}
                            </span>
                          </div>
                          <div className="mt-0.5 flex items-baseline gap-1">
                            <span className="text-2xl font-bold text-neutral-900">
                              {formatINR(pkg.pricePerPerson)}
                            </span>
                            <span className="text-xs text-neutral-500">
                              / person
                            </span>
                          </div>
                        </div>

                        <button
                          onClick={() => onViewItinerary(pkg)}
                          className="text-xs font-semibold text-neutral-700 hover:text-neutral-900 underline underline-offset-4 cursor-pointer"
                        >
                          View Itinerary
                        </button>
                      </div>

                      <button
                        onClick={() => onBookPackage(pkg)}
                        className="w-full py-3 rounded-full bg-neutral-950 hover:bg-neutral-800 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer"
                      >
                        <span>Book & Reserve</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
