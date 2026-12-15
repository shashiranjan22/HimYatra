-- Run this complete script in your Supabase Dashboard -> SQL Editor
-- Project: HimYatra (Himachal Pradesh & Uttarakhand Tours)
-- Safe to re-run: idempotent grants, policies, and package seed data.

-- 1. Tour Packages Table
create table if not exists public.tour_packages (
  id text primary key,
  title text not null,
  destination_id text not null,
  destination_label text not null,
  state text not null check (state in ('Himachal Pradesh', 'Uttarakhand')),
  category text not null,
  duration text not null,
  nights integer not null default 3,
  price_per_person integer not null,
  original_price integer not null,
  rating numeric(3,2) default 4.9,
  reviews_count integer default 100,
  pickup_hubs jsonb default '[]'::jsonb,
  route jsonb default '[]'::jsonb,
  image_url text not null,
  best_for text,
  highlights jsonb default '[]'::jsonb,
  inclusions jsonb default '[]'::jsonb,
  exclusions jsonb default '[]'::jsonb,
  itinerary jsonb default '[]'::jsonb,
  sort_order integer default 1,
  created_at timestamptz default now()
);

-- 2. Tour Bookings / Reservations Table
create table if not exists public.tour_bookings (
  id uuid primary key default gen_random_uuid(),
  booking_ref text not null unique,
  booking_mode text not null,
  package_title text not null,
  destination_name text not null,
  state text not null,
  pickup_city text not null,
  check_in date not null,
  check_out date not null,
  adults integer not null default 2,
  children integer not null default 0,
  stay_tier text not null,
  grand_total integer not null,
  paid_amount integer not null,
  payment_status text not null,
  traveler_name text not null,
  traveler_phone text not null,
  traveler_email text not null,
  traveler_city text,
  special_notes text,
  created_at timestamptz default now()
);

-- 3. Custom Trip Inquiries Table
create table if not exists public.trip_inquiries (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text not null,
  preferred_region text not null,
  group_size text not null,
  message text,
  status text default 'new',
  created_at timestamptz default now()
);

-- 4. Grant table & schema privileges to anon and authenticated roles
-- (Required by Supabase when using publishable/anon keys)
grant usage on schema public to anon, authenticated;
grant select on public.tour_packages to anon, authenticated;
grant select, insert, update on public.tour_bookings to anon, authenticated;
grant select, insert on public.trip_inquiries to anon, authenticated;

-- 5. Enable Row Level Security (RLS)
alter table public.tour_packages enable row level security;
alter table public.tour_bookings enable row level security;
alter table public.trip_inquiries enable row level security;

-- 6. Idempotent RLS Policies
drop policy if exists "Allow public read tour_packages" on public.tour_packages;
create policy "Allow public read tour_packages"
  on public.tour_packages for select
  to anon, authenticated
  using (true);

drop policy if exists "Allow public insert tour_bookings" on public.tour_bookings;
create policy "Allow public insert tour_bookings"
  on public.tour_bookings for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Allow public read tour_bookings" on public.tour_bookings;
create policy "Allow public read tour_bookings"
  on public.tour_bookings for select
  to anon, authenticated
  using (true);

drop policy if exists "Allow public update tour_bookings" on public.tour_bookings;
create policy "Allow public update tour_bookings"
  on public.tour_bookings for update
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "Allow public insert trip_inquiries" on public.trip_inquiries;
create policy "Allow public insert trip_inquiries"
  on public.trip_inquiries for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Allow public read trip_inquiries" on public.trip_inquiries;
create policy "Allow public read trip_inquiries"
  on public.trip_inquiries for select
  to anon, authenticated
  using (true);

