import React, { useState, useEffect } from 'react';
import {
  X,
  CheckCircle2,
  Calendar,
  MapPin,
  Users,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';
import {
  DESTINATIONS,
  PACKAGES,
  PICKUP_CITIES,
  STAY_TIERS,
  TRANSPORT_OPTIONS,
  formatINR,
} from '../data/travelData';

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

export default function BookingModal({
  isOpen,
  packages = PACKAGES,
  initialData,
  user,
  onClose,
  onConfirmBooking,
}) {
  const [step, setStep] = useState(1); // 1: Trip Config, 2: Traveler Details, 3: Confirmed
  const [mode, setMode] = useState('tour'); // 'tour' | 'transport' | 'stays'
  const [destinationId, setDestinationId] = useState(DESTINATIONS[0].id);
  const [packageId, setPackageId] = useState(packages[0]?.id || PACKAGES[0].id);
  const [transportId, setTransportId] = useState(TRANSPORT_OPTIONS[0].id);
  const [stayTierId, setStayTierId] = useState('boutique');
  const [pickupCity, setPickupCity] = useState(PICKUP_CITIES[0]);
  const [checkIn, setCheckIn] = useState('2026-12-18');
  const [checkOut, setCheckOut] = useState('2026-12-22');
  const todayISO = getTodayLocalISO();
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [addBonfire, setAddBonfire] = useState(false);
  const [addAdventure, setAddAdventure] = useState(false);
  const [paymentMode, setPaymentMode] = useState('token'); // 'token' | 'full'

  const [traveler, setTraveler] = useState({
    name: '',
    phone: '',
    email: '',
    city: '',
    notes: '',
  });
  const [confirmedRef, setConfirmedRef] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  useEffect(() => {
    if (!isOpen) return;
    setStep(1);
    setConfirmedRef(null);
    setSubmitError(null);

    const nextMode = initialData?.mode || 'tour';
    setMode(nextMode);

    if (initialData?.packageId) {
      const foundPkg = packages.find((p) => p.id === initialData.packageId);
      if (foundPkg) {
        setPackageId(foundPkg.id);
        setDestinationId(foundPkg.destinationId);
      }
    } else if (initialData?.destinationId) {
      setDestinationId(initialData.destinationId);
      const matchingPkg = packages.find(
        (p) => p.destinationId === initialData.destinationId
      );
      if (matchingPkg) setPackageId(matchingPkg.id);
    }

    if (initialData?.checkIn) {
      const clampedIn =
        initialData.checkIn < todayISO ? todayISO : initialData.checkIn;
      setCheckIn(clampedIn);
      if (initialData?.checkOut) {
        setCheckOut(
          initialData.checkOut < clampedIn ? clampedIn : initialData.checkOut
        );
      } else if (clampedIn > checkOut) {
        setCheckOut(addDaysLocalISO(clampedIn, 4));
      }
    } else if (initialData?.checkOut) {
      setCheckOut(initialData.checkOut < checkIn ? checkIn : initialData.checkOut);
    }
    if (initialData?.guests) {
      setAdults(Math.max(1, initialData.guests));
      setChildren(0);
    }

    if (user) {
      setTraveler((prev) => ({
        ...prev,
        name: prev.name || user.name || '',
        email: prev.email || user.email || '',
        phone: prev.phone || user.phone || '',
      }));
    }
  }, [isOpen, initialData, user, packages, todayISO]);

  if (!isOpen) return null;

  const selectedDest =
    DESTINATIONS.find((d) => d.id === destinationId) || DESTINATIONS[0];
  const selectedPkg = packages.find((p) => p.id === packageId);
  const selectedTier =
    STAY_TIERS.find((t) => t.id === stayTierId) || STAY_TIERS[1];
  const selectedTransport =
    TRANSPORT_OPTIONS.find((t) => t.id === transportId) || TRANSPORT_OPTIONS[0];

  // Calculate Pricing in INR
  const effectiveGuests = adults + children * 0.6;
  const basePerAdult =
    mode === 'tour'
      ? selectedPkg && selectedPkg.destinationId === destinationId
        ? selectedPkg.pricePerPerson
        : selectedDest.startingPrice
      : mode === 'transport'
      ? selectedTransport.pricePerPerson
      : Math.round(selectedDest.startingPrice * 0.65);

  const tierAdjusted =
    mode === 'transport'
      ? basePerAdult
      : Math.round(basePerAdult * selectedTier.multiplier);

  const tripSubtotal = Math.round(tierAdjusted * effectiveGuests);
  const groupDiscount =
    adults + children >= 6 ? Math.round(tripSubtotal * 0.08) : 0;
  const addonsTotal =
    (addBonfire ? 999 : 0) + (addAdventure ? 1499 * adults : 0);
  const taxableAmount = tripSubtotal - groupDiscount + addonsTotal;
  const gst = Math.round(taxableAmount * 0.05);
  const grandTotal = taxableAmount + gst;
  const tokenPayable = Math.min(2000 * Math.max(1, Math.ceil(adults / 2)), grandTotal);

  const handleCompleteBooking = async (e) => {
    e.preventDefault();
    const cleanName = traveler.name.trim();
    const cleanPhone = traveler.phone.trim();
    const cleanEmail = traveler.email.trim();
    const phoneDigits = cleanPhone.replace(/\D/g, '');

    if (cleanName.length < 2) {
      setSubmitError('Please enter the lead traveler full name.');
      return;
    }
    if (phoneDigits.length < 10) {
      setSubmitError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (!cleanEmail.includes('@')) {
      setSubmitError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    const bookingId = `HMT-${Math.floor(100000 + Math.random() * 900000)}`;
    const newBooking = {
      id: bookingId,
      createdAt: new Date().toISOString(),
      mode,
      title:
        mode === 'tour' && selectedPkg && selectedPkg.destinationId === destinationId
          ? selectedPkg.title
          : mode === 'transport'
          ? `${selectedTransport.name} (${selectedDest.name})`
          : `${selectedDest.name} — ${selectedTier.name}`,
      destinationName: selectedDest.fullName,
      state: selectedDest.state,
      pickupCity,
      checkIn,
      checkOut,
      adults,
      children,
      stayTier: selectedTier.name,
      grandTotal,
      paidAmount: paymentMode === 'token' ? tokenPayable : grandTotal,
      paymentStatus:
        paymentMode === 'token' ? 'Seat Reserved (Token Paid)' : 'Confirmed & Paid',
      traveler: {
        ...traveler,
        name: cleanName,
        phone: cleanPhone,
        email: cleanEmail,
      },
      image: selectedDest.image,
    };

    const result = await onConfirmBooking(newBooking);
    setSubmitting(false);
    if (result && !result.savedToDb && result.error) {
      setSubmitError(result.error);
    }
    setConfirmedRef({ ...newBooking, savedToDb: Boolean(result?.savedToDb) });
    setStep(3);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/65 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white rounded-[28px] w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl border border-neutral-200">
        {/* Top Modal Header */}
        <div className="px-5 sm:px-7 py-4 border-b border-neutral-200 flex items-center justify-between bg-neutral-50/80 shrink-0">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
              {step === 3 ? 'Reservation Confirmed' : `Step ${step} of 2 • HimYatra Direct`}
            </p>
            <h3 className="text-lg sm:text-xl font-semibold text-neutral-900">
              {step === 1 && 'Configure Your Himalayan Trip'}
              {step === 2 && 'Traveler Details & Payment'}
              {step === 3 && 'Your Mountain Escape Is Booked!'}
            </h3>
          </div>
          <button
            onClick={onClose}
            aria-label="Close booking modal"
            className="w-9 h-9 rounded-full bg-white border border-neutral-200 hover:bg-neutral-100 flex items-center justify-center text-neutral-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-7 overflow-y-auto flex-1 space-y-5">
          {step === 1 && (
            <>
              {/* Booking Mode Tabs */}
              <div className="grid grid-cols-3 gap-2 bg-neutral-100 p-1.5 rounded-2xl">
                {[
                  { id: 'tour', label: 'Tour Package' },
                  { id: 'transport', label: 'Volvo / Cab' },
                  { id: 'stays', label: 'Boutique Stays' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMode(m.id)}
                    className={`py-2 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                      mode === m.id
                        ? 'bg-white text-neutral-900 shadow-xs'
                        : 'text-neutral-500 hover:text-neutral-800'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              {/* Destination & Package */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                    Destination (HP & UK)
                  </label>
                  <select
                    value={destinationId}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      setDestinationId(nextId);
                      const match = packages.find(
                        (p) => p.destinationId === nextId
                      );
                      if (match) setPackageId(match.id);
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm bg-white focus:outline-none focus:border-neutral-900"
                  >
                    {DESTINATIONS.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} ({d.state === 'Himachal Pradesh' ? 'HP' : 'UK'})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                    Pickup City / Hub
                  </label>
                  <select
                    value={pickupCity}
                    onChange={(e) => setPickupCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm bg-white focus:outline-none focus:border-neutral-900"
                  >
                    {PICKUP_CITIES.map((city) => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {mode === 'transport' && (
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-2">
                    Choose Vehicle / Coach Option
                  </label>
                  <div className="space-y-2">
                    {TRANSPORT_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setTransportId(opt.id)}
                        className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                          transportId === opt.id
                            ? 'border-neutral-900 bg-neutral-50'
                            : 'border-neutral-200 hover:border-neutral-400'
                        }`}
                      >
                        <div>
                          <p className="text-sm font-semibold text-neutral-900">
                            {opt.name}
                          </p>
                          <p className="text-xs text-neutral-500 mt-0.5">
                            {opt.note}
                          </p>
                        </div>
                        <span className="text-sm font-bold text-neutral-900 shrink-0">
                          {formatINR(opt.pricePerPerson)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Dates & Guests */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">
                    Check In
                  </label>
                  <input
                    type="date"
                    value={checkIn}
                    min={todayISO}
                    onChange={(e) => {
                      const nextCheckIn = e.target.value;
                      if (!nextCheckIn) return;
                      const clamped = nextCheckIn < todayISO ? todayISO : nextCheckIn;
                      setCheckIn(clamped);
                      if (clamped > checkOut) {
                        setCheckOut(addDaysLocalISO(clamped, 4));
                      }
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-neutral-200 text-xs sm:text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">
                    Check Out
                  </label>
                  <input
                    type="date"
                    value={checkOut}
                    min={checkIn}
                    onChange={(e) => {
                      const nextCheckOut = e.target.value;
                      if (!nextCheckOut) return;
                      setCheckOut(nextCheckOut < checkIn ? checkIn : nextCheckOut);
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-neutral-200 text-xs sm:text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">
                    Adults (12+ yrs)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={24}
                    value={adults}
                    onChange={(e) =>
                      setAdults(Math.max(1, Number(e.target.value) || 1))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-neutral-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">
                    Children
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={12}
                    value={children}
                    onChange={(e) =>
                      setChildren(Math.max(0, Number(e.target.value) || 0))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-neutral-200 text-sm"
                  />
                </div>
              </div>

              {/* Stay Tier */}
              {mode !== 'transport' && (
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-2">
                    Select Stay Comfort Tier
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {STAY_TIERS.map((tier) => (
                      <button
                        key={tier.id}
                        type="button"
                        onClick={() => setStayTierId(tier.id)}
                        className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                          stayTierId === tier.id
                            ? 'border-neutral-900 bg-neutral-900 text-white'
                            : 'border-neutral-200 bg-white hover:border-neutral-400 text-neutral-900'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-bold">{tier.name}</span>
                        </div>
                        <p
                          className={`mt-1 text-[11px] leading-snug ${
                            stayTierId === tier.id
                              ? 'text-neutral-300'
                              : 'text-neutral-500'
                          }`}
                        >
                          {tier.description}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Optional Add-ons */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-neutral-700">
                  Curated Mountain Add-ons (Optional)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <label className="flex items-center justify-between gap-3 p-3 rounded-xl border border-neutral-200 cursor-pointer hover:bg-neutral-50">
                    <div className="flex items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={addBonfire}
                        onChange={(e) => setAddBonfire(e.target.checked)}
                        className="accent-neutral-900 w-4 h-4"
                      />
                      <div>
                        <p className="text-xs font-semibold text-neutral-900">
                          Private Bonfire & Dham Dinner
                        </p>
                        <p className="text-[11px] text-neutral-500">
                          One evening per group
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-neutral-800">
                      +₹999
                    </span>
                  </label>

                  <label className="flex items-center justify-between gap-3 p-3 rounded-xl border border-neutral-200 cursor-pointer hover:bg-neutral-50">
                    <div className="flex items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={addAdventure}
                        onChange={(e) => setAddAdventure(e.target.checked)}
                        className="accent-neutral-900 w-4 h-4"
                      />
                      <div>
                        <p className="text-xs font-semibold text-neutral-900">
                          Rafting / Paragliding Pass
                        </p>
                        <p className="text-[11px] text-neutral-500">
                          Per adult adventure slot
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-neutral-800">
                      +₹1,499/pax
                    </span>
                  </label>
                </div>
              </div>

              {/* Price Breakdown Box */}
              <div className="bg-neutral-50 rounded-2xl p-4 border border-neutral-200 space-y-2 text-xs sm:text-sm">
                <div className="flex justify-between text-neutral-600">
                  <span>
                    Base Fare ({adults} Adult{adults > 1 ? 's' : ''}
                    {children > 0 ? `, ${children} Child` : ''})
                  </span>
                  <span className="font-medium text-neutral-900">
                    {formatINR(tripSubtotal)}
                  </span>
                </div>
                {groupDiscount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-medium">
                    <span>Group Discount (6+ travelers, 8% off)</span>
                    <span>-{formatINR(groupDiscount)}</span>
                  </div>
                )}
                {addonsTotal > 0 && (
                  <div className="flex justify-between text-neutral-600">
                    <span>Mountain Add-ons</span>
                    <span>{formatINR(addonsTotal)}</span>
                  </div>
                )}
                <div className="flex justify-between text-neutral-600">
                  <span>GST (5%)</span>
                  <span>{formatINR(gst)}</span>
                </div>
                <div className="pt-2 border-t border-neutral-200 flex justify-between items-baseline">
                  <span className="font-bold text-neutral-900">Total Package Fare</span>
                  <span className="text-xl font-bold text-neutral-900">
                    {formatINR(grandTotal)}
                  </span>
                </div>
              </div>
            </>
          )}

          {step === 2 && (
            <form id="booking-step2-form" onSubmit={handleCompleteBooking} className="space-y-4">
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold text-emerald-800">
                    {selectedDest.fullName}
                  </p>
                  <p className="text-xs text-emerald-700 mt-0.5">
                    {checkIn} → {checkOut} • {adults + children} Travelers •{' '}
                    {pickupCity}
                  </p>
                </div>
                <span className="text-base font-bold text-emerald-950 shrink-0">
                  {formatINR(grandTotal)}
                </span>
              </div>

              {submitError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                  {submitError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">
                    Lead Traveler Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={traveler.name}
                    onChange={(e) =>
                      setTraveler({ ...traveler, name: e.target.value })
                    }
                    placeholder="e.g. Siddharth Nair"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-neutral-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">
                    Indian Mobile / WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    pattern="[0-9+\-\s()]{10,18}"
                    value={traveler.phone}
                    onChange={(e) =>
                      setTraveler({ ...traveler, phone: e.target.value })
                    }
                    placeholder="+91 98XXX XXXXX"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-neutral-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={traveler.email}
                    onChange={(e) =>
                      setTraveler({ ...traveler, email: e.target.value })
                    }
                    placeholder="name@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-neutral-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">
                    Home City
                  </label>
                  <input
                    type="text"
                    value={traveler.city}
                    onChange={(e) =>
                      setTraveler({ ...traveler, city: e.target.value })
                    }
                    placeholder="e.g. Mumbai / Bengaluru / Delhi"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-neutral-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Special Requests (Food, Honeymoon Decor, Senior Care)
                </label>
                <textarea
                  rows={2}
                  value={traveler.notes}
                  onChange={(e) =>
                    setTraveler({ ...traveler, notes: e.target.value })
                  }
                  placeholder="Pure veg meals, ground floor room for parents, etc."
                  className="w-full px-3.5 py-2 rounded-xl border border-neutral-200 text-sm resize-none focus:outline-none focus:border-neutral-900"
                />
              </div>

              {/* Payment Plan Selection */}
              <div className="space-y-2 pt-1">
                <label className="block text-xs font-semibold text-neutral-700">
                  Choose Reservation Option
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPaymentMode('token')}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      paymentMode === 'token'
                        ? 'border-neutral-900 bg-neutral-50'
                        : 'border-neutral-200'
                    }`}
                  >
                    <p className="text-xs font-bold text-neutral-900">
                      Lock Seat with Token ({formatINR(tokenPayable)})
                    </p>
                    <p className="text-[11px] text-neutral-500 mt-0.5">
                      Pay balance 7 days before departure. 100% refundable up to
                      10 days prior.
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMode('full')}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      paymentMode === 'full'
                        ? 'border-neutral-900 bg-neutral-50'
                        : 'border-neutral-200'
                    }`}
                  >
                    <p className="text-xs font-bold text-neutral-900">
                      Pay Full Amount ({formatINR(grandTotal)})
                    </p>
                    <p className="text-[11px] text-neutral-500 mt-0.5">
                      Instant hotel & cab voucher issued immediately via email
                      & WhatsApp.
                    </p>
                  </button>
                </div>
              </div>
            </form>
          )}

          {step === 3 && confirmedRef && (
            <div className="text-center py-4 space-y-5">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-9 h-9" />
              </div>

              <div>
                <span className="px-3 py-1 rounded-full bg-neutral-900 text-white text-xs font-bold tracking-wider">
                  REF: {confirmedRef.id}
                </span>
                <span
                  className={`ml-2 px-3 py-1 rounded-full text-xs font-semibold ${
                    confirmedRef.savedToDb
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {confirmedRef.savedToDb
                    ? 'Saved to Supabase'
                    : 'Saved Locally (DB Sync Pending)'}
                </span>
                <h4 className="mt-3 text-2xl font-semibold text-neutral-900">
                  Namaste {confirmedRef.traveler.name}! Your trip is reserved.
                </h4>
                {submitError && (
                  <p className="mt-1.5 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 max-w-md mx-auto">
                    Supabase note: {submitError}
                  </p>
                )}
                <p className="mt-1.5 text-sm text-neutral-500 max-w-md mx-auto">
                  Our Manali & Shimla trip desk has locked your reservation and
                  sent your itinerary voucher to{' '}
                  <strong>{confirmedRef.traveler.email}</strong>.
                </p>
              </div>

              <div className="bg-neutral-50 rounded-2xl p-5 border border-neutral-200 text-left space-y-2.5 text-xs sm:text-sm max-w-md mx-auto">
                <div className="flex justify-between">
                  <span className="text-neutral-500">Package / Trip</span>
                  <span className="font-semibold text-neutral-900 text-right">
                    {confirmedRef.title}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">Travel Dates</span>
                  <span className="font-medium text-neutral-800">
                    {confirmedRef.checkIn} to {confirmedRef.checkOut}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">Pickup Hub</span>
                  <span className="font-medium text-neutral-800 text-right">
                    {confirmedRef.pickupCity}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">Status</span>
                  <span className="font-bold text-emerald-700">
                    {confirmedRef.paymentStatus}
                  </span>
                </div>
                <div className="pt-2 border-t border-neutral-200 flex justify-between font-bold text-neutral-900">
                  <span>Reserved Amount</span>
                  <span>{formatINR(confirmedRef.paidAmount)}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Buttons */}
        <div className="px-5 sm:px-7 py-4 border-t border-neutral-200 bg-white flex items-center justify-between gap-3 shrink-0">
          {step === 1 && (
            <>
              <div className="flex items-center gap-1.5 text-xs text-neutral-500">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Free date reschedule up to 7 days prior</span>
              </div>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-6 py-3 rounded-full bg-neutral-950 hover:bg-neutral-800 text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </>
          )}

          {step === 2 && (
            <>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-5 py-2.5 rounded-full border border-neutral-300 text-sm font-semibold text-neutral-700 inline-flex items-center gap-1.5 hover:bg-neutral-50 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <button
                type="submit"
                form="booking-step2-form"
                disabled={submitting}
                className="px-7 py-3 rounded-full bg-neutral-950 hover:bg-neutral-800 disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>
                  {submitting
                    ? 'Saving Reservation...'
                    : `Confirm Booking (${formatINR(
                        paymentMode === 'token' ? tokenPayable : grandTotal
                      )})`}
                </span>
              </button>
            </>
          )}

          {step === 3 && (
            <button
              type="button"
              onClick={onClose}
              className="w-full py-3 rounded-full bg-neutral-950 hover:bg-neutral-800 text-white text-sm font-semibold cursor-pointer"
            >
              Done — View in My Trips anytime
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
