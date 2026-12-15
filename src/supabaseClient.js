import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.warn(
    'Supabase credentials missing. Check .env.local for VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY (or VITE_SUPABASE_ANON_KEY).'
  );
}

export const supabase =
  supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

function mapPackageRow(row) {
  return {
    id: row.id,
    title: row.title,
    destinationId: row.destination_id,
    destinationLabel: row.destination_label,
    state: row.state,
    category: row.category,
    duration: row.duration,
    nights: row.nights,
    pricePerPerson: row.price_per_person,
    originalPrice: row.original_price,
    rating: Number(row.rating),
    reviews: row.reviews_count,
    pickupHubs: row.pickup_hubs || [],
    route: row.route || [],
    image: row.image_url,
    bestFor: row.best_for,
    highlights: row.highlights || [],
    inclusions: row.inclusions || [],
    exclusions: row.exclusions || [],
    itinerary: row.itinerary || [],
  };
}

function mapBookingRow(row) {
  return {
    id: row.booking_ref,
    dbId: row.id,
    createdAt: row.created_at,
    mode: row.booking_mode,
    title: row.package_title,
    destinationName: row.destination_name,
    state: row.state,
    pickupCity: row.pickup_city,
    checkIn: row.check_in,
    checkOut: row.check_out,
    adults: row.adults,
    children: row.children,
    stayTier: row.stay_tier,
    grandTotal: row.grand_total,
    paidAmount: row.paid_amount,
    paymentStatus: row.payment_status,
    savedToDb: true,
    traveler: {
      name: row.traveler_name,
      phone: row.traveler_phone,
      email: row.traveler_email,
      city: row.traveler_city || '',
      notes: row.special_notes || '',
    },
  };
}

/**
 * Fetch live Himachal Pradesh & Uttarakhand tour packages from Supabase.
 */
export async function fetchTourPackages() {
  if (!supabase) {
    return { packages: null, source: 'fallback', error: 'Supabase not configured' };
  }

  try {
    const { data, error } = await supabase
      .from('tour_packages')
      .select('*')
      .order('sort_order', { ascending: true });

    if (error) {
      console.warn('Supabase tour_packages fetch error:', error.message);
      return { packages: null, source: 'fallback', error: error.message };
    }

    if (!data || data.length === 0) {
      return { packages: null, source: 'empty', error: null };
    }

    return {
      packages: data.map(mapPackageRow),
      source: 'supabase',
      error: null,
    };
  } catch (err) {
    console.warn('Supabase tour_packages network error:', err);
    return {
      packages: null,
      source: 'fallback',
      error: err?.message || 'Network error while fetching packages',
    };
  }
}

/**
 * Save a tour booking/reservation into Supabase `tour_bookings`.
 */
export async function saveTourBooking(booking) {
  if (!supabase) {
    return { savedToDb: false, error: 'Supabase not configured' };
  }

  const payload = {
    booking_ref: booking.id,
    booking_mode: booking.mode,
    package_title: booking.title,
    destination_name: booking.destinationName,
    state: booking.state,
    pickup_city: booking.pickupCity,
    check_in: booking.checkIn,
    check_out: booking.checkOut,
    adults: Number(booking.adults) || 1,
    children: Number(booking.children) || 0,
    stay_tier: booking.stayTier,
    grand_total: Number(booking.grandTotal) || 0,
    paid_amount: Number(booking.paidAmount) || 0,
    payment_status: booking.paymentStatus,
    traveler_name: (booking.traveler?.name || '').trim(),
    traveler_phone: (booking.traveler?.phone || '').trim(),
    traveler_email: (booking.traveler?.email || '').trim(),
    traveler_city: (booking.traveler?.city || '').trim(),
    special_notes: (booking.traveler?.notes || '').trim(),
  };

  try {
    const { data, error } = await supabase
      .from('tour_bookings')
      .insert([payload])
      .select()
      .single();

    if (error) {
      console.error('Supabase tour_bookings insert error:', error.message);
      return { savedToDb: false, error: error.message };
    }

    return { savedToDb: true, data: mapBookingRow(data), error: null };
  } catch (err) {
    console.error('Supabase tour_bookings network error:', err);
    return {
      savedToDb: false,
      error: err?.message || 'Network error while saving booking',
    };
  }
}

/**
 * Fetch bookings belonging to a signed-in traveler (matching email or phone).
 */
export async function fetchTravelerBookings({ email, phone }) {
  const cleanEmail = email?.trim() || '';
  const cleanPhone = phone?.trim() || '';
  if (!supabase || (!cleanEmail && !cleanPhone)) {
    return { bookings: [], error: null };
  }

  try {
    let query = supabase
      .from('tour_bookings')
      .select('*')
      .order('created_at', { ascending: false });

    const safeEmail = cleanEmail.replace(/"/g, '');
    const safePhone = cleanPhone.replace(/"/g, '');

    if (safeEmail && safePhone) {
      query = query.or(
        `traveler_email.ilike."${safeEmail}",traveler_phone.eq."${safePhone}"`
      );
    } else if (safeEmail) {
      query = query.ilike('traveler_email', safeEmail);
    } else if (safePhone) {
      query = query.eq('traveler_phone', safePhone);
    }

    const { data, error } = await query;
    if (error) {
      console.warn('Supabase tour_bookings fetch error:', error.message);
      return { bookings: [], error: error.message };
    }

    return { bookings: (data || []).map(mapBookingRow), error: null };
  } catch (err) {
    console.warn('Supabase tour_bookings network error:', err);
    return {
      bookings: [],
      error: err?.message || 'Network error while fetching bookings',
    };
  }
}

/**
 * Mark a booking as Cancelled in Supabase `tour_bookings`.
 */
export async function cancelTourBooking(bookingRef) {
  if (!supabase) return { updated: false, error: 'Supabase not configured' };

  try {
    const { error } = await supabase
      .from('tour_bookings')
      .update({ payment_status: 'Cancelled' })
      .eq('booking_ref', bookingRef);

    if (error) {
      console.warn('Supabase tour_bookings cancel error:', error.message);
      return { updated: false, error: error.message };
    }
    return { updated: true, error: null };
  } catch (err) {
    console.warn('Supabase tour_bookings cancel network error:', err);
    return {
      updated: false,
      error: err?.message || 'Network error while cancelling booking',
    };
  }
}

/**
 * Save a custom Himachal/Uttarakhand trip inquiry into Supabase `trip_inquiries`.
 */
export async function saveTripInquiry(inquiry) {
  if (!supabase) {
    return { savedToDb: false, error: 'Supabase not configured' };
  }

  const payload = {
    full_name: (inquiry.name || '').trim(),
    phone: (inquiry.phone || '').trim(),
    preferred_region: inquiry.region || 'Himachal Pradesh',
    group_size: inquiry.travelers || '2–4 Travelers',
    message: (inquiry.message || '').trim(),
  };

  try {
    const { data, error } = await supabase
      .from('trip_inquiries')
      .insert([payload])
      .select()
      .single();

    if (error) {
      console.error('Supabase trip_inquiries insert error:', error.message);
      return { savedToDb: false, error: error.message };
    }

    return { savedToDb: true, data, error: null };
  } catch (err) {
    console.error('Supabase trip_inquiries network error:', err);
    return {
      savedToDb: false,
      error: err?.message || 'Network error while submitting inquiry',
    };
  }
}
