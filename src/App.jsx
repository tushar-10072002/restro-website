import React, { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './sections/Navbar';
import Footer from './sections/Footer';
import HomePage from './pages/HomePage';
import MenuPage from './pages/MenuPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import MyBookingsPage from './pages/MyBookingsPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import ProtectedRoute from './components/ProtectedRoute';
import ReservationModal from './components/ReservationModal';
import ScrollToTop from './components/ScrollToTop';
import AiChatWidget from './components/AiChatWidget';

export default function App() {
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [selectedDish, setSelectedDish] = useState(null);

  const handleOpenBooking = (dish = null) => {
    setSelectedDish(dish);
    setIsBookingOpen(true);
  };

  const handleCloseBooking = () => {
    setIsBookingOpen(false);
    setSelectedDish(null);
  };

  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <div className="min-h-screen bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 font-sans selection:bg-[#FF6B00] selection:text-white flex flex-col justify-between transition-colors duration-200">
            {/* Accessibility Skip Link */}
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:rounded-full focus:bg-[#FF6B00] focus:text-white focus:font-bold focus:shadow-lg"
            >
              Skip to main content
            </a>

            <div>
              {/* Global Sticky Navbar */}
              <Navbar onOpenBooking={() => handleOpenBooking()} />

              {/* Application Routes */}
              <div id="main-content" tabIndex={-1} className="focus:outline-none">
                <Routes>
                  <Route path="/" element={<HomePage onOpenBooking={handleOpenBooking} />} />
                  <Route path="/menu" element={<MenuPage onSelectDish={(dish) => handleOpenBooking(dish)} />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route
                    path="/my-bookings"
                    element={
                      <ProtectedRoute>
                        <MyBookingsPage onOpenBooking={() => handleOpenBooking()} />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin"
                    element={
                      <ProtectedRoute requireAdmin>
                        <AdminDashboard />
                      </ProtectedRoute>
                    }
                  />
                </Routes>
              </div>
            </div>

            {/* Global Footer */}
            <Footer onOpenBooking={() => handleOpenBooking()} />

            {/* Interactive Reservation Booking Modal */}
            <ReservationModal
              isOpen={isBookingOpen}
              onClose={handleCloseBooking}
              preselectedDish={selectedDish}
            />

            {/* Floating Scroll To Top Button */}
            <ScrollToTop />

            {/* AI Dining Concierge Widget */}
            <AiChatWidget onOpenBooking={() => handleOpenBooking()} />
          </div>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