-- 7. Seed Himachal Pradesh & Uttarakhand Tour Packages
insert into public.tour_packages (
  id, title, destination_id, destination_label, state, category, duration, nights,
  price_per_person, original_price, rating, reviews_count, pickup_hubs, route,
  image_url, best_for, highlights, inclusions, exclusions, itinerary, sort_order
) values
(
  'pkg-manali-couples',
  'Manali, Solang & Sissu Winter Escape',
  'manali-solang',
  'Manali & Solang Valley',
  'Himachal Pradesh',
  'Honeymoon & Couple',
  '4 Nights / 5 Days',
  4,
  11499,
  13999,
  4.90,
  184,
  '["New Delhi (Majnu Ka Tilla / RK Ashram)", "Chandigarh Airport / Railway Station", "Shimla"]'::jsonb,
  '["Delhi", "Manali", "Solang Valley", "Atal Tunnel", "Sissu", "Kullu"]'::jsonb,
  '/images/dest-manali.jpg',
  'Couples, First-time Snow Seekers & Families',
  '["Private Dzire / Ertiga for local Manali & Atal Tunnel sightseeing", "Boutique wooden chalet stay with valley-view balcony", "Candlelight dinner & flower-bed decoration option for couples", "Guided visit to Hadimba Temple, Vashisht Hot Springs & Sissu Waterfall"]'::jsonb,
  '["AC Volvo Semi-Sleeper Delhi–Manali–Delhi (or Private Cab upgrade)", "4 Nights in 3-star/4-star boutique Himalayan resort", "Daily Breakfast & Dinner (MAP Meal Plan)", "Full-day Solang Valley, Atal Tunnel & Sissu private cab", "All Himachal green tax, toll & parking charges"]'::jsonb,
  '["Rohtang Pass permit & Union cab charges (seasonal)", "Adventure activities (Paragliding, Skiing, ATV)", "Lunch & personal shopping expenses"]'::jsonb,
  '[{"day":"Day 1","title":"Overnight Volvo from Delhi / Chandigarh Pickup to Manali","details":"Board your evening AC Volvo from Delhi (or morning private cab from Chandigarh). Enjoy scenic Beas river vistas arriving in Manali by morning."},{"day":"Day 2","title":"Manali Local Sightseeing & Old Manali Cafes","details":"Check into your riverside/pine-view hotel. Visit Hadimba Devi Temple, Van Vihar cedar forest, Tibetan Monastery, and unwind along Old Manali bridge."},{"day":"Day 3","title":"Solang Valley, Atal Tunnel & Sissu Waterfall","details":"Drive past Solang snow slopes through the 9.02 km Atal Tunnel into Lahaul Valley. Explore Sissu Lake & Waterfall with optional skiing or ATV rides."},{"day":"Day 4","title":"Kullu Rafting, Naggar Castle & Shawl Heritage","details":"Head towards Kullu for optional Beas River rafting, explore historic Naggar Castle and Roerich Art Gallery, and pick up authentic Kullu woolens."},{"day":"Day 5","title":"Morning Leisure & Departure","details":"Enjoy a warm Himachali breakfast overlooking the peaks, stroll Mall Road for souvenirs, and board your return coach or cab."}]'::jsonb,
  1
),
(
  'pkg-spiti-expedition',
  'Complete Spiti Valley & Chandratal Circuit',
  'spiti-valley',
  'Spiti Valley & Kaza',
  'Himachal Pradesh',
  'Adventure & Trekking',
  '6 Nights / 7 Days',
  6,
  18499,
  21999,
  4.95,
  142,
  '["Chandigarh", "Shimla", "New Delhi"]'::jsonb,
  '["Shimla", "Kalpa", "Tabo", "Kaza", "Key Monastery", "Chandratal", "Manali"]'::jsonb,
  '/images/hero-himalayas.jpg',
  'Adventure Travelers, Photographers & Small Groups',
  '["Full Shimla-to-Manali circuit for gradual altitude acclimatization", "Visit Key Monastery, Hikkim (world’s highest post office) & Langza Buddha", "Swiss-tent camping near Chandratal Moon Lake under Milky Way skies", "Experienced Spiti local captain + oxygen cylinder backup in vehicle"]'::jsonb,
  '["Innova Crysta / Tempo Traveller for the full Shimla–Spiti–Manali loop", "5 Nights homestays & boutique hotels + 1 Night Chandratal camp", "Breakfast & Dinner on all days including authentic Spitian cuisine", "Inner Line & Rohtang/Kunzum travel permits arranged"]'::jsonb,
  '["Personal trekking gear & high-altitude medications", "Monastery camera fees & lunches en route"]'::jsonb,
  '[{"day":"Day 1","title":"Shimla to Sangla / Chitkul (Baspa Valley)","details":"Drive along the Hindustan–Tibet highway through Narkanda to India’s last village Chitkul."},{"day":"Day 2","title":"Chitkul to Nako & Tabo via Khab Sangam","details":"Witness the confluence of Spiti & Sutlej rivers, Nako Lake, and 1,000-year-old Tabo Monastery."},{"day":"Day 3","title":"Tabo to Dhankar & Kaza","details":"Explore dramatic cliffside Dhankar Monastery and Pin Valley before settling into Kaza."},{"day":"Day 4","title":"Key Monastery, Kibber, Chicham Bridge & Langza","details":"Cross Asia’s highest suspension bridge at Chicham, mail postcards from Hikkim, and spot fossils at Langza."},{"day":"Day 5","title":"Kaza to Chandratal Lake via Kunzum Pass","details":"Cross 4,551 m Kunzum La to reach the turquoise crescent of Chandratal Lake for sunset."},{"day":"Day 6","title":"Chandratal to Manali via Atal Tunnel","details":"Drive across the Chandra river bed through Gramphu and Atal Tunnel to Manali."},{"day":"Day 7","title":"Manali to Chandigarh / Delhi Drop","details":"Morning relaxation in Manali followed by drop to Chandigarh or overnight Volvo to Delhi."}]'::jsonb,
  2
),
(
  'pkg-shimla-family',
  'Shimla, Kufri & Mashobra Family Retreat',
  'shimla-kufri',
  'Shimla & Narkanda',
  'Himachal Pradesh',
  'Family & Leisure',
  '3 Nights / 4 Days',
  3,
  8999,
  10999,
  4.84,
  215,
  '["Kalka Railway Station", "Chandigarh Airport", "New Delhi"]'::jsonb,
  '["Chandigarh / Kalka", "Shimla", "Kufri", "Mashobra", "Narkanda"]'::jsonb,
  '/images/dest-shimla.jpg',
  'Families with Kids & Parents, Weekend Getaways',
  '["UNESCO Heritage Kalka–Shimla Toy Train ride option included", "Peaceful cedar-forest resort away from city traffic in Mashobra/Shimla", "Easy sightseeing at Kufri Fun Campus, Jakhoo Ropeway & The Ridge", "Senior-friendly pace with dedicated private sedan or SUV"]'::jsonb,
  '["Private AC Sedan / Innova from Chandigarh or Kalka", "3 Nights Heritage or Cedar-View Hotel Stay", "Daily Breakfast & Dinner", "Shimla, Kufri, Mashobra & Naldehra guided sightseeing"]'::jsonb,
  '["Toy train ticket surcharge (booked on request)", "Jakhoo ropeway & pony rides at Kufri"]'::jsonb,
  '[{"day":"Day 1","title":"Chandigarh / Kalka to Shimla Ridge Walk","details":"Scenic hill ascent with optional Timber Trail stop. Evening stroll along Mall Road & Lakkar Bazaar."},{"day":"Day 2","title":"Kufri Snow Park, Green Valley & Jakhoo Temple","details":"Visit Himalayan Nature Park in Kufri, panoramic Mahasu Peak, and take the cable car to Jakhoo."},{"day":"Day 3","title":"Mashobra Pine Walk & Naldehra Golf Glade","details":"Spend a tranquil day amidst centuries-old deodars in Mashobra and Naldehra’s rolling meadows."},{"day":"Day 4","title":"Viceregal Lodge & Return Drop","details":"Tour the historic Indian Institute of Advanced Study before your comfortable drive down to Chandigarh."}]'::jsonb,
  3
),
(
  'pkg-rishikesh-auli',
  'Rishikesh Rafting, Chopta & Auli Snow Trail',
  'rishikesh-haridwar',
  'Rishikesh & Auli',
  'Uttarakhand',
  'Adventure & Trekking',
  '5 Nights / 6 Days',
  5,
  13999,
  16499,
  4.91,
  198,
  '["New Delhi", "Haridwar", "Dehradun Airport"]'::jsonb,
  '["Delhi", "Rishikesh", "Chopta", "Tungnath", "Auli", "Devprayag"]'::jsonb,
  '/images/dest-rishikesh.jpg',
  'Friends Groups, Trek Lovers & Mountain Explorers',
  '["Grade III+ 16 km Shivpuri–Rishikesh Ganga River Rafting", "Trek to Tungnath (world’s highest Shiva temple) & Chandrashila summit", "Auli Cable Car over alpine oak forests facing Nanda Devi peak", "Evening Ganga Aarti experience at Triveni / Parmarth Niketan"]'::jsonb,
  '["Tempo Traveller / Private SUV from Delhi or Dehradun", "5 Nights stays (Rishikesh riverside camp + Chopta swiss camp + Joshimath/Auli lodge)", "Daily Breakfast & Dinner + Bonfire evening", "16 km River Rafting with certified guides & safety gear"]'::jsonb,
  '["Auli Gondola / Chairlift tickets (approx. ₹1,000)", "Bungee jumping or zipline add-ons in Rishikesh"]'::jsonb,
  '[{"day":"Day 1","title":"Delhi to Rishikesh — Ganga Aarti & Camp Bonfire","details":"Arrive in Rishikesh, cross Ram Jhula, attend twilight Ganga Aarti, and dine by the bonfire."},{"day":"Day 2","title":"Ganga Rafting & Drive to Chopta via Devprayag","details":"Morning 16 km rafting adventure, then drive past the Alaknanda–Bhagirathi confluence at Devprayag."},{"day":"Day 3","title":"Tungnath & Chandrashila Sunrise Trek","details":"3.5 km scenic stone-paved trek through rhododendron forests to Tungnath and 360° Himalayan views."},{"day":"Day 4","title":"Chopta to Auli Ropeway & Alpine Meadows","details":"Ride Asia’s longest gondola from Joshimath to Auli Bugyal and Auli Artificial Lake."},{"day":"Day 5","title":"Auli Snow Activities & Return to Rishikesh/Srinagar","details":"Morning ski slopes or Gurson Bugyal meadow walk before descending along the Alaknanda valley."},{"day":"Day 6","title":"Haridwar Darshan & Drop to Delhi","details":"Brief stop at Har Ki Pauri in Haridwar and comfortable evening arrival in Delhi."}]'::jsonb,
  4
),
(
  'pkg-nainital-corbett',
  'Nainital Lakes, Bhimtal & Jim Corbett Safari',
  'nainital-corbett',
  'Nainital & Jim Corbett',
  'Uttarakhand',
  'Family & Leisure',
  '4 Nights / 5 Days',
  4,
  10999,
  12999,
  4.86,
  167,
  '["New Delhi", "Kathgodam Railway Station", "Dehradun"]'::jsonb,
  '["Delhi", "Nainital", "Bhimtal", "Sattal", "Jim Corbett"]'::jsonb,
  '/images/dest-nainital.jpg',
  'Families, Wildlife Enthusiasts & Senior Citizens',
  '["Private Lake Tour covering Naini Lake, Bhimtal, Sattal & Naukuchiatal", "Confirmed Morning Gypsy Safari in Jim Corbett (Bijrani / Jhirna Zone)", "Nature resort stay in Corbett with swimming pool & Kumaoni dining", "Tiffin Top, Kainchi Dham Neem Karoli Baba Ashram & Cave Garden"]'::jsonb,
  '["Private AC Cab from Delhi / Kathgodam for entire trip", "2 Nights Nainital Lake-view Hotel + 2 Nights Corbett Jungle Resort", "Daily Breakfast & Dinner", "1 Morning 4x4 Jeep Safari in Jim Corbett with forest permit"]'::jsonb,
  '["Naini Lake boating & Naina Peak cable car tickets", "Camera charges inside Corbett National Park"]'::jsonb,
  '[{"day":"Day 1","title":"Delhi / Kathgodam to Nainital","details":"Arrive in the Lake District of India. Evening boat ride on Naini Lake and stroll along The Mall."},{"day":"Day 2","title":"Kainchi Dham, Bhimtal & Sattal Lake Tour","details":"Morning blessings at Neem Karoli Baba’s Kainchi Dham followed by tranquil lakeside stops."},{"day":"Day 3","title":"Nainital to Jim Corbett National Park","details":"Descend through Kaladhungi forest to Corbett. Enjoy Corbett Museum, Garjia Temple & riverside resort."},{"day":"Day 4","title":"Early Morning Open-Jeep Tiger Safari","details":"Venture into Sal forests at dawn with a naturalist guide to spot Bengal tigers, elephants, and deer."},{"day":"Day 5","title":"Relaxed Breakfast & Return to Delhi","details":"Enjoy resort amenities and depart comfortably for Delhi or Kathgodam."}]'::jsonb,
  5
),
(
  'pkg-kedarnath-dodham',
  'Kedarnath & Badrinath Do Dham Yatra',
  'kedarnath-badrinath',
  'Kedarnath & Badrinath',
  'Uttarakhand',
  'Spiritual & Pilgrimage',
  '5 Nights / 6 Days',
  5,
  16999,
  19500,
  4.94,
  263,
  '["Haridwar", "Dehradun Airport", "New Delhi"]'::jsonb,
  '["Haridwar", "Guptkashi", "Sonprayag", "Kedarnath", "Badrinath", "Rishikesh"]'::jsonb,
  '/images/story-lake.jpg',
  'Families, Devotees & Small Spiritual Groups',
  '["Complete Uttarakhand Char Dham Yatra E-Pass registration assistance", "Clean, heated rooms near Guptkashi, Kedarnath base & Badrinath", "Visit Mana (India’s First Village), Vyas Gufa & Panch Prayag confluences", "Optional helicopter/pony booking coordination from Phata or Sirsi"]'::jsonb,
  '["Mountain-certified Innova / Tempo Traveller from Haridwar or Delhi", "5 Nights clean mountain hotels & dharamshala/cottage stays", "Pure Vegetarian Satvik Breakfast & Dinner", "24/7 dedicated Yatra coordinator on WhatsApp & phone"]'::jsonb,
  '["Kedarnath helicopter shuttle / Palki / Pony charges", "VIP Darshan tickets if opted on-site"]'::jsonb,
  '[{"day":"Day 1","title":"Haridwar to Guptkashi via Devprayag & Rudraprayag","details":"Drive along sacred river confluences and check into your comfortable Guptkashi mountain hotel."},{"day":"Day 2","title":"Sonprayag to Kedarnath Dham Trek / Heli","details":"Early shuttle to Gaurikund followed by the 16 km trek (or pre-booked heli). Evening Kedarnath Aarti."},{"day":"Day 3","title":"Morning Darshan & Return to Guptkashi","details":"Attend early morning darshan & Bhairavnath temple visit, then descend to rest in Guptkashi."},{"day":"Day 4","title":"Guptkashi to Badrinath via Joshimath","details":"Drive past Narsingh Temple to Badrinath. Take a dip in Tapt Kund before evening Darshan."},{"day":"Day 5","title":"Mana Village & Return to Rudraprayag / Srinagar","details":"Explore Mana Village, Bhim Pul, and Saraswati River origin before beginning your return drive."},{"day":"Day 6","title":"Rishikesh Drop / Haridwar Departure","details":"Drop at Haridwar Railway Station or Dehradun Airport with blessings and memories."}]'::jsonb,
  6
),
(
  'pkg-kasol-tosh-biker',
  'Kasol, Tosh & Manali Himalayan Road Trip',
  'kasol-tosh',
  'Kasol & Parvati Valley',
  'Himachal Pradesh',
  'Bike & Road Trip',
  '5 Nights / 6 Days',
  5,
  14999,
  17499,
  4.88,
  129,
  '["Chandigarh", "Bhuntar / Kullu", "New Delhi (Volvo + Bike)"]'::jsonb,
  '["Bhuntar", "Kasol", "Manikaran", "Tosh", "Manali", "Atal Tunnel"]'::jsonb,
  '/images/dest-manali.jpg',
  'Solo Travelers, Friends & Himalayan Riders',
  '["Royal Enfield Himalayan 450 / 411 rental option with backup mechanic", "Riverside dome/glamping stay in Kasol & mountain wood-house in Tosh", "Ride across Atal Tunnel to Sissu & Tirthan/Jibhi extensions available", "Live acoustic bonfire evenings along the Parvati River"]'::jsonb,
  '["Royal Enfield Himalayan (or shared SUV seat) + riding helmet & knee guards", "5 Nights boutique riverside camps & mountain cottages", "Breakfast & Dinner + Mechanic & support car for groups of 6+", "Fuel & permits for local circuit included in Rider Pro plan"]'::jsonb,
  '["Refundable bike security deposit (₹5,000)", "Personal riding jacket & gloves (available on rent)"]'::jsonb,
  '[{"day":"Day 1","title":"Arrival in Kasol & Bike Briefing","details":"Collect bikes at Bhuntar/Kasol, test ride through Chalal pine trails, and unwind at riverside cafes."},{"day":"Day 2","title":"Manikaran Sahib & Ride to Tosh Village","details":"Seek blessings at Manikaran hot springs and ride steep switchbacks up to snow-framed Tosh."},{"day":"Day 3","title":"Tosh to Manali via Kullu Valley","details":"Scenic highway ride along the Beas River into Old Manali’s vibrant mountain streets."},{"day":"Day 4","title":"Atal Tunnel, Sissu & Koksar High-Altitude Ride","details":"Cruise through Lahaul’s dramatic valley walls and glacier waterfalls."},{"day":"Day 5","title":"Sethon Hampta Viewpoint & Bonfire Finale","details":"Short twisty ride up to Sethan Igloo/snow point followed by farewell group dinner."},{"day":"Day 6","title":"Return Coach / Chandigarh Drop","details":"Hand over bikes and board your evening Volvo or cab back home."}]'::jsonb,
  7
),
(
  'pkg-dharamshala-dalhousie',
  'Dharamshala, McLeodGanj & Khajjiar Escape',
  'dharamshala-dalhousie',
  'Dharamshala & Dalhousie',
  'Himachal Pradesh',
  'Honeymoon & Couple',
  '4 Nights / 5 Days',
  4,
  11999,
  14499,
  4.87,
  151,
  '["Pathankot / Chakki Bank", "Chandigarh", "New Delhi"]'::jsonb,
  '["Pathankot", "Dharamshala", "McLeodGanj", "Khajjiar", "Dalhousie"]'::jsonb,
  '/images/dest-shimla.jpg',
  'Couples, Slow Travelers & Culture Lovers',
  '["Dhauladhar ridge sunset views from Naddi & McLeodGanj", "Walk through emerald Khajjiar meadows & Kalatop Wildlife Sanctuary", "Explore Kangra Tea Gardens, Dalai Lama Monastery & Bhagsunag Falls", "Optional Bir Billing Tandem Paragliding day extension"]'::jsonb,
  '["Private AC Cab from Pathankot / Chandigarh", "4 Nights handpicked hillside stays (2N McLeodGanj + 2N Dalhousie)", "Daily Breakfast & Dinner", "All transfers, driver allowance & sightseeing"]'::jsonb,
  '["Bir Billing paragliding & Khajjiar zorbing charges", "Personal expenses & lunches"]'::jsonb,
  '[{"day":"Day 1","title":"Pathankot / Chandigarh to Dharamshala","details":"Arrive amidst Kangra tea estates, visit Dharamshala Cricket Stadium & War Memorial."},{"day":"Day 2","title":"McLeodGanj, Bhagsu & Naddi Sunset Point","details":"Visit Namgyal Monastery, St. John in the Wilderness Church, and cozy Tibetan bakeries."},{"day":"Day 3","title":"Drive to Dalhousie & Panchpula","details":"Scenic mountain drive into Chamba valley. Evening walk along Subhash Baoli & Gandhi Chowk."},{"day":"Day 4","title":"Khajjiar Mini Switzerland & Kalatop Pines","details":"Spend a relaxed day on Khajjiar’s alpine meadow and towering cedar trails of Kalatop."},{"day":"Day 5","title":"Departure to Pathankot / Chandigarh","details":"Morning valley breakfast and drop for your onward train or flight."}]'::jsonb,
  8
)
on conflict (id) do update set
  title = excluded.title,
  destination_id = excluded.destination_id,
  destination_label = excluded.destination_label,
  state = excluded.state,
  category = excluded.category,
  duration = excluded.duration,
  nights = excluded.nights,
  price_per_person = excluded.price_per_person,
  original_price = excluded.original_price,
  rating = excluded.rating,
  reviews_count = excluded.reviews_count,
  pickup_hubs = excluded.pickup_hubs,
  route = excluded.route,
  image_url = excluded.image_url,
  best_for = excluded.best_for,
  highlights = excluded.highlights,
  inclusions = excluded.inclusions,
  exclusions = excluded.exclusions,
  itinerary = excluded.itinerary,
  sort_order = excluded.sort_order;
