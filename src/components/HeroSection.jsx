import React, { useState, useRef, useEffect } from 'react';
import {
  MapPin,
  Calendar,
  Users,
  Send,
  Bus,
  BedDouble,
  ArrowUpRight,
  ChevronDown,
  Minus,
  Plus,
} from 'lucide-react';
import { DESTINATIONS, HERO_SLIDES, formatINR } from '../data/travelData';

function formatReadableDate(dateStr) {
  if (!dateStr) return 'Select date';
  const date = new Date(dateStr + 'T00:00:00');
  if (Number.isNaN(date.getTime())) return 'Select date';
  return date.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function getTodayLocalISO() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function addDaysLocalISO(dateStr, days) {
  const date = new Date(dateStr + 'T00:00:00');
  date.setDate(date.getDate() + days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function openNativeDatePicker(inputEl) {
  if (!inputEl) return;
  try {
    if (typeof inputEl.showPicker === 'function') {
      inputEl.showPicker();
    }
  } catch {
    // Fallback: browser default click/focus opens or focuses the input
  }
}

export default function HeroSection({ onReserve, onTakeTour }) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [bookingMode, setBookingMode] = useState('tour'); // 'tour' | 'transport' | 'stays'
  const [selectedDestId, setSelectedDestId] = useState(DESTINATIONS[0].id);
  const [checkIn, setCheckIn] = useState('2026-12-18');
  const [checkOut, setCheckOut] = useState('2026-12-22');
  const [guests, setGuests] = useState(4);
  const [destDropdownOpen, setDestDropdownOpen] = useState(false);
  const [guestDropdownOpen, setGuestDropdownOpen] = useState(false);

  const destRef = useRef(null);
  const guestRef = useRef(null);
  const checkInRef = useRef(null);
  const checkOutRef = useRef(null);
  const todayISO = getTodayLocalISO();

  const handleCheckInChange = (nextCheckIn) => {
    if (!nextCheckIn) return;
    const clampedCheckIn = nextCheckIn < todayISO ? todayISO : nextCheckIn;
    setCheckIn(clampedCheckIn);
    if (clampedCheckIn > checkOut) {
      setCheckOut(addDaysLocalISO(clampedCheckIn, 4));
    }
  };

  const handleCheckOutChange = (nextCheckOut) => {
    if (!nextCheckOut) return;
    setCheckOut(nextCheckOut < checkIn ? checkIn : nextCheckOut);
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 7000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (destRef.current && !destRef.current.contains(e.target)) {
        setDestDropdownOpen(false);
      }
      if (guestRef.current && !guestRef.current.contains(e.target)) {
        setGuestDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const currentSlide = HERO_SLIDES[activeSlide];
  const selectedDest =
    DESTINATIONS.find((d) => d.id === selectedDestId) || DESTINATIONS[0];

  const handleReserveClick = (e) => {
    e.preventDefault();
    onReserve({
      mode: bookingMode,
      destinationId: selectedDest.id,
      checkIn,
      checkOut,
      guests,
    });
  };

  return (
    <section
      id="home"
      className="relative min-h-[680px] lg:min-h-[760px] w-full overflow-hidden bg-neutral-950 text-white flex flex-col justify-between"
    >
      {/* Background slides with smooth crossfade */}
      {HERO_SLIDES.map((slide, idx) => (
        <div
          key={slide.id}
          className={`absolute inset-0 transition-opacity duration-1000 ${
            idx === activeSlide ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          <img
            src={slide.image}
            alt={slide.badge}
            className="w-full h-full object-cover object-center scale-[1.02]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/45 to-black/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/40" />
        </div>
      ))}

      {/* Spacer for fixed Navbar */}
      <div className="h-20 sm:h-24" />

      {/* Main Hero Content Grid */}
      <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Hero Copy */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 backdrop-blur-md text-xs font-medium text-white/90">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              <span>Based in Shimla & Manali • {currentSlide.badge}</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[62px] font-medium tracking-tight leading-[1.08]">
              <span className="block text-white">{currentSlide.titleLine1}</span>
              <span className="block text-neutral-300/90 mt-1">
                {currentSlide.titleLine2}
              </span>
            </h1>

            <p className="text-sm sm:text-base text-neutral-200/90 max-w-lg leading-relaxed font-normal">
              {currentSlide.subtitle}
            </p>

            {/* Reference signature merged pill CTA ("Take a tour" + circular arrow button) */}
            <div className="pt-2 flex flex-wrap items-center gap-4">
              <button
                onClick={onTakeTour}
                className="cta-pill-group group cursor-pointer focus:outline-none"
              >
                <span className="bg-white text-neutral-900 font-semibold text-sm sm:text-[15px] px-7 py-3.5 rounded-full transition-transform duration-200 group-hover:bg-neutral-100">
                  Take a tour
                </span>
                <span className="cta-pill-bridge hidden sm:block" aria-hidden="true" />
                <span className="w-12 h-12 rounded-full bg-neutral-950 border-2 border-white text-white flex items-center justify-center shadow-lg transition-transform duration-200 group-hover:scale-105 group-hover:bg-neutral-800 ml-1 sm:ml-0">
                  <ArrowUpRight className="w-5 h-5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </button>

              <a
                href="#destinations"
                className="text-sm font-medium text-white/85 hover:text-white underline underline-offset-4 decoration-white/40 transition-colors"
              >
                Explore Himachal & Uttarakhand
              </a>
            </div>
          </div>

          {/* Right Floating Booking Card (matching reference white widget) */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <form
              onSubmit={handleReserveClick}
              className="w-full max-w-[440px] bg-white text-neutral-900 rounded-[28px] p-5 sm:p-6 shadow-2xl shadow-black/35 border border-white/60"
            >
              {/* Segmented Tabs: Tour | Cabs & Volvo | Stays */}
              <div className="bg-neutral-100 p-1.5 rounded-2xl grid grid-cols-3 gap-1 mb-5">
                <button
                  type="button"
                  onClick={() => setBookingMode('tour')}
                  className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    bookingMode === 'tour'
                      ? 'bg-white text-neutral-900 shadow-sm'
                      : 'text-neutral-500 hover:text-neutral-800'
                  }`}
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Tour</span>
                </button>
                <button
                  type="button"
                  onClick={() => setBookingMode('transport')}
                  className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    bookingMode === 'transport'
                      ? 'bg-white text-neutral-900 shadow-sm'
                      : 'text-neutral-500 hover:text-neutral-800'
                  }`}
                >
                  <Bus className="w-3.5 h-3.5" />
                  <span className="truncate">Volvo/Cab</span>
                </button>
                <button
                  type="button"
                  onClick={() => setBookingMode('stays')}
                  className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    bookingMode === 'stays'
                      ? 'bg-white text-neutral-900 shadow-sm'
                      : 'text-neutral-500 hover:text-neutral-800'
                  }`}
                >
                  <BedDouble className="w-3.5 h-3.5" />
                  <span>Stays</span>
                </button>
              </div>

              {/* Destination Dropdown */}
              <div className="mb-4 relative" ref={destRef}>
                <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                  Destination
                </label>
                <button
                  type="button"
                  onClick={() => setDestDropdownOpen((prev) => !prev)}
                  className="w-full flex items-center justify-between gap-2 px-4 py-3 rounded-full border border-neutral-200 hover:border-neutral-400 transition-colors text-left bg-white cursor-pointer"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <MapPin className="w-4 h-4 text-neutral-500 shrink-0" />
                    <span className="text-sm font-medium text-neutral-800 truncate">
                      {selectedDest.name},{' '}
                      {selectedDest.state === 'Himachal Pradesh' ? 'HP' : 'UK'} —{' '}
                      {formatINR(selectedDest.startingPrice)}
                    </span>
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-neutral-400 shrink-0 transition-transform ${
                      destDropdownOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {destDropdownOpen && (
                  <div className="absolute left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-neutral-200 max-h-64 overflow-y-auto z-30 py-2">
                    <div className="px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                      Himachal Pradesh
                    </div>
                    {DESTINATIONS.filter((d) => d.state === 'Himachal Pradesh').map(
                      (dest) => (
                        <button
                          key={dest.id}
                          type="button"
                          onClick={() => {
                            setSelectedDestId(dest.id);
                            setDestDropdownOpen(false);
                          }}
                          className={`w-full px-4 py-2.5 text-left flex items-center justify-between text-sm hover:bg-neutral-50 transition-colors cursor-pointer ${
                            dest.id === selectedDestId
                              ? 'bg-neutral-100 font-semibold text-neutral-900'
                              : 'text-neutral-700'
                          }`}
                        >
                          <span>{dest.name}</span>
                          <span className="text-xs font-semibold text-emerald-700">
                            {formatINR(dest.startingPrice)}
                          </span>
                        </button>
                      )
                    )}
                    <div className="px-3 pt-2 pb-1 text-[11px] font-bold uppercase tracking-wider text-neutral-400 border-t border-neutral-100 mt-1">
                      Uttarakhand
                    </div>
                    {DESTINATIONS.filter((d) => d.state === 'Uttarakhand').map(
                      (dest) => (
                        <button
                          key={dest.id}
                          type="button"
                          onClick={() => {
                            setSelectedDestId(dest.id);
                            setDestDropdownOpen(false);
                          }}
                          className={`w-full px-4 py-2.5 text-left flex items-center justify-between text-sm hover:bg-neutral-50 transition-colors cursor-pointer ${
                            dest.id === selectedDestId
                              ? 'bg-neutral-100 font-semibold text-neutral-900'
                              : 'text-neutral-700'
                          }`}
                        >
                          <span>{dest.name}</span>
                          <span className="text-xs font-semibold text-emerald-700">
                            {formatINR(dest.startingPrice)}
                          </span>
                        </button>
                      )
                    )}
                  </div>
                )}
              </div>

              {/* Check In & Check Out */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div>
                  <label
                    htmlFor="hero-check-in"
                    className="block text-xs font-semibold text-neutral-700 mb-1.5"
                  >
                    Check In
                  </label>
                  <div
                    onClick={() => openNativeDatePicker(checkInRef.current)}
                    className="relative flex items-center gap-2 px-3.5 py-3 rounded-full border border-neutral-200 hover:border-neutral-400 focus-within:border-neutral-900 transition-colors cursor-pointer bg-white"
                  >
                    <Calendar className="w-4 h-4 text-neutral-500 shrink-0 pointer-events-none" />
                    <span className="text-xs sm:text-[13px] font-medium text-neutral-800 truncate pointer-events-none">
                      {formatReadableDate(checkIn)}
                    </span>
                    <input
                      ref={checkInRef}
                      id="hero-check-in"
                      type="date"
                      value={checkIn}
                      min={todayISO}
                      aria-label="Check In"
                      onChange={(e) => handleCheckInChange(e.target.value)}
                      className="date-input-overlay absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="hero-check-out"
                    className="block text-xs font-semibold text-neutral-700 mb-1.5"
                  >
                    Check Out
                  </label>
                  <div
                    onClick={() => openNativeDatePicker(checkOutRef.current)}
                    className="relative flex items-center gap-2 px-3.5 py-3 rounded-full border border-neutral-200 hover:border-neutral-400 focus-within:border-neutral-900 transition-colors cursor-pointer bg-white"
                  >
                    <Calendar className="w-4 h-4 text-neutral-500 shrink-0 pointer-events-none" />
                    <span className="text-xs sm:text-[13px] font-medium text-neutral-800 truncate pointer-events-none">
                      {formatReadableDate(checkOut)}
                    </span>
                    <input
                      ref={checkOutRef}
                      id="hero-check-out"
                      type="date"
                      value={checkOut}
                      min={checkIn}
                      aria-label="Check Out"
                      onChange={(e) => handleCheckOutChange(e.target.value)}
                      className="date-input-overlay absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    />
                  </div>
                </div>
              </div>

              {/* Guests Selector */}
              <div className="mb-5 relative" ref={guestRef}>
                <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                  Guest
                </label>
                <button
                  type="button"
                  onClick={() => setGuestDropdownOpen((prev) => !prev)}
                  className="w-full flex items-center justify-between gap-2 px-4 py-3 rounded-full border border-neutral-200 hover:border-neutral-400 transition-colors bg-white cursor-pointer"
                >
                  <span className="flex items-center gap-2.5 text-sm font-medium text-neutral-800">
                    <Users className="w-4 h-4 text-neutral-500" />
                    <span>
                      {guests} {guests === 1 ? 'Person' : 'People'}
                    </span>
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-neutral-400 transition-transform ${
                      guestDropdownOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {guestDropdownOpen && (
                  <div className="absolute left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-neutral-200 p-4 z-30 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-neutral-900">
                        Travelers
                      </p>
                      <p className="text-xs text-neutral-500">
                        Group discounts apply for 6+ guests
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setGuests((g) => Math.max(1, g - 1))}
                        className="w-8 h-8 rounded-full border border-neutral-300 flex items-center justify-center hover:bg-neutral-100 cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-6 text-center text-sm font-bold">
                        {guests}
                      </span>
                      <button
                        type="button"
                        onClick={() => setGuests((g) => Math.min(24, g + 1))}
                        className="w-8 h-8 rounded-full border border-neutral-300 flex items-center justify-center hover:bg-neutral-100 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Primary Reserve CTA */}
              <button
                type="submit"
                className="w-full py-3.5 rounded-full bg-neutral-950 hover:bg-neutral-800 text-white text-sm font-semibold transition-all shadow-md hover:shadow-lg cursor-pointer"
              >
                Reserve
              </button>

              <p className="text-[11px] text-center text-neutral-400 mt-3">
                Instant confirmation • Lock seat with ₹2,000 refundable token
              </p>
            </form>
          </div>
        </div>
      </div>

      {/* Bottom Slide Progress Bars (matching reference subtle horizontal lines) */}
      <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pb-6">
        <div className="grid grid-cols-3 gap-3 max-w-2xl">
          {HERO_SLIDES.map((slide, idx) => (
            <button
              key={slide.id}
              onClick={() => setActiveSlide(idx)}
              aria-label={`Slide ${idx + 1}: ${slide.badge}`}
              className="group py-2 text-left cursor-pointer"
            >
              <div
                className={`h-[2px] rounded-full transition-all duration-500 ${
                  idx === activeSlide
                    ? 'bg-white'
                    : 'bg-white/30 group-hover:bg-white/60'
                }`}
              />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
