import React, { useState } from 'react';
import {
  MapPin,
  ArrowUpRight,
  Compass,
  Users,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { DESTINATIONS, formatINR } from '../data/travelData';

export default function DestinationBento({ onSelectDestination }) {
  const [stateFilter, setStateFilter] = useState('All');
  const [showAll, setShowAll] = useState(false);

  const filteredDestinations = DESTINATIONS.filter((dest) => {
    if (stateFilter !== 'All' && dest.state !== stateFilter) return false;
    if (!showAll && stateFilter === 'All') return dest.featured;
    return true;
  });

  // Bento grid column spans matching reference layout for the 5 featured cards
  const getBentoClass = (index, total) => {
    if (stateFilter !== 'All' || showAll) {
      return 'col-span-12 sm:col-span-6 lg:col-span-4 h-[260px] sm:h-[290px]';
    }
    if (total === 5) {
      if (index === 0) return 'col-span-12 md:col-span-5 h-[260px] sm:h-[300px]';
      if (index === 1) return 'col-span-12 md:col-span-7 h-[260px] sm:h-[300px]';
      if (index === 2) return 'col-span-12 h-[240px] sm:h-[300px]';
      if (index === 3) return 'col-span-12 md:col-span-5 h-[260px] sm:h-[300px]';
      if (index === 4) return 'col-span-12 md:col-span-7 h-[260px] sm:h-[300px]';
    }
    return 'col-span-12 md:col-span-6 h-[270px]';
  };

  const pillars = [
    {
      icon: Compass,
      title: 'Ease of travel',
      description:
        'Your mountain vacation is seamless with pre-arranged Delhi/Chandigarh Volvos, private cabs, and check-ins.',
    },
    {
      icon: Users,
      title: 'Local Staff Help',
      description:
        'Native Himachali and Uttarakhand guides ensure you never miss hidden valleys, snow windows, or local gems.',
    },
    {
      icon: ShieldCheck,
      title: 'Safe and reliable',
      description:
        'Verified hill-experienced drivers, 24/7 WhatsApp concierge, and transparent INR pricing with no hidden costs.',
    },
  ];

  return (
    <section
      id="destinations"
      className="bg-neutral-50/70 py-16 sm:py-24 px-4 sm:px-6 lg:px-8 border-t border-neutral-100"
    >
      <div className="max-w-6xl mx-auto">
        {/* Heading + Filter Controls */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <h2 className="text-3xl sm:text-4xl font-medium tracking-tight text-neutral-900">
            Experience Our Destinations
          </h2>
          <p className="mt-3 text-sm sm:text-base text-neutral-500">
            Click any destination across Himachal Pradesh & Uttarakhand to view
            curated itineraries, best seasons, and instant reservations.
          </p>

          <div className="mt-6 inline-flex flex-wrap items-center justify-center gap-2 bg-white p-1.5 rounded-full border border-neutral-200 shadow-xs">
            {['All', 'Himachal Pradesh', 'Uttarakhand'].map((tab) => (
              <button
                key={tab}
                onClick={() => setStateFilter(tab)}
                className={`px-4 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  stateFilter === tab
                    ? 'bg-neutral-900 text-white shadow-sm'
                    : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100'
                }`}
              >
                {tab === 'All' ? 'All Regions' : tab}
              </button>
            ))}
          </div>
        </div>

        {/* Reference Bento Grid */}
        <div className="grid grid-cols-12 gap-4 sm:gap-5">
          {filteredDestinations.map((dest, index) => (
            <button
              key={dest.id}
              onClick={() => onSelectDestination(dest)}
              className={`${getBentoClass(
                index,
                filteredDestinations.length
              )} relative rounded-[24px] overflow-hidden group text-left shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer focus:outline-none focus:ring-2 focus:ring-neutral-900`}
            >
              <img
                src={dest.image}
                alt={dest.fullName}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/10 transition-opacity group-hover:from-black/85" />

              {/* Top Badges */}
              <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                <span className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-[11px] font-medium text-white">
                  {dest.state}
                </span>
                <span className="px-3 py-1 rounded-full bg-white text-neutral-900 text-[11px] font-bold shadow-sm">
                  From {formatINR(dest.startingPrice)}
                </span>
              </div>

              {/* Bottom Info */}
              <div className="absolute bottom-4 left-4 right-4 sm:bottom-5 sm:left-5 sm:right-5 flex items-end justify-between gap-3">
                <div>
                  <h3 className="text-lg sm:text-xl font-semibold text-white tracking-tight">
                    {dest.name}
                  </h3>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs text-white/85">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {dest.region} • {dest.durationHint}
                    </span>
                  </p>
                </div>

                <span className="w-9 h-9 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white flex items-center justify-center shrink-0 transition-all group-hover:bg-white group-hover:text-neutral-900">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>
            </button>
          ))}
        </div>

        {/* Toggle to view all 9 destinations when in All tab */}
        {stateFilter === 'All' && (
          <div className="mt-8 text-center">
            <button
              onClick={() => setShowAll((prev) => !prev)}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-neutral-300 bg-white hover:bg-neutral-900 hover:text-white hover:border-neutral-900 text-sm font-semibold text-neutral-800 transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>
                {showAll
                  ? 'Show Featured Bento Layout'
                  : `Explore All ${DESTINATIONS.length} Himachal & Uttarakhand Spots`}
              </span>
            </button>
          </div>
        )}

        {/* Reference 3-Column Trust Strip */}
        <div className="mt-16 sm:mt-20 pt-12 border-t border-neutral-200 grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-10 text-center">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div key={pillar.title} className="flex flex-col items-center px-2">
                <div className="w-11 h-11 rounded-2xl bg-white border border-neutral-200 shadow-xs flex items-center justify-center text-neutral-800 mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h4 className="text-base font-semibold text-neutral-900">
                  {pillar.title}
                </h4>
                <p className="mt-1.5 text-xs sm:text-sm text-neutral-500 max-w-xs leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
