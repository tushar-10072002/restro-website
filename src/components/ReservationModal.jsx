import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  X,
  Calendar,
  Clock,
  Users,
  User,
  Phone,
  Mail,
  CheckCircle,
  Utensils,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import Button from './Button';
import { bookingService } from '../services/api';

// Frontend Zod Schema for Booking Form
const bookingFormSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().regex(/^[0-9+\s\-()]{7,15}$/, 'Please enter a valid phone number'),
  email: z.string().email('Please enter a valid email address'),
  date: z.string().min(1, 'Please select a dining date'),
  time: z.string().min(1, 'Please select a dining time slot'),
  guests: z.coerce.number().int().min(1, 'At least 1 guest required').max(20, 'Maximum party size is 20'),
  specialRequests: z.string().max(500, 'Maximum 500 characters').optional(),
});

export default function ReservationModal({ isOpen, onClose, preselectedDish = null }) {
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  const [availableSlots, setAvailableSlots] = useState([]);
  const [loadingAvailability, setLoadingAvailability] = useState(false);
  const [availabilityMessage, setAvailabilityMessage] = useState('');
  const [isClosedDate, setIsClosedDate] = useState(false);

  const [apiError, setApiError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(bookingFormSchema),
    defaultValues: {
      name: '',
      phone: '',
      email: '',
      date: tomorrow,
      time: '19:00',
      guests: 2,
      specialRequests: '',
    },
  });

  const selectedDate = watch('date');

  // Fetch slot availability whenever the chosen date changes
  useEffect(() => {
    if (!selectedDate || !isOpen) return;

    let isMounted = true;
    setLoadingAvailability(true);
    setApiError('');

    bookingService
      .getAvailability(selectedDate)
      .then((data) => {
        if (!isMounted) return;
        setIsClosedDate(data.isClosed || false);
        setAvailabilityMessage(data.message || '');
        setAvailableSlots(data.slots || []);

        // If currently chosen time is not available, default to first available
        if (data.availableSlots && data.availableSlots.length > 0) {
          setValue('time', data.availableSlots[0]);
        }
      })
      .catch((err) => {
        if (!isMounted) return;
        console.warn('Could not fetch slot availability:', err.message);
        // Fallback slots if API offline
        setAvailableSlots([
          { time: '12:00', available: true, remainingTables: 5 },
          { time: '13:00', available: true, remainingTables: 5 },
          { time: '18:00', available: true, remainingTables: 5 },
          { time: '19:00', available: true, remainingTables: 5 },
          { time: '20:00', available: true, remainingTables: 5 },
        ]);
      })
      .finally(() => {
        if (isMounted) setLoadingAvailability(false);
      });

    return () => {
      isMounted = false;
    };
  }, [selectedDate, isOpen, setValue]);

  // Handle Form Submission
  const onSubmit = async (data) => {
    setIsSubmitting(true);
    setApiError('');

    try {
      const payload = {
        ...data,
        specialRequests: preselectedDish
          ? `[Interested in: ${preselectedDish.title}] ${data.specialRequests || ''}`.trim()
          : data.specialRequests,
      };

      const result = await bookingService.createBooking(payload);
      setConfirmedBooking(result.booking);
    } catch (err) {
      console.error('Reservation error:', err);
      if (err.errors) {
        setApiError(Object.values(err.errors).join(', '));
      } else {
        setApiError(err.message || 'Failed to complete reservation. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    reset();
    setConfirmedBooking(null);
    setApiError('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm"
        />

        {/* Modal Card */}
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reservation-modal-title"
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.25 }}
          className="relative w-full max-w-lg bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl p-6 sm:p-8 z-10 my-8 overflow-hidden border border-zinc-100 dark:border-zinc-800"
        >
          {/* Close button */}
          <button
            onClick={handleClose}
            className="absolute top-5 right-5 w-9 h-9 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-200 dark:hover:bg-zinc-700 flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close reservation modal"
          >
            <X className="w-5 h-5" />
          </button>

          {!confirmedBooking ? (
            <div>
              <div className="mb-6">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-orange-50 dark:bg-orange-950/60 text-[#FF6B00] mb-2">
                  <Utensils className="w-3.5 h-3.5" />
                  Table Reservation
                </div>
                <h3 id="reservation-modal-title" className="text-2xl font-extrabold text-zinc-950 dark:text-zinc-50">
                  Book Your Dining Experience
                </h3>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                  {preselectedDish
                    ? `Reserve a table to savor "${preselectedDish.title}"`
                    : 'Instant table reservation with automated email confirmation.'}
                </p>
              </div>

              {/* Error Alert Banner */}
              {apiError && (
                <div className="mb-4 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                  <span>{apiError}</span>
                </div>
              )}

              {/* Closed Date Notice */}
              {isClosedDate && (
                <div className="mb-4 p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs sm:text-sm flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>{availabilityMessage || 'Restro is closed on this day. Please select another date.'}</span>
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                {/* Full Name */}
                <div>
                  <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1.5">
                    Full Name *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      {...register('name')}
                      placeholder="e.g. Eleanor Vance"
                      className={`w-full pl-10 pr-4 py-2.5 bg-zinc-50 border rounded-xl text-sm text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#FF6B00] transition ${
                        errors.name ? 'border-red-400 bg-red-50/20' : 'border-zinc-200'
                      }`}
                    />
                  </div>
                  {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>}
                </div>

                {/* Phone & Email */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1.5">
                      Phone Number *
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        {...register('phone')}
                        placeholder="+1 (555) 019-2834"
                        className={`w-full pl-10 pr-4 py-2.5 bg-zinc-50 border rounded-xl text-sm text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#FF6B00] transition ${
                          errors.phone ? 'border-red-400 bg-red-50/20' : 'border-zinc-200'
                        }`}
                      />
                    </div>
                    {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone.message}</p>}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1.5">
                      Email Address *
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        {...register('email')}
                        placeholder="eleanor@example.com"
                        className={`w-full pl-10 pr-4 py-2.5 bg-zinc-50 border rounded-xl text-sm text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#FF6B00] transition ${
                          errors.email ? 'border-red-400 bg-red-50/20' : 'border-zinc-200'
                        }`}
                      />
                    </div>
                    {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email.message}</p>}
                  </div>
                </div>

                {/* Date & Time */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1.5">
                      Dining Date *
                    </label>
                    <div className="relative">
                      <Calendar className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="date"
                        min={new Date().toISOString().split('T')[0]}
                        {...register('date')}
                        className={`w-full pl-10 pr-4 py-2.5 bg-zinc-50 border rounded-xl text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#FF6B00] transition ${
                          errors.date ? 'border-red-400 bg-red-50/20' : 'border-zinc-200'
                        }`}
                      />
                    </div>
                    {errors.date && <p className="text-xs text-red-500 mt-1">{errors.date.message}</p>}
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-semibold uppercase text-zinc-600">
                        Time Slot *
                      </label>
                      {loadingAvailability && (
                        <span className="text-[10px] text-zinc-400 flex items-center gap-1">
                          <Loader2 className="w-2.5 h-2.5 animate-spin" /> Checking...
                        </span>
                      )}
                    </div>
                    <div className="relative">
                      <Clock className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <select
                        {...register('time')}
                        disabled={isClosedDate}
                        className="w-full pl-10 pr-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#FF6B00] transition disabled:opacity-50"
                      >
                        {availableSlots.length > 0 ? (
                          availableSlots.map((slot) => (
                            <option
                              key={slot.time}
                              value={slot.time}
                              disabled={!slot.available}
                            >
                              {slot.time} {slot.available ? `(${slot.remainingTables} left)` : '(Full)'}
                            </option>
                          ))
                        ) : (
                          <>
                            <option value="12:00">12:00 PM</option>
                            <option value="13:00">01:00 PM</option>
                            <option value="18:00">06:00 PM</option>
                            <option value="19:00">07:00 PM</option>
                            <option value="20:00">08:00 PM</option>
                          </>
                        )}
                      </select>
                    </div>
                    {errors.time && <p className="text-xs text-red-500 mt-1">{errors.time.message}</p>}
                  </div>
                </div>

                {/* Number of Guests */}
                <div>
                  <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1.5">
                    Party Size *
                  </label>
                  <div className="relative">
                    <Users className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <select
                      {...register('guests')}
                      className="w-full pl-10 pr-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#FF6B00] transition"
                    >
                      <option value="1">1 Person (Solo Dining)</option>
                      <option value="2">2 Persons (Table for Two)</option>
                      <option value="3">3 Persons</option>
                      <option value="4">4 Persons (Standard Table)</option>
                      <option value="5">5 Persons</option>
                      <option value="6">6 Persons (Large Gathering)</option>
                      <option value="8">8 Persons (Party)</option>
                      <option value="10">10+ Persons (Celebration)</option>
                    </select>
                  </div>
                </div>

                {/* Special Requests */}
                <div>
                  <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1.5">
                    Special Requests (Optional)
                  </label>
                  <textarea
                    {...register('specialRequests')}
                    rows="2"
                    placeholder="E.g. anniversary celebration, window table, dietary allergies..."
                    className="w-full px-4 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-sm text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#FF6B00] transition resize-none"
                  />
                </div>

                <div className="pt-2">
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    className="w-full text-base font-bold"
                    disabled={isSubmitting || isClosedDate}
                  >
                    {isSubmitting ? (
                      <span className="flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Confirming Table...
                      </span>
                    ) : (
                      'Confirm Table Reservation'
                    )}
                  </Button>
                </div>
              </form>
            </div>
          ) : (
            /* Confirmation Screen */
            <div className="py-4 text-center">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
                <CheckCircle className="w-9 h-9" />
              </div>
              <h3 className="text-2xl font-extrabold text-zinc-950 mb-1">
                Reservation Confirmed!
              </h3>
              <p className="text-sm text-zinc-600 mb-6">
                Thank you, <span className="font-semibold text-zinc-900">{confirmedBooking.name}</span>. We look forward to hosting you!
              </p>

              <div className="bg-orange-50/70 border border-orange-200/60 rounded-2xl p-4 text-left mb-6 space-y-2 text-xs sm:text-sm">
                <div className="flex justify-between py-1 border-b border-orange-100">
                  <span className="text-zinc-500">Booking Reference:</span>
                  <span className="font-mono font-bold text-[#FF6B00]">
                    {confirmedBooking.bookingCode}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-orange-100">
                  <span className="text-zinc-500">Date & Time:</span>
                  <span className="font-semibold text-zinc-800">
                    {confirmedBooking.date} at {confirmedBooking.time}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-orange-100">
                  <span className="text-zinc-500">Party Size:</span>
                  <span className="font-semibold text-zinc-800">
                    {confirmedBooking.guests} Guest(s)
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-orange-100">
                  <span className="text-zinc-500">Diner Email:</span>
                  <span className="font-semibold text-zinc-800">
                    {confirmedBooking.email}
                  </span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-zinc-500">Status:</span>
                  <span className="inline-flex items-center gap-1 font-bold text-emerald-600">
                    <CheckCircle className="w-3.5 h-3.5" /> Confirmed
                  </span>
                </div>
              </div>

              <div className="p-3 bg-zinc-50 rounded-xl text-xs text-zinc-500 mb-6 border border-zinc-100">
                📩 A confirmation email with booking details has been dispatched to <strong>{confirmedBooking.email}</strong>.
              </div>

              <Button
                variant="primary"
                size="md"
                className="w-full font-bold"
                onClick={handleClose}
              >
                Close & Return
              </Button>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
