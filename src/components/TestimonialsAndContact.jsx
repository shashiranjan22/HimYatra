import React, { useState } from 'react';
import {
  Star,
  Phone,
  Mail,
  MapPin,
  CheckCircle2,
  Send,
  Quote,
} from 'lucide-react';
import { COMPANY_INFO, TESTIMONIALS } from '../data/travelData';
import { saveTripInquiry } from '../supabaseClient';

export default function TestimonialsAndContact({ onQuickSelectState }) {
  const [inquiry, setInquiry] = useState({
    name: '',
    phone: '',
    region: 'Himachal Pradesh',
    travelers: '2–4 Travelers',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    const cleanName = inquiry.name.trim();
    const cleanPhone = inquiry.phone.trim();
    const phoneDigits = cleanPhone.replace(/\D/g, '');

    if (cleanName.length < 2) {
      setSubmitError('Please enter your name (at least 2 characters).');
      return;
    }
    if (phoneDigits.length < 10) {
      setSubmitError('Please enter a valid 10-digit mobile or WhatsApp number.');
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    const result = await saveTripInquiry({
      ...inquiry,
      name: cleanName,
      phone: cleanPhone,
    });
    setSubmitting(false);
    if (!result.savedToDb) {
      setSubmitError(
        result.error || 'Could not save inquiry to Supabase right now.'
      );
      return;
    }
    setSubmitted(true);
    setTimeout(() => {
      setInquiry({
        name: '',
        phone: '',
        region: 'Himachal Pradesh',
        travelers: '2–4 Travelers',
        message: '',
      });
    }, 400);
  };

  return (
    <>
      {/* Traveler Stories Section */}
      <section className="bg-neutral-50 py-16 sm:py-24 px-4 sm:px-6 lg:px-8 border-t border-neutral-100">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 sm:mb-12">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                Verified Indian Travelers
              </span>
              <h2 className="mt-2 text-3xl sm:text-4xl font-medium tracking-tight text-neutral-900">
                Loved by travelers across India
              </h2>
            </div>
            <p className="text-sm text-neutral-500 max-w-sm">
              Rated 4.9/5 across 1,200+ completed Himachal Pradesh and
              Uttarakhand trips from Mumbai, Delhi, Bengaluru & Pune.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((rev) => (
              <div
                key={rev.id}
                className="bg-white rounded-[24px] p-6 border border-neutral-200/80 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star
                          key={idx}
                          className="w-4 h-4 fill-amber-400 text-amber-400"
                        />
                      ))}
                    </div>
                    <Quote className="w-5 h-5 text-neutral-200" />
                  </div>
                  <p className="text-sm text-neutral-700 leading-relaxed">
                    “{rev.quote}”
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-neutral-100">
                  <p className="text-sm font-semibold text-neutral-900">
                    {rev.name}
                  </p>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    {rev.city} • {rev.trip}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact & Custom Itinerary Planner */}
      <section
        id="contact"
        className="bg-white py-16 sm:py-24 px-4 sm:px-6 lg:px-8 border-t border-neutral-100"
      >
        <div className="max-w-6xl mx-auto">
          <div className="bg-neutral-950 text-white rounded-[32px] p-6 sm:p-10 lg:p-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center shadow-2xl">
            {/* Left Info */}
            <div className="lg:col-span-6 space-y-6">
              <span className="inline-block px-3.5 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-amber-300">
                Plan a Custom Trip • Local Himachal Desk
              </span>
              <h2 className="text-3xl sm:text-4xl font-medium tracking-tight leading-tight">
                Want a custom Himachal or Uttarakhand itinerary?
              </h2>
              <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
                Whether it’s a honeymoon in Manali, a corporate retreat in
                Rishikesh, or a senior-friendly Kedarnath & Badrinath yatra—our
                Shimla & Manali specialists reply within 30 minutes.
              </p>

              <div className="space-y-3.5 pt-2 text-sm text-neutral-200">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold text-white">Shimla Head Office</p>
                    <p className="text-neutral-400 text-xs sm:text-sm">
                      {COMPANY_INFO.headOffice}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold text-white">Manali Operations</p>
                    <p className="text-neutral-400 text-xs sm:text-sm">
                      {COMPANY_INFO.operationsHub}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-6 pt-2">
                  <a
                    href={`tel:${COMPANY_INFO.phone}`}
                    className="inline-flex items-center gap-2 text-sm font-medium text-white hover:text-emerald-300 transition-colors"
                  >
                    <Phone className="w-4 h-4 text-emerald-400" />
                    {COMPANY_INFO.phone}
                  </a>
                  <a
                    href={`mailto:${COMPANY_INFO.email}`}
                    className="inline-flex items-center gap-2 text-sm font-medium text-white hover:text-emerald-300 transition-colors"
                  >
                    <Mail className="w-4 h-4 text-emerald-400" />
                    {COMPANY_INFO.email}
                  </a>
                </div>
              </div>
            </div>

            {/* Right Callback Form */}
            <div className="lg:col-span-6">
              {submitted ? (
                <div className="bg-white/10 border border-white/15 rounded-3xl p-8 text-center space-y-4">
                  <div className="w-14 h-14 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-semibold text-white">
                    Callback Request Received!
                  </h3>
                  <p className="text-sm text-neutral-300">
                    Our Himachal trip coordinator will call or WhatsApp you
                    shortly with a personalized INR quote and day-by-day plan.
                  </p>
                  <button
                    onClick={() => setSubmitted(false)}
                    className="px-6 py-2.5 rounded-full bg-white text-neutral-900 text-sm font-semibold cursor-pointer"
                  >
                    Send Another Request
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleInquirySubmit}
                  className="bg-white text-neutral-900 rounded-3xl p-6 sm:p-7 space-y-4 shadow-xl"
                >
                  <h3 className="text-lg font-semibold text-neutral-900">
                    Get a Free Trip Quote
                  </h3>

                  {submitError && (
                    <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                      Could not submit to Supabase: {submitError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-neutral-600 mb-1">
                        Your Name
                      </label>
                      <input
                        type="text"
                        required
                        value={inquiry.name}
                        onChange={(e) =>
                          setInquiry({ ...inquiry, name: e.target.value })
                        }
                        placeholder="e.g. Aarav Verma"
                        className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-neutral-900"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-600 mb-1">
                        Mobile / WhatsApp
                      </label>
                      <input
                        type="tel"
                        required
                        pattern="[0-9+\-\s()]{10,18}"
                        value={inquiry.phone}
                        onChange={(e) =>
                          setInquiry({ ...inquiry, phone: e.target.value })
                        }
                        placeholder="+91 98XXX XXXXX"
                        className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-neutral-900"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-neutral-600 mb-1">
                        Preferred Destination
                      </label>
                      <select
                        value={inquiry.region}
                        onChange={(e) =>
                          setInquiry({ ...inquiry, region: e.target.value })
                        }
                        className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 text-sm bg-white focus:outline-none focus:border-neutral-900"
                      >
                        <option>Himachal Pradesh</option>
                        <option>Uttarakhand</option>
                        <option>Both Himachal & Uttarakhand</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-600 mb-1">
                        Group Size
                      </label>
                      <select
                        value={inquiry.travelers}
                        onChange={(e) =>
                          setInquiry({ ...inquiry, travelers: e.target.value })
                        }
                        className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 text-sm bg-white focus:outline-none focus:border-neutral-900"
                      >
                        <option>Couple (2 Adults)</option>
                        <option>2–4 Travelers</option>
                        <option>5–8 Family Group</option>
                        <option>9+ Corporate / Friends</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-600 mb-1">
                      Travel Month & Preferences
                    </label>
                    <textarea
                      rows={3}
                      value={inquiry.message}
                      onChange={(e) =>
                        setInquiry({ ...inquiry, message: e.target.value })
                      }
                      placeholder="e.g. Planning 5 days in Manali & Kasol in January from Delhi..."
                      className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-neutral-900 resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 rounded-full bg-neutral-950 hover:bg-neutral-800 disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>
                      {submitting ? 'Saving Inquiry...' : 'Request Custom Itinerary'}
                    </span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-neutral-50 border-t border-neutral-200 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-neutral-200">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="w-7 h-7 rounded-full bg-neutral-900 text-white flex items-center justify-center">
                  <MapPin className="w-3.5 h-3.5" />
                </span>
                <span className="text-lg font-bold tracking-tight text-neutral-900">
                  HimYatra
                </span>
              </div>
              <p className="text-xs text-neutral-500 leading-relaxed max-w-xs">
                Registered Himachal Pradesh & Uttarakhand tour operator crafting
                trusted mountain escapes for Indian families, couples, and
                explorers.
              </p>
              <p className="text-[11px] text-neutral-400 mt-3">
                Reg: {COMPANY_INFO.regNo}
              </p>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-900 mb-3">
                Himachal Tours
              </h4>
              <ul className="space-y-2 text-xs text-neutral-600">
                <li>
                  <button
                    onClick={() => onQuickSelectState('Himachal Pradesh')}
                    className="hover:text-neutral-900 cursor-pointer"
                  >
                    Manali & Solang Valley
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => onQuickSelectState('Himachal Pradesh')}
                    className="hover:text-neutral-900 cursor-pointer"
                  >
                    Spiti Valley & Chandratal
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => onQuickSelectState('Himachal Pradesh')}
                    className="hover:text-neutral-900 cursor-pointer"
                  >
                    Shimla, Kufri & Narkanda
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => onQuickSelectState('Himachal Pradesh')}
                    className="hover:text-neutral-900 cursor-pointer"
                  >
                    Kasol, Tosh & McLeodGanj
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-900 mb-3">
                Uttarakhand Tours
              </h4>
              <ul className="space-y-2 text-xs text-neutral-600">
                <li>
                  <button
                    onClick={() => onQuickSelectState('Uttarakhand')}
                    className="hover:text-neutral-900 cursor-pointer"
                  >
                    Rishikesh, Chopta & Auli
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => onQuickSelectState('Uttarakhand')}
                    className="hover:text-neutral-900 cursor-pointer"
                  >
                    Nainital & Jim Corbett
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => onQuickSelectState('Uttarakhand')}
                    className="hover:text-neutral-900 cursor-pointer"
                  >
                    Kedarnath & Badrinath Yatra
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => onQuickSelectState('Uttarakhand')}
                    className="hover:text-neutral-900 cursor-pointer"
                  >
                    Mussoorie & Landour
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-900 mb-3">
                Support & Helplines
              </h4>
              <ul className="space-y-2 text-xs text-neutral-600">
                <li>24/7 Trip Desk: {COMPANY_INFO.phone}</li>
                <li>Email: {COMPANY_INFO.email}</li>
                <li>Shimla • Manali • Dehradun</li>
                <li>INR Payments: UPI, Cards & NetBanking</li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-neutral-500">
            <p>© {new Date().getFullYear()} HimYatra Mountain Travels Pvt. Ltd. All rights reserved.</p>
            <p>Crafted in Himachal Pradesh for travelers across India.</p>
          </div>
        </div>
      </footer>
    </>
  );
}
