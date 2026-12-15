import { createClient } from '@supabase/supabase-js';

function cleanEnvValue(value) {
  if (typeof value !== 'string') return '';
  return value.trim().replace(/^['"]|['"]$/g, '');
}

const rawSupabaseUrl = cleanEnvValue(import.meta.env.VITE_SUPABASE_URL).replace(
  /\/+$/,
  ''
);
const supabaseKey = cleanEnvValue(
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

let supabaseUrl = '';
let supabaseHost = '';
let configError = '';

if (!rawSupabaseUrl || !supabaseKey) {
  configError =
    'Supabase credentials missing. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.';
  console.warn(configError);
} else {
  try {
    const parsed = new URL(rawSupabaseUrl);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      throw new Error('Invalid URL protocol');
    }
    supabaseUrl = parsed.origin;
    supabaseHost = parsed.host;
  } catch {
    configError = `Invalid VITE_SUPABASE_URL format ("${rawSupabaseUrl}"). Must start with https://`;
    console.error(configError);
  }
}

export const supabase =
  supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

function formatSupabaseError(errOrMessage) {
  const msg =
    typeof errOrMessage === 'string'
      ? errOrMessage
      : errOrMessage?.message || 'Unknown Supabase error';

  if (
    msg.toLowerCase().includes('failed to fetch') ||
    msg.toLowerCase().includes('fetch failed') ||
    msg.toLowerCase().includes('networkerror')
  ) {
    return `Could not reach Supabase host (${supabaseHost || 'unconfigured'}). Check VITE_SUPABASE_URL spelling in Vercel / .env.local and your internet connection.`;
  }
  return msg;
}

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
    return {
      packages: null,
      source: 'fallback',
      error: configError || 'Supabase not configured',
    };
  }

  try {
    const { data, error } = await supabase
      .from('tour_packages')
      .select('*')
      .order('sort_order', { ascending: true });

    if (error) {
      const formatted = formatSupabaseError(error);
      console.warn('Supabase tour_packages fetch error:', formatted);
      return { packages: null, source: 'fallback', error: formatted };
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
    const formatted = formatSupabaseError(err);
    console.warn('Supabase tour_packages network error:', formatted);
    return {
      packages: null,
      source: 'fallback',
      error: formatted,
    };
  }
}

/**
 * Save a tour booking/reservation into Supabase `tour_bookings`.
 */
export async function saveTourBooking(booking) {
  if (!supabase) {
    return { savedToDb: false, error: configError || 'Supabase not configured' };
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
      const formatted = formatSupabaseError(error);
      console.error('Supabase tour_bookings insert error:', formatted);
      return { savedToDb: false, error: formatted };
    }

    return { savedToDb: true, data: mapBookingRow(data), error: null };
  } catch (err) {
    const formatted = formatSupabaseError(err);
    console.error('Supabase tour_bookings network error:', formatted);
    return {
      savedToDb: false,
      error: formatted,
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
    return { bookings: [], error: configError || null };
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
      const formatted = formatSupabaseError(error);
      console.warn('Supabase tour_bookings fetch error:', formatted);
      return { bookings: [], error: formatted };
    }

    return { bookings: (data || []).map(mapBookingRow), error: null };
  } catch (err) {
    const formatted = formatSupabaseError(err);
    console.warn('Supabase tour_bookings network error:', formatted);
    return {
      bookings: [],
      error: formatted,
    };
  }
}

/**
 * Mark a booking as Cancelled in Supabase `tour_bookings`.
 */
export async function cancelTourBooking(bookingRef) {
  if (!supabase) {
    return { updated: false, error: configError || 'Supabase not configured' };
  }

  try {
    const { error } = await supabase
      .from('tour_bookings')
      .update({ payment_status: 'Cancelled' })
      .eq('booking_ref', bookingRef);

    if (error) {
      const formatted = formatSupabaseError(error);
      console.warn('Supabase tour_bookings cancel error:', formatted);
      return { updated: false, error: formatted };
    }
    return { updated: true, error: null };
  } catch (err) {
    const formatted = formatSupabaseError(err);
    console.warn('Supabase tour_bookings cancel network error:', formatted);
    return {
      updated: false,
      error: formatted,
    };
  }
}

/**
 * Save a custom Himachal/Uttarakhand trip inquiry into Supabase `trip_inquiries`.
 */
export async function saveTripInquiry(inquiry) {
  if (!supabase) {
    return { savedToDb: false, error: configError || 'Supabase not configured' };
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
      const formatted = formatSupabaseError(error);
      console.error('Supabase trip_inquiries insert error:', formatted);
      return { savedToDb: false, error: formatted };
    }

    return { savedToDb: true, data, error: null };
  } catch (err) {
    const formatted = formatSupabaseError(err);
    console.error('Supabase trip_inquiries network error:', formatted);
    return {
      savedToDb: false,
      error: formatted,
    };
  }
}
