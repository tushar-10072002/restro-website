import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar,
  Clock,
  Users,
  CheckCircle,
  AlertCircle,
  Loader2,
  CalendarDays,
  Plus,
  RefreshCw,
  UtensilsCrossed,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { bookingService } from '../services/api';
import Button from '../components/Button';

export default function MyBookingsPage({ onOpenBooking }) {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  // Reschedule Modal State
  const [reschedulingBooking, setReschedulingBooking] = useState(null);
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('19:00');
  const [rescheduleLoading, setRescheduleLoading] = useState(false);

  // Fetch User Bookings
  const loadBookings = async () => {
    setLoading(true);
    setActionError('');
    try {
      const data = await bookingService.getMyBookings();
      setBookings(data.bookings || []);
    } catch (err) {
      setActionError(err.message || 'Could not load your reservations.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  // Handle Cancellation
  const handleCancel = async (id, bookingCode) => {
    const confirmCancel = window.confirm(
      `Are you sure you want to cancel reservation ${bookingCode}?`
    );
    if (!confirmCancel) return;

    try {
      await bookingService.cancelBooking(id);
      setActionSuccess(`Reservation ${bookingCode} has been cancelled.`);
      loadBookings();
    } catch (err) {
      setActionError(err.message || 'Failed to cancel reservation.');
    }
  };

  // Open Reschedule Modal
  const openRescheduleModal = (booking) => {
    setReschedulingBooking(booking);
    setNewDate(booking.date);
    setNewTime(booking.time);
    setActionError('');
    setActionSuccess('');
  };

  // Submit Reschedule
  const handleRescheduleSubmit = async (e) => {
    e.preventDefault();
    if (!newDate || !newTime) return;

    setRescheduleLoading(true);
    setActionError('');

    try {
      await bookingService.rescheduleBooking(reschedulingBooking.id, {
        date: newDate,
        time: newTime,
      });
      setActionSuccess(`Reservation rescheduled to ${newDate} at ${newTime}.`);
      setReschedulingBooking(null);
      loadBookings();
    } catch (err) {
      setActionError(err.message || 'Could not reschedule reservation.');
    } finally {
      setRescheduleLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-28 pb-20 bg-zinc-50/50 dark:bg-zinc-950">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 pb-6 border-b border-zinc-200 dark:border-zinc-800">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-orange-100 dark:bg-orange-950/60 text-[#FF6B00] mb-2">
              <CalendarDays className="w-3.5 h-3.5" />
              Diner Dashboard
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-950 dark:text-zinc-50">
              My Reservations
            </h1>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
              Welcome back, <strong className="text-zinc-800 dark:text-zinc-200">{user?.name}</strong>. Manage your dining schedule and table requests.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="secondary"
              size="sm"
              icon={RefreshCw}
              onClick={loadBookings}
              className="text-xs font-semibold"
            >
              Refresh
            </Button>
            <Button
              variant="primary"
              size="md"
              icon={Plus}
              onClick={onOpenBooking}
              className="font-bold shadow-sm"
            >
              Book New Table
            </Button>
          </div>
        </div>

        {/* Action Alerts */}
        {actionError && (
          <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            <span>{actionError}</span>
          </div>
        )}

        {actionSuccess && (
          <div className="mb-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <span>{actionSuccess}</span>
          </div>
        )}

        {/* Content Body */}
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-[#FF6B00] mb-3" />
            <p className="text-sm text-zinc-500 font-medium">Loading reservations...</p>
          </div>
        ) : bookings.length === 0 ? (
          <div className="text-center py-16 px-4 bg-white rounded-3xl border border-zinc-100 shadow-sm max-w-lg mx-auto">
            <div className="w-16 h-16 rounded-full bg-orange-50 text-[#FF6B00] flex items-center justify-center mx-auto mb-4">
              <UtensilsCrossed className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-zinc-900 mb-1">No Reservations Found</h3>
            <p className="text-sm text-zinc-500 mb-6">
              You haven't booked any tables yet. Reserve your table at Restro in just a few clicks!
            </p>
            <Button
              variant="primary"
              size="md"
              icon={Plus}
              onClick={onOpenBooking}
              className="font-bold shadow-md shadow-[#FF6B00]/25"
            >
              Reserve a Table
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {bookings.map((booking) => {
              const isCancelled = booking.status === 'CANCELLED';
              return (
                <motion.div
                  key={booking.id}
                  layout
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`bg-white rounded-3xl p-6 border shadow-sm flex flex-col justify-between transition-all ${
                    isCancelled
                      ? 'border-zinc-200 opacity-60'
                      : 'border-zinc-100 hover:border-orange-200 hover:shadow-md'
                  }`}
                >
                  <div>
                    {/* Header: Code & Status */}
                    <div className="flex items-center justify-between mb-4 pb-3 border-b border-zinc-100">
                      <span className="font-mono text-xs font-extrabold text-[#FF6B00] bg-orange-50 px-2.5 py-1 rounded-lg">
                        {booking.bookingCode}
                      </span>
                      <span
                        className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                          isCancelled
                            ? 'bg-zinc-100 text-zinc-500'
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-200/60'
                        }`}
                      >
                        {booking.status}
                      </span>
                    </div>

                    {/* Booking Details */}
                    <div className="space-y-2.5 text-sm mb-5">
                      <div className="flex items-center gap-2.5 text-zinc-700">
                        <Calendar className="w-4 h-4 text-zinc-400 shrink-0" />
                        <span className="font-semibold text-zinc-900">{booking.date}</span>
                      </div>
                      <div className="flex items-center gap-2.5 text-zinc-700">
                        <Clock className="w-4 h-4 text-zinc-400 shrink-0" />
                        <span>{booking.time}</span>
                      </div>
                      <div className="flex items-center gap-2.5 text-zinc-700">
                        <Users className="w-4 h-4 text-zinc-400 shrink-0" />
                        <span>{booking.guests} Guest(s)</span>
                      </div>
                      {booking.specialRequests && (
                        <p className="text-xs text-zinc-500 italic bg-zinc-50 p-2.5 rounded-xl border border-zinc-100 mt-2">
                          "{booking.specialRequests}"
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Actions (Only if not already cancelled) */}
                  {!isCancelled && (
                    <div className="pt-4 border-t border-zinc-100 flex items-center justify-end gap-2">
                      <button
                        onClick={() => openRescheduleModal(booking)}
                        className="px-3 py-1.5 rounded-xl text-xs font-bold text-zinc-700 hover:bg-zinc-100 transition cursor-pointer"
                      >
                        Reschedule
                      </button>
                      <button
                        onClick={() => handleCancel(booking.id, booking.bookingCode)}
                        className="px-3 py-1.5 rounded-xl text-xs font-bold text-red-600 hover:bg-red-50 transition cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Reschedule Modal */}
        <AnimatePresence>
          {reschedulingBooking && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setReschedulingBooking(null)}
                className="fixed inset-0 bg-black/60 backdrop-blur-sm"
              />

              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="relative w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 shadow-2xl z-10 border border-zinc-100"
              >
                <h3 className="text-xl font-extrabold text-zinc-950 mb-1">
                  Reschedule Reservation
                </h3>
                <p className="text-xs text-zinc-500 mb-6">
                  Reference: <span className="font-mono font-bold text-[#FF6B00]">{reschedulingBooking.bookingCode}</span>
                </p>

                <form onSubmit={handleRescheduleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1.5">
                      New Date
                    </label>
                    <input
                      type="date"
                      value={newDate}
                      min={new Date().toISOString().split('T')[0]}
                      onChange={(e) => setNewDate(e.target.value)}
                      required
                      className="w-full px-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6B00]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1.5">
                      New Time Slot
                    </label>
                    <select
                      value={newTime}
                      onChange={(e) => setNewTime(e.target.value)}
                      className="w-full px-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6B00]"
                    >
                      <option value="12:00">12:00 PM</option>
                      <option value="13:00">01:00 PM</option>
                      <option value="14:00">02:00 PM</option>
                      <option value="17:30">05:30 PM</option>
                      <option value="18:30">06:30 PM</option>
                      <option value="19:00">07:00 PM</option>
                      <option value="20:00">08:00 PM</option>
                      <option value="21:00">09:00 PM</option>
                    </select>
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-3">
                    <button
                      type="button"
                      onClick={() => setReschedulingBooking(null)}
                      className="px-4 py-2 text-xs font-semibold text-zinc-600 hover:text-zinc-900"
                    >
                      Cancel
                    </button>
                    <Button
                      type="submit"
                      variant="primary"
                      size="md"
                      disabled={rescheduleLoading}
                      className="font-bold"
                    >
                      {rescheduleLoading ? 'Updating...' : 'Save New Time'}
                    </Button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
