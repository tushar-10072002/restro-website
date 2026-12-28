import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Star,
  AlertCircle,
  RefreshCw,
  MessageSquarePlus,
  X,
  CheckCircle,
  Loader2,
  MapPin,
} from 'lucide-react';
import SectionHeading from '../components/SectionHeading';
import TestimonialCard from '../components/TestimonialCard';
import { TestimonialCardSkeleton } from '../components/SkeletonLoader';
import Button from '../components/Button';
import { reviewService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { testimonials as fallbackTestimonials } from '../data/data';

const reviewFormSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  location: z.string().max(100, 'Location is too long').optional(),
  review: z.string().min(5, 'Please write at least 5 characters').max(1000, 'Maximum 1000 characters'),
});

export default function Testimonials() {
  const { isAuthenticated, user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modal state
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(reviewFormSchema),
    defaultValues: {
      rating: 5,
      location: '',
      review: '',
    },
  });

  const currentRating = watch('rating');

  const fetchReviews = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await reviewService.getReviews();
      setReviews(data.reviews && data.reviews.length > 0 ? data.reviews : fallbackTestimonials);
    } catch (err) {
      setError('Unable to sync live guest reviews. Showing verified highlights.');
      setReviews(fallbackTestimonials);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const onSubmitReview = async (data) => {
    setIsSubmitting(true);
    setSubmitError('');
    setSubmitSuccess('');
    try {
      const res = await reviewService.submitReview(data);
      setSubmitSuccess(
        res.message ||
          'Thank you! Your review has been sent for admin approval and will be published soon.'
      );
      reset();
    } catch (err) {
      setSubmitError(err.message || 'Could not submit your review. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCloseModal = () => {
    setIsReviewModalOpen(false);
    setSubmitError('');
    setSubmitSuccess('');
  };

  return (
    <section id="testimonials" className="py-20 md:py-32 bg-white dark:bg-zinc-950 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <SectionHeading
          eyebrow="LOVED BY FOOD LOVERS"
          title="What Our Guests Say"
          subtitle="Honest impressions from food enthusiasts, regulars, and travelers who have dined with us."
          className="mb-10"
        />

        {/* Submit Review Trigger Bar */}
        <div className="flex flex-wrap items-center justify-center gap-3 mb-12">
          {isAuthenticated ? (
            <Button
              variant="outline"
              size="md"
              icon={MessageSquarePlus}
              iconPosition="left"
              onClick={() => setIsReviewModalOpen(true)}
              className="font-bold"
            >
              Share Your Dining Experience
            </Button>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-zinc-200 dark:border-zinc-700 hover:border-[#FF6B00] text-xs sm:text-sm font-bold text-zinc-700 dark:text-zinc-200 hover:text-[#FF6B00] transition"
            >
              <MessageSquarePlus className="w-4 h-4 text-[#FF6B00]" />
              Sign in to Leave a Review
            </Link>
          )}
        </div>

        {/* Error Banner */}
        {error && (
          <div className="max-w-xl mx-auto mb-8 p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center justify-between gap-3">
            <span className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
              {error}
            </span>
            <button
              onClick={fetchReviews}
              className="inline-flex items-center gap-1 font-bold text-[#FF6B00] hover:underline shrink-0 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Retry
            </button>
          </div>
        )}

        {/* 3x2 Grid for Testimonials or Skeletons */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {Array.from({ length: 6 }).map((_, i) => (
              <TestimonialCardSkeleton key={i} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {reviews.map((item, index) => (
              <TestimonialCard
                key={item.id || `${item.name}-${index}`}
                testimonial={item}
                index={index}
              />
            ))}
          </div>
        )}
      </div>

      {/* Review Submission Modal */}
      <AnimatePresence>
        {isReviewModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleCloseModal}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 shadow-2xl z-10 border border-zinc-100"
            >
              <button
                onClick={handleCloseModal}
                className="absolute top-5 right-5 w-8 h-8 rounded-full bg-zinc-100 text-zinc-500 hover:text-zinc-900 flex items-center justify-center cursor-pointer"
                aria-label="Close review modal"
              >
                <X className="w-4 h-4" />
              </button>

              {!submitSuccess ? (
                <div>
                  <h3 className="text-xl font-extrabold text-zinc-950 mb-1">
                    Leave a Dining Review
                  </h3>
                  <p className="text-xs text-zinc-500 mb-6">
                    Posting as <strong className="text-zinc-800">{user?.name}</strong>. Reviews appear publicly once approved by our team.
                  </p>

                  {submitError && (
                    <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  <form onSubmit={handleSubmit(onSubmitReview)} className="space-y-4">
                    {/* Star Rating Selector */}
                    <div>
                      <label className="block text-xs font-semibold uppercase text-zinc-600 mb-2">
                        Your Rating *
                      </label>
                      <div className="flex items-center gap-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setValue('rating', star)}
                            className="p-1 focus:outline-none cursor-pointer transition-transform hover:scale-110"
                            aria-label={`Rate ${star} stars`}
                          >
                            <Star
                              className={`w-7 h-7 ${
                                star <= currentRating
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'text-zinc-200'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* City / Location */}
                    <div>
                      <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1.5">
                        City / Location (Optional)
                      </label>
                      <div className="relative">
                        <MapPin className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          {...register('location')}
                          placeholder="e.g. New York, USA"
                          className="w-full pl-10 pr-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#FF6B00]"
                        />
                      </div>
                    </div>

                    {/* Review Text */}
                    <div>
                      <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1.5">
                        Your Experience *
                      </label>
                      <textarea
                        rows="4"
                        {...register('review')}
                        placeholder="Tell us about your favorite dishes, ambiance, and service..."
                        className={`w-full px-4 py-2.5 bg-zinc-50 border rounded-xl text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#FF6B00] resize-none ${
                          errors.review ? 'border-red-400' : 'border-zinc-200'
                        }`}
                      />
                      {errors.review && (
                        <p className="text-xs text-red-500 mt-1">{errors.review.message}</p>
                      )}
                    </div>

                    <Button
                      type="submit"
                      variant="primary"
                      size="lg"
                      className="w-full font-bold justify-center"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <span className="flex items-center gap-2">
                          <Loader2 className="w-4 h-4 animate-spin" /> Submitting...
                        </span>
                      ) : (
                        'Submit Review'
                      )}
                    </Button>
                  </form>
                </div>
              ) : (
                <div className="py-6 text-center">
                  <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-extrabold text-zinc-950 mb-2">
                    Thank You for Your Review!
                  </h3>
                  <p className="text-sm text-zinc-600 mb-6">{submitSuccess}</p>
                  <Button
                    variant="primary"
                    size="md"
                    className="w-full font-bold"
                    onClick={handleCloseModal}
                  >
                    Done
                  </Button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
