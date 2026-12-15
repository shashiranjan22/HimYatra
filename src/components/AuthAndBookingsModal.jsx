import React, { useState } from 'react';
import {
  X,
  Calendar,
  MapPin,
  Trash2,
  UserCheck,
  LogOut,
  Briefcase,
} from 'lucide-react';
import { formatINR } from '../data/travelData';

export default function AuthAndBookingsModal({
  mode, // 'auth' | 'bookings' | null
  user,
  bookings,
  onClose,
  onSignIn,
  onSignOut,
  onCancelBooking,
  onStartNewBooking,
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [authError, setAuthError] = useState(null);

  if (!mode) return null;

  const handleAuthSubmit = (e) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanPhone = phone.trim();
    if (cleanName.length < 2) {
      setAuthError('Please enter your full name.');
      return;
    }
    if (cleanPhone.replace(/\D/g, '').length < 10) {
      setAuthError('Please enter a valid 10-digit mobile number.');
      return;
    }
    setAuthError(null);
    onSignIn({
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white rounded-[28px] w-full max-w-lg max-h-[88vh] flex flex-col overflow-hidden shadow-2xl border border-neutral-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-neutral-200 flex items-center justify-between bg-neutral-50">
          <div className="flex items-center gap-2.5">
            {mode === 'auth' ? (
              <UserCheck className="w-5 h-5 text-neutral-900" />
            ) : (
              <Briefcase className="w-5 h-5 text-neutral-900" />
            )}
            <h3 className="text-lg font-semibold text-neutral-900">
              {mode === 'auth' ? 'Sign In to HimYatra' : 'My Himalayan Trips'}
            </h3>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-full bg-white border border-neutral-200 hover:bg-neutral-100 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1">
          {mode === 'auth' ? (
            <form onSubmit={handleAuthSubmit} className="space-y-4">
              <p className="text-sm text-neutral-500">
                Sign in to auto-fill your traveler details and access your
                Himachal & Uttarakhand trip vouchers across sessions.
              </p>

              {authError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                  {authError}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Kabir Deshmukh"
                  className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-neutral-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="kabir@example.com"
                  className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-neutral-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Mobile Number
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98XXX XXXXX"
                  className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-neutral-900"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-full bg-neutral-950 hover:bg-neutral-800 text-white text-sm font-semibold cursor-pointer"
              >
                Continue as Traveler
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              {user && (
                <div className="flex items-center justify-between p-3.5 rounded-2xl bg-neutral-50 border border-neutral-200">
                  <div>
                    <p className="text-sm font-semibold text-neutral-900">
                      {user.name}
                    </p>
                    <p className="text-xs text-neutral-500">
                      {user.email} • {user.phone}
                    </p>
                  </div>
                  <button
                    onClick={onSignOut}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-600 hover:text-red-600 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign Out
                  </button>
                </div>
              )}

              {bookings.length === 0 ? (
                <div className="text-center py-10 space-y-3">
                  <p className="text-base font-semibold text-neutral-900">
                    No reservations yet
                  </p>
                  <p className="text-sm text-neutral-500">
                    Pick a Himachal or Uttarakhand package to reserve your dates
                    with instant confirmation.
                  </p>
                  <button
                    onClick={() => {
                      onClose();
                      onStartNewBooking();
                    }}
                    className="px-6 py-2.5 rounded-full bg-neutral-950 text-white text-sm font-semibold cursor-pointer"
                  >
                    Plan a Trip
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {bookings.map((b) => (
                    <div
                      key={b.id}
                      className="p-4 rounded-2xl border border-neutral-200 bg-white space-y-2.5 shadow-2xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span
                            className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                              b.paymentStatus === 'Cancelled'
                                ? 'bg-red-100 text-red-700'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {b.id} • {b.paymentStatus}
                          </span>
                          <h4 className="mt-1.5 text-sm font-semibold text-neutral-900">
                            {b.title}
                          </h4>
                        </div>
                        {b.paymentStatus !== 'Cancelled' && (
                          <button
                            onClick={() => onCancelBooking(b.id)}
                            title="Cancel Reservation"
                            className="p-1.5 rounded-lg text-neutral-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      <div className="text-xs text-neutral-600 space-y-1">
                        <p className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-neutral-400" />
                          <span>
                            {b.checkIn} → {b.checkOut} ({b.adults + b.children}{' '}
                            Travelers)
                          </span>
                        </p>
                        <p className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-neutral-400" />
                          <span>Pickup: {b.pickupCity}</span>
                        </p>
                      </div>

                      <div className="pt-2 border-t border-neutral-100 flex items-center justify-between text-xs">
                        <span className="text-neutral-500">
                          Total: {formatINR(b.grandTotal)}
                        </span>
                        <span className="font-bold text-neutral-900">
                          Paid: {formatINR(b.paidAmount)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
