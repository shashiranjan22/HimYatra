import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import EditorialIntro from './components/EditorialIntro';
import DestinationBento from './components/DestinationBento';
import PackagesSection from './components/PackagesSection';
import TestimonialsAndContact from './components/TestimonialsAndContact';
import DestinationModal from './components/DestinationModal';
import PackageDetailModal from './components/PackageDetailModal';
import BookingModal from './components/BookingModal';
import AuthAndBookingsModal from './components/AuthAndBookingsModal';
import { PACKAGES } from './data/travelData';
import {
  fetchTourPackages,
  saveTourBooking,
  fetchTravelerBookings,
  cancelTourBooking,
} from './supabaseClient';

const STORAGE_BOOKINGS_KEY = 'himyatra_bookings_v1';
const STORAGE_USER_KEY = 'himyatra_user_v1';

export default function App() {
  const [packages, setPackages] = useState(PACKAGES);
  const [packagesSource, setPackagesSource] = useState('loading');
  const [selectedState, setSelectedState] = useState('All');
  const [selectedCategory, setSelectedCategory] = useState('All Types');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeDestinationFilter, setActiveDestinationFilter] = useState(null);

  // Modals state
  const [activeDestinationModal, setActiveDestinationModal] = useState(null);
  const [activePackageModal, setActivePackageModal] = useState(null);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookingInitialData, setBookingInitialData] = useState(null);
  const [authModalMode, setAuthModalMode] = useState(null); // 'auth' | 'bookings' | null

  // Persisted user & bookings
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_USER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [bookings, setBookings] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_BOOKINGS_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_BOOKINGS_KEY, JSON.stringify(bookings));
    } catch {
      // ignore storage quota errors
    }
  }, [bookings]);

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(STORAGE_USER_KEY);
      }
    } catch {
      // ignore
    }
  }, [user]);

  useEffect(() => {
    let active = true;
    fetchTourPackages().then(({ packages: remotePackages, source }) => {
      if (!active) return;
      if (remotePackages && remotePackages.length > 0) {
        setPackages(remotePackages);
      }
      setPackagesSource(source);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!user?.email && !user?.phone) return;
    let active = true;
    fetchTravelerBookings({ email: user.email, phone: user.phone }).then(
      ({ bookings: remoteBookings }) => {
        if (!active || !remoteBookings || remoteBookings.length === 0) return;
        setBookings((prev) => {
          const map = new Map();
          [...remoteBookings, ...prev].forEach((b) => {
            if (!map.has(b.id)) map.set(b.id, b);
          });
          return Array.from(map.values());
        });
      }
    );
    return () => {
      active = false;
    };
  }, [user]);

  const scrollToPackages = () => {
    const el = document.getElementById('packages');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleHeroReserve = (heroData) => {
    setBookingInitialData(heroData);
    setBookingModalOpen(true);
  };

  const handleBookPackage = (pkg) => {
    setBookingInitialData({
      mode: 'tour',
      destinationId: pkg.destinationId,
      packageId: pkg.id,
      guests: 2,
    });
    setBookingModalOpen(true);
  };

  const handleBookDestination = (destinationId, packageId) => {
    setBookingInitialData({
      mode: 'tour',
      destinationId,
      packageId,
      guests: 2,
    });
    setBookingModalOpen(true);
  };

  const handleFilterToPackages = (destination) => {
    setSelectedState(destination.state);
    setSelectedCategory('All Types');
    setSearchQuery('');
    setActiveDestinationFilter(destination);
    setTimeout(scrollToPackages, 100);
  };

  const handleQuickSelectState = (stateName) => {
    setSelectedState(stateName);
    setSelectedCategory('All Types');
    setActiveDestinationFilter(null);
    setSearchQuery('');
    setTimeout(scrollToPackages, 100);
  };

  const handleConfirmBooking = async (newBooking) => {
    const result = await saveTourBooking(newBooking);
    const savedBooking = {
      ...newBooking,
      savedToDb: result.savedToDb,
      dbError: result.error || null,
    };
    setBookings((prev) => [savedBooking, ...prev]);
    return result;
  };

  const handleCancelBooking = async (bookingId) => {
    const result = await cancelTourBooking(bookingId);
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId ? { ...b, paymentStatus: 'Cancelled' } : b
      )
    );
    return result;
  };

  return (
    <div className="min-h-screen bg-white text-neutral-900">
      <Navbar
        user={user}
        bookingsCount={bookings.length}
        onOpenAuth={() => setAuthModalMode('auth')}
        onOpenBookings={() => setAuthModalMode('bookings')}
      />

      <main>
        <HeroSection
          onReserve={handleHeroReserve}
          onTakeTour={scrollToPackages}
        />

        <EditorialIntro />

        <DestinationBento
          onSelectDestination={(dest) => setActiveDestinationModal(dest)}
        />

        <PackagesSection
          packages={packages}
          packagesSource={packagesSource}
          selectedState={selectedState}
          onChangeState={setSelectedState}
          selectedCategory={selectedCategory}
          onChangeCategory={setSelectedCategory}
          searchQuery={searchQuery}
          onChangeSearch={setSearchQuery}
          activeDestinationFilter={activeDestinationFilter}
          onClearDestinationFilter={() => setActiveDestinationFilter(null)}
          onViewItinerary={(pkg) => setActivePackageModal(pkg)}
          onBookPackage={handleBookPackage}
        />

        <TestimonialsAndContact onQuickSelectState={handleQuickSelectState} />
      </main>

      {/* Modals */}
      <DestinationModal
        destination={activeDestinationModal}
        packages={packages}
        onClose={() => setActiveDestinationModal(null)}
        onBookDestination={handleBookDestination}
        onSelectPackage={(pkg) => setActivePackageModal(pkg)}
        onFilterToPackages={handleFilterToPackages}
      />

      <PackageDetailModal
        pkg={activePackageModal}
        onClose={() => setActivePackageModal(null)}
        onBook={handleBookPackage}
      />

      <BookingModal
        isOpen={bookingModalOpen}
        packages={packages}
        initialData={bookingInitialData}
        user={user}
        onClose={() => setBookingModalOpen(false)}
        onConfirmBooking={handleConfirmBooking}
      />

      <AuthAndBookingsModal
        mode={authModalMode}
        user={user}
        bookings={bookings}
        onClose={() => setAuthModalMode(null)}
        onSignIn={(userData) => setUser(userData)}
        onSignOut={() => setUser(null)}
        onCancelBooking={handleCancelBooking}
        onStartNewBooking={scrollToPackages}
      />
    </div>
  );
}
