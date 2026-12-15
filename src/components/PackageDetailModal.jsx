import React, { useState } from 'react';
import {
  X,
  Clock,
  MapPin,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Star,
} from 'lucide-react';
import { formatINR } from '../data/travelData';

export default function PackageDetailModal({ pkg, onClose, onBook }) {
  const [activeTab, setActiveTab] = useState('itinerary');

  if (!pkg) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white rounded-[28px] w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl border border-neutral-200">
        {/* Header Image */}
        <div className="relative h-48 sm:h-60 shrink-0">
          <img
            src={pkg.image}
            alt={pkg.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
          <button
            onClick={onClose}
            aria-label="Close itinerary"
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/50 hover:bg-black/75 text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute bottom-4 left-5 right-5 text-white">
            <div className="flex flex-wrap items-center gap-2 text-xs mb-1.5">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-600 font-semibold">
                {pkg.state}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-md">
                {pkg.category}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-black/45">
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                {pkg.rating} ({pkg.reviews})
              </span>
            </div>
            <h3 className="text-xl sm:text-2xl font-semibold leading-snug">
              {pkg.title}
            </h3>
            <p className="mt-1 text-xs text-white/85 flex items-center gap-2">
              <Clock className="w-3.5 h-3.5" />
              <span>{pkg.duration}</span>
              <span>•</span>
              <span>Best for: {pkg.bestFor}</span>
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="px-5 sm:px-7 pt-4 border-b border-neutral-200 flex items-center gap-6 shrink-0 bg-neutral-50/70">
          {[
            { id: 'itinerary', label: 'Day-by-Day Itinerary' },
            { id: 'inclusions', label: 'Inclusions & Exclusions' },
            { id: 'pickups', label: 'Pickups & Route' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-3 text-xs sm:text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'border-neutral-900 text-neutral-900'
                  : 'border-transparent text-neutral-500 hover:text-neutral-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Scrollable Body */}
        <div className="p-5 sm:p-7 overflow-y-auto space-y-5 flex-1">
          {activeTab === 'itinerary' && (
            <div className="space-y-4">
              {pkg.itinerary.map((step, idx) => (
                <div
                  key={step.day}
                  className="flex gap-4 p-4 rounded-2xl bg-neutral-50 border border-neutral-200/70"
                >
                  <div className="w-14 shrink-0">
                    <span className="inline-block px-2.5 py-1 rounded-full bg-neutral-900 text-white text-[11px] font-bold">
                      {step.day}
                    </span>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-neutral-900">
                      {step.title}
                    </h4>
                    <p className="mt-1 text-xs sm:text-sm text-neutral-600 leading-relaxed">
                      {step.details}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'inclusions' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="bg-emerald-50/60 border border-emerald-200/70 rounded-2xl p-4 sm:p-5">
                <h4 className="text-sm font-bold text-emerald-900 mb-3">
                  What’s Included
                </h4>
                <ul className="space-y-2.5">
                  {pkg.inclusions.map((inc, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-xs sm:text-sm text-emerald-950"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-neutral-50 border border-neutral-200 rounded-2xl p-4 sm:p-5">
                <h4 className="text-sm font-bold text-neutral-900 mb-3">
                  What’s Excluded
                </h4>
                <ul className="space-y-2.5">
                  {pkg.exclusions.map((exc, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-xs sm:text-sm text-neutral-600"
                    >
                      <XCircle className="w-4 h-4 text-neutral-400 shrink-0 mt-0.5" />
                      <span>{exc}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'pickups' && (
            <div className="space-y-5">
              <div>
                <h4 className="text-sm font-semibold text-neutral-900 mb-2.5">
                  Scenic Route Covered
                </h4>
                <div className="flex flex-wrap items-center gap-2">
                  {pkg.route.map((stop, i) => (
                    <React.Fragment key={stop}>
                      <span className="px-3 py-1.5 rounded-full bg-neutral-100 text-neutral-800 text-xs font-semibold">
                        {stop}
                      </span>
                      {i < pkg.route.length - 1 && (
                        <span className="text-neutral-400 text-xs">→</span>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-neutral-900 mb-2.5">
                  Available Pickup Hubs
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {pkg.pickupHubs.map((hub) => (
                    <div
                      key={hub}
                      className="flex items-center gap-2 px-4 py-3 rounded-xl border border-neutral-200 bg-neutral-50 text-xs sm:text-sm font-medium text-neutral-800"
                    >
                      <MapPin className="w-4 h-4 text-emerald-700 shrink-0" />
                      <span>{hub}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Footer CTA */}
        <div className="px-5 sm:px-7 py-4 border-t border-neutral-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          <div>
            <p className="text-xs text-neutral-500">Package Price</p>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-neutral-900">
                {formatINR(pkg.pricePerPerson)}
              </span>
              <span className="text-xs text-neutral-500">/ person</span>
              <span className="text-xs text-neutral-400 line-through">
                {formatINR(pkg.originalPrice)}
              </span>
            </div>
          </div>

          <button
            onClick={() => {
              onClose();
              onBook(pkg);
            }}
            className="px-7 py-3.5 rounded-full bg-neutral-950 hover:bg-neutral-800 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <span>Reserve This Package</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
