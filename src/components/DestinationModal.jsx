import React from 'react';
import {
  X,
  MapPin,
  Mountain,
  Calendar,
  Star,
  ArrowRight,
  Clock,
} from 'lucide-react';
import { PACKAGES, formatINR } from '../data/travelData';

export default function DestinationModal({
  destination,
  packages = PACKAGES,
  onClose,
  onBookDestination,
  onSelectPackage,
  onFilterToPackages,
}) {
  if (!destination) return null;

  const relatedPackages = packages.filter(
    (p) => p.destinationId === destination.id
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white rounded-[28px] w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl border border-neutral-200">
        {/* Top Hero Image */}
        <div className="relative h-56 sm:h-72 overflow-hidden">
          <img
            src={destination.image}
            alt={destination.fullName}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

          <button
            onClick={onClose}
            aria-label="Close modal"
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/50 hover:bg-black/75 text-white flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute bottom-5 left-5 right-5 text-white">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold">
                {destination.state}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-400 text-neutral-950 text-xs font-bold">
                <Star className="w-3 h-3 fill-neutral-950" />
                {destination.rating} ({destination.reviewsCount} trips)
              </span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-semibold tracking-tight">
              {destination.fullName}
            </h3>
          </div>
        </div>

        {/* Content */}
        <div className="p-5 sm:p-7 space-y-6">
          {/* Quick Specs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-neutral-50 rounded-2xl p-3.5 border border-neutral-200/70">
              <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
                <Mountain className="w-3.5 h-3.5" /> Altitude
              </p>
              <p className="mt-1 text-sm font-semibold text-neutral-900">
                {destination.altitude}
              </p>
            </div>
            <div className="bg-neutral-50 rounded-2xl p-3.5 border border-neutral-200/70">
              <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" /> Best Season
              </p>
              <p className="mt-1 text-sm font-semibold text-neutral-900">
                {destination.bestTime}
              </p>
            </div>
            <div className="bg-neutral-50 rounded-2xl p-3.5 border border-neutral-200/70">
              <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" /> Starting From
              </p>
              <p className="mt-1 text-sm font-bold text-emerald-700">
                {formatINR(destination.startingPrice)} / person
              </p>
            </div>
          </div>

          <div>
            <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
              {destination.description}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {destination.highlights.map((item) => (
                <span
                  key={item}
                  className="px-3 py-1.5 rounded-full bg-neutral-100 text-neutral-800 text-xs font-medium"
                >
                  • {item}
                </span>
              ))}
            </div>
          </div>

          {/* Matching Packages */}
          <div className="border-t border-neutral-100 pt-5">
            <h4 className="text-base font-semibold text-neutral-900 mb-3">
              {relatedPackages.length > 0
                ? `Available Packages for ${destination.name}`
                : `Reserve a Custom Trip to ${destination.name}`}
            </h4>

            {relatedPackages.length > 0 ? (
              <div className="space-y-3">
                {relatedPackages.map((pkg) => (
                  <div
                    key={pkg.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl border border-neutral-200 hover:border-neutral-400 transition-colors bg-neutral-50/50"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-xs text-neutral-500">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{pkg.duration}</span>
                        <span>•</span>
                        <span className="font-semibold text-emerald-700">
                          {pkg.category}
                        </span>
                      </div>
                      <p className="mt-1 font-semibold text-neutral-900">
                        {pkg.title}
                      </p>
                      <p className="text-xs text-neutral-500 mt-0.5">
                        {pkg.route.join(' → ')}
                      </p>
                    </div>
                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                      <span className="text-lg font-bold text-neutral-900">
                        {formatINR(pkg.pricePerPerson)}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            onClose();
                            onSelectPackage(pkg);
                          }}
                          className="px-3.5 py-2 rounded-full border border-neutral-300 text-xs font-semibold text-neutral-800 hover:bg-neutral-100 cursor-pointer"
                        >
                          Itinerary
                        </button>
                        <button
                          onClick={() => {
                            onClose();
                            onBookDestination(destination.id, pkg.id);
                          }}
                          className="px-4 py-2 rounded-full bg-neutral-950 text-white text-xs font-semibold hover:bg-neutral-800 cursor-pointer"
                        >
                          Reserve
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-sm text-neutral-600">
                  We run private cab, Volvo, and boutique hotel packages to{' '}
                  <strong>{destination.fullName}</strong> starting at{' '}
                  <strong>{formatINR(destination.startingPrice)}</strong>.
                </p>
                <button
                  onClick={() => {
                    onClose();
                    onBookDestination(destination.id, null);
                  }}
                  className="px-5 py-2.5 rounded-full bg-neutral-950 text-white text-xs font-semibold shrink-0 cursor-pointer"
                >
                  Reserve Custom Trip
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              onClick={() => {
                onClose();
                onFilterToPackages(destination);
              }}
              className="text-xs sm:text-sm font-semibold text-neutral-700 hover:text-neutral-900 underline underline-offset-4 cursor-pointer"
            >
              Filter main tour section to {destination.name}
            </button>
            <button
              onClick={() => {
                onClose();
                onBookDestination(
                  destination.id,
                  relatedPackages[0]?.id || null
                );
              }}
              className="px-6 py-3 rounded-full bg-neutral-950 hover:bg-neutral-800 text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <span>Book {destination.name} Now</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
