import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CalendarDays,
  Utensils,
  Star,
  TrendingUp,
  DollarSign,
  Clock,
  Search,
  CheckCircle,
  XCircle,
  Plus,
  Trash2,
  Edit,
  AlertCircle,
  Loader2,
  RefreshCw,
  Shield,
  Eye,
  EyeOff,
} from 'lucide-react';
import { adminService } from '../../services/api';
import Button from '../../components/Button';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'bookings' | 'menu' | 'reviews'

  // Overview / Stats State
  const [stats, setStats] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [loadingStats, setLoadingStats] = useState(true);

  // Bookings State
  const [bookings, setBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [bookingFilterStatus, setBookingFilterStatus] = useState('ALL');
  const [bookingFilterDate, setBookingFilterDate] = useState('');
  const [bookingSearch, setBookingSearch] = useState('');

  // Menu State
  const [dishes, setDishes] = useState([]);
  const [loadingMenu, setLoadingMenu] = useState(false);
  const [editingDish, setEditingDish] = useState(null); // null or dish object
  const [isDishModalOpen, setIsDishModalOpen] = useState(false);
  const [dishFormData, setDishFormData] = useState({
    title: '',
    description: '',
    price: '',
    category: 'Mains',
    img: '/assets/dish1.png',
    isVeg: false,
    isSpicy: false,
    isGlutenFree: false,
    isSignature: false,
    available: true,
  });

  // Reviews State
  const [reviews, setReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(false);

  // Feedback notifications
  const [notice, setNotice] = useState({ type: '', message: '' });

  const showNotice = (type, message) => {
    setNotice({ type, message });
    setTimeout(() => setNotice({ type: '', message: '' }), 4000);
  };

  // --- API Loaders ---
  const loadStats = async () => {
    setLoadingStats(true);
    try {
      const data = await adminService.getStats();
      setStats(data.stats);
      setChartData(data.chartData || []);
    } catch (err) {
      console.warn('Failed to load admin stats:', err.message);
    } finally {
      setLoadingStats(false);
    }
  };

  const loadBookings = async () => {
    setLoadingBookings(true);
    try {
      const data = await adminService.getBookings({
        status: bookingFilterStatus,
        date: bookingFilterDate,
        search: bookingSearch,
      });
      setBookings(data.bookings || []);
    } catch (err) {
      showNotice('error', err.message || 'Failed to fetch bookings.');
    } finally {
      setLoadingBookings(false);
    }
  };

  const loadMenu = async () => {
    setLoadingMenu(true);
    try {
      const data = await adminService.getMenu();
      setDishes(data.dishes || []);
    } catch (err) {
      showNotice('error', err.message || 'Failed to fetch menu items.');
    } finally {
      setLoadingMenu(false);
    }
  };

  const loadReviews = async () => {
    setLoadingReviews(true);
    try {
      const data = await adminService.getReviews();
      setReviews(data.reviews || []);
    } catch (err) {
      showNotice('error', err.message || 'Failed to fetch reviews.');
    } finally {
      setLoadingReviews(false);
    }
  };

  // Load initial data based on active tab
  useEffect(() => {
    if (activeTab === 'overview') {
      loadStats();
      loadBookings();
    } else if (activeTab === 'bookings') {
      loadBookings();
    } else if (activeTab === 'menu') {
      loadMenu();
    } else if (activeTab === 'reviews') {
      loadReviews();
    }
  }, [activeTab]);

  // Re-filter bookings when search or filters change
  useEffect(() => {
    if (activeTab === 'bookings') {
      const timer = setTimeout(() => {
        loadBookings();
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [bookingFilterStatus, bookingFilterDate, bookingSearch]);

  // --- Booking Actions ---
  const handleUpdateBookingStatus = async (id, newStatus) => {
    try {
      await adminService.updateBookingStatus(id, newStatus);
      showNotice('success', `Booking marked as ${newStatus}.`);
      loadBookings();
      loadStats();
    } catch (err) {
      showNotice('error', err.message || 'Failed to update booking status.');
    }
  };

  const handleDeleteBooking = async (id) => {
    if (!window.confirm('Are you sure you want to delete this booking record?')) return;
    try {
      await adminService.deleteBooking(id);
      showNotice('success', 'Booking record deleted.');
      loadBookings();
      loadStats();
    } catch (err) {
      showNotice('error', err.message || 'Failed to delete booking.');
    }
  };

  // --- Menu Item Actions ---
  const handleOpenDishModal = (dish = null) => {
    if (dish) {
      setEditingDish(dish);
      setDishFormData({
        title: dish.title,
        description: dish.description || '',
        price: dish.price,
        category: dish.category || 'Mains',
        img: dish.img || '/assets/dish1.png',
        isVeg: !!dish.isVeg,
        isSpicy: !!dish.isSpicy,
        isGlutenFree: !!dish.isGlutenFree,
        isSignature: !!dish.isSignature,
        available: dish.available !== false,
      });
    } else {
      setEditingDish(null);
      setDishFormData({
        title: '',
        description: '',
        price: '',
        category: 'Mains',
        img: '/assets/dish1.png',
        isVeg: false,
        isSpicy: false,
        isGlutenFree: false,
        isSignature: false,
        available: true,
      });
    }
    setIsDishModalOpen(true);
  };

  const handleSaveDish = async (e) => {
    e.preventDefault();
    try {
      if (editingDish) {
        await adminService.updateMenuItem(editingDish.id, dishFormData);
        showNotice('success', `"${dishFormData.title}" updated successfully.`);
      } else {
        await adminService.createMenuItem(dishFormData);
        showNotice('success', `New dish "${dishFormData.title}" added to menu!`);
      }
      setIsDishModalOpen(false);
      loadMenu();
    } catch (err) {
      showNotice('error', err.message || 'Failed to save menu item.');
    }
  };

  const handleDeleteDish = async (id, title) => {
    if (!window.confirm(`Delete "${title}" from the menu?`)) return;
    try {
      await adminService.deleteMenuItem(id);
      showNotice('success', `"${title}" has been deleted.`);
      loadMenu();
    } catch (err) {
      showNotice('error', err.message || 'Failed to delete dish.');
    }
  };

  // --- Review Moderation Actions ---
  const handleApproveReview = async (id) => {
    try {
      await adminService.approveReview(id);
      showNotice('success', 'Review approved for public display.');
      loadReviews();
    } catch (err) {
      showNotice('error', err.message || 'Failed to approve review.');
    }
  };

  const handleRejectReview = async (id) => {
    try {
      await adminService.rejectReview(id);
      showNotice('success', 'Review rejected and hidden from public.');
      loadReviews();
    } catch (err) {
      showNotice('error', err.message || 'Failed to reject review.');
    }
  };

  const handleDeleteReview = async (id) => {
    if (!window.confirm('Delete this customer review?')) return;
    try {
      await adminService.deleteReview(id);
      showNotice('success', 'Review deleted.');
      loadReviews();
    } catch (err) {
      showNotice('error', err.message || 'Failed to delete review.');
    }
  };

  // Find max value in chart data for bar height scaling
  const maxChartBookings = Math.max(...chartData.map((c) => c.bookings), 5);

  return (
    <div className="min-h-screen pt-28 pb-24 bg-zinc-50/70 dark:bg-zinc-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-orange-100 dark:bg-orange-950/60 text-[#FF6B00] mb-2">
              <Shield className="w-3.5 h-3.5" />
              Administrative Control Panel
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-950 dark:text-zinc-50">
              Restro Management Suite
            </h1>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
              Monitor table capacity, moderate customer reviews, and manage the culinary menu.
            </p>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-1.5 p-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-sm self-start">
            {[
              { id: 'overview', label: 'Overview', icon: TrendingUp },
              { id: 'bookings', label: 'Bookings', icon: CalendarDays },
              { id: 'menu', label: 'Menu Manager', icon: Utensils },
              { id: 'reviews', label: 'Reviews', icon: Star },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#FF6B00] text-white shadow-sm'
                      : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Global Action Notifications */}
        {notice.message && (
          <div
            className={`mb-6 p-4 rounded-2xl text-sm flex items-start gap-3 animate-in fade-in ${
              notice.type === 'error'
                ? 'bg-red-50 border border-red-200 text-red-700'
                : 'bg-emerald-50 border border-emerald-200 text-emerald-800'
            }`}
          >
            {notice.type === 'error' ? (
              <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            ) : (
              <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            )}
            <span>{notice.message}</span>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 1: OVERVIEW & STATS & CHARTS */}
        {/* ======================================================== */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* KPI Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {/* Card 1: Total Bookings */}
              <div className="bg-white rounded-3xl p-6 border border-zinc-100 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-zinc-400">Total Bookings</p>
                  <h3 className="text-3xl font-extrabold text-zinc-950 mt-1">
                    {loadingStats ? <Loader2 className="w-6 h-6 animate-spin text-[#FF6B00]" /> : stats?.totalBookings ?? 0}
                  </h3>
                  <span className="text-[11px] text-emerald-600 font-semibold mt-1 inline-block">
                    {stats?.confirmedBookings ?? 0} confirmed
                  </span>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-orange-50 text-[#FF6B00] flex items-center justify-center">
                  <CalendarDays className="w-6 h-6" />
                </div>
              </div>

              {/* Card 2: Today's Reservations */}
              <div className="bg-white rounded-3xl p-6 border border-zinc-100 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-zinc-400">Today's Tables</p>
                  <h3 className="text-3xl font-extrabold text-zinc-950 mt-1">
                    {loadingStats ? <Loader2 className="w-6 h-6 animate-spin text-[#FF6B00]" /> : stats?.todayBookings ?? 0}
                  </h3>
                  <span className="text-[11px] text-zinc-500 font-medium mt-1 inline-block">
                    Active dining schedule
                  </span>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Clock className="w-6 h-6" />
                </div>
              </div>

              {/* Card 3: Est. Revenue */}
              <div className="bg-white rounded-3xl p-6 border border-zinc-100 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-zinc-400">Est. Booking Value</p>
                  <h3 className="text-3xl font-extrabold text-zinc-950 mt-1">
                    ${stats?.estimatedRevenue?.toLocaleString() ?? 0}
                  </h3>
                  <span className="text-[11px] text-emerald-600 font-semibold mt-1 inline-block">
                    Based on guest count
                  </span>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <DollarSign className="w-6 h-6" />
                </div>
              </div>

              {/* Card 4: Pending Reviews */}
              <div className="bg-white rounded-3xl p-6 border border-zinc-100 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-zinc-400">Pending Reviews</p>
                  <h3 className="text-3xl font-extrabold text-zinc-950 mt-1">
                    {stats?.pendingReviews ?? 0}
                  </h3>
                  <button
                    onClick={() => setActiveTab('reviews')}
                    className="text-[11px] text-[#FF6B00] font-bold mt-1 inline-block hover:underline cursor-pointer"
                  >
                    Moderate queue &rarr;
                  </button>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center">
                  <Star className="w-6 h-6" />
                </div>
              </div>
            </div>

            {/* Bookings Trend Chart (Last 7 Days) */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-zinc-100 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-extrabold text-zinc-950">
                    Daily Reservations Trend (Last 7 Days)
                  </h3>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    Total volume of booked dining tables per operating day
                  </p>
                </div>
                <span className="text-xs font-bold px-3 py-1 bg-zinc-100 text-zinc-700 rounded-full">
                  Capacity: 5 tables / slot
                </span>
              </div>

              {/* SVG / CSS Bar Chart */}
              <div className="h-64 flex items-end justify-between gap-3 sm:gap-6 pt-6 pb-2 px-2 border-b border-zinc-100">
                {chartData.map((item, idx) => {
                  const heightPercent = Math.max(8, (item.bookings / maxChartBookings) * 100);
                  return (
                    <div key={idx} className="flex-1 flex flex-col items-center h-full justify-end group">
                      <span className="text-xs font-bold text-zinc-700 mb-2 opacity-80 group-hover:opacity-100 group-hover:text-[#FF6B00] transition-colors">
                        {item.bookings}
                      </span>
                      <div className="w-full max-w-[48px] bg-zinc-100 rounded-xl overflow-hidden flex items-end h-full">
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: `${heightPercent}%` }}
                          transition={{ duration: 0.6, delay: idx * 0.08 }}
                          className={`w-full rounded-xl transition-colors ${
                            item.bookings > 0
                              ? 'bg-gradient-to-t from-[#FF6B00] to-amber-400 group-hover:brightness-110'
                              : 'bg-zinc-200'
                          }`}
                        />
                      </div>
                      <span className="text-xs font-semibold text-zinc-500 mt-3">
                        {item.day}
                      </span>
                      <span className="text-[10px] text-zinc-400">
                        {item.date.slice(5)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Quick Preview: Recent Bookings */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-zinc-100 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-extrabold text-zinc-950">Recent Reservations</h3>
                  <p className="text-xs text-zinc-500">Latest dining bookings placed across the platform</p>
                </div>
                <button
                  onClick={() => setActiveTab('bookings')}
                  className="text-xs font-bold text-[#FF6B00] hover:underline cursor-pointer"
                >
                  View all bookings &rarr;
                </button>
              </div>

              <div className="divide-y divide-zinc-100">
                {bookings.slice(0, 4).map((b) => (
                  <div key={b.id} className="py-3.5 flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-orange-50 text-[#FF6B00] flex items-center justify-center font-bold text-xs">
                        {b.guests}p
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-zinc-900">{b.name}</h4>
                        <p className="text-xs text-zinc-400 font-mono">{b.bookingCode} &bull; {b.date} at {b.time}</p>
                      </div>
                    </div>
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                        b.status === 'CONFIRMED'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : b.status === 'PENDING'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-zinc-100 text-zinc-500'
                      }`}
                    >
                      {b.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 2: BOOKINGS MANAGEMENT */}
        {/* ======================================================== */}
        {activeTab === 'bookings' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-zinc-100 shadow-sm space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="text-xl font-extrabold text-zinc-950">All Reservations</h3>
                <p className="text-xs text-zinc-500">Filter, confirm, or manage customer tables</p>
              </div>

              {/* Filters */}
              <div className="flex items-center gap-3 flex-wrap">
                {/* Search Input */}
                <div className="relative">
                  <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search name, code, phone..."
                    value={bookingSearch}
                    onChange={(e) => setBookingSearch(e.target.value)}
                    className="pl-9 pr-3 py-1.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#FF6B00]"
                  />
                </div>

                {/* Date Picker Filter */}
                <input
                  type="date"
                  value={bookingFilterDate}
                  onChange={(e) => setBookingFilterDate(e.target.value)}
                  className="px-3 py-1.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#FF6B00]"
                />

                {/* Status Filter */}
                <select
                  value={bookingFilterStatus}
                  onChange={(e) => setBookingFilterStatus(e.target.value)}
                  className="px-3 py-1.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#FF6B00]"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="CONFIRMED">Confirmed</option>
                  <option value="PENDING">Pending</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>

                <button
                  onClick={() => {
                    setBookingFilterDate('');
                    setBookingFilterStatus('ALL');
                    setBookingSearch('');
                  }}
                  className="text-xs text-zinc-400 hover:text-zinc-700 underline"
                >
                  Reset
                </button>
              </div>
            </div>

            {/* Bookings Table */}
            {loadingBookings ? (
              <div className="py-20 flex justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-[#FF6B00]" />
              </div>
            ) : bookings.length === 0 ? (
              <div className="text-center py-16 text-zinc-400 text-sm">
                No reservations matching the selected filters.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-zinc-50 border-y border-zinc-200 text-zinc-500 uppercase tracking-wider font-bold">
                    <tr>
                      <th className="py-3 px-4">Booking Code</th>
                      <th className="py-3 px-4">Guest Info</th>
                      <th className="py-3 px-4">Date & Time</th>
                      <th className="py-3 px-4">Party</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {bookings.map((b) => (
                      <tr key={b.id} className="hover:bg-zinc-50/70 transition-colors">
                        <td className="py-3.5 px-4 font-mono font-bold text-[#FF6B00]">
                          {b.bookingCode}
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="font-bold text-zinc-900">{b.name}</p>
                          <p className="text-[11px] text-zinc-500">{b.phone} &bull; {b.email}</p>
                          {b.specialRequests && (
                            <p className="text-[10px] text-zinc-400 italic max-w-xs truncate">
                              "{b.specialRequests}"
                            </p>
                          )}
                        </td>
                        <td className="py-3.5 px-4 font-medium text-zinc-800">
                          {b.date} <br />
                          <span className="text-zinc-500 text-[11px]">{b.time}</span>
                        </td>
                        <td className="py-3.5 px-4 font-bold text-zinc-800">
                          {b.guests} guests
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                              b.status === 'CONFIRMED'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : b.status === 'PENDING'
                                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                : 'bg-zinc-100 text-zinc-500'
                            }`}
                          >
                            {b.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            {b.status !== 'CONFIRMED' && (
                              <button
                                onClick={() => handleUpdateBookingStatus(b.id, 'CONFIRMED')}
                                className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-[11px] font-bold transition cursor-pointer"
                                title="Confirm Booking"
                              >
                                Confirm
                              </button>
                            )}
                            {b.status !== 'CANCELLED' && (
                              <button
                                onClick={() => handleUpdateBookingStatus(b.id, 'CANCELLED')}
                                className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100 text-[11px] font-bold transition cursor-pointer"
                                title="Cancel Booking"
                              >
                                Cancel
                              </button>
                            )}
                            <button
                              onClick={() => handleDeleteBooking(b.id)}
                              className="p-1 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                              title="Delete Record"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 3: MENU MANAGER */}
        {/* ======================================================== */}
        {activeTab === 'menu' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-zinc-100 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-extrabold text-zinc-950">Culinary Menu Manager</h3>
                <p className="text-xs text-zinc-500">Add, edit, or adjust pricing & dietary tags</p>
              </div>
              <Button
                variant="primary"
                size="sm"
                icon={Plus}
                onClick={() => handleOpenDishModal(null)}
                className="font-bold shadow-sm"
              >
                Add New Dish
              </Button>
            </div>

            {loadingMenu ? (
              <div className="py-20 flex justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-[#FF6B00]" />
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {dishes.map((dish) => (
                  <div
                    key={dish.id}
                    className="p-5 rounded-2xl border border-zinc-100 bg-zinc-50/50 hover:bg-white hover:border-orange-200 transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start gap-4 mb-3">
                        <img
                          src={dish.img}
                          alt={dish.title}
                          className="w-16 h-16 rounded-full object-contain bg-orange-50/70 p-1 border border-orange-100 shrink-0"
                        />
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                              {dish.category}
                            </span>
                            <span className="text-sm font-extrabold text-[#FF6B00]">
                              ${Number(dish.price).toFixed(2)}
                            </span>
                          </div>
                          <h4 className="font-bold text-zinc-900 text-sm mt-0.5 line-clamp-1">
                            {dish.title}
                          </h4>
                        </div>
                      </div>

                      <p className="text-xs text-zinc-500 line-clamp-2 mb-3">
                        {dish.description || 'Artisanal dish crafted with seasonal ingredients.'}
                      </p>

                      {/* Dietary Badges */}
                      <div className="flex items-center gap-1.5 flex-wrap mb-4">
                        {dish.isVeg && (
                          <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-full border border-emerald-200">
                            Vegetarian
                          </span>
                        )}
                        {dish.isSpicy && (
                          <span className="text-[10px] font-bold px-2 py-0.5 bg-red-50 text-red-600 rounded-full border border-red-200">
                            Spicy
                          </span>
                        )}
                        {dish.isGlutenFree && (
                          <span className="text-[10px] font-bold px-2 py-0.5 bg-amber-50 text-amber-700 rounded-full border border-amber-200">
                            GF
                          </span>
                        )}
                        {dish.isSignature && (
                          <span className="text-[10px] font-bold px-2 py-0.5 bg-orange-50 text-[#FF6B00] rounded-full border border-orange-200">
                            Signature
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="pt-3 border-t border-zinc-200/60 flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-zinc-500">
                        {dish.available !== false ? (
                          <span className="text-emerald-600 flex items-center gap-1">
                            <Eye className="w-3 h-3" /> Available
                          </span>
                        ) : (
                          <span className="text-zinc-400 flex items-center gap-1">
                            <EyeOff className="w-3 h-3" /> Hidden
                          </span>
                        )}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleOpenDishModal(dish)}
                          className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-zinc-200 transition cursor-pointer"
                          title="Edit Dish"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteDish(dish.id, dish.title)}
                          className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                          title="Delete Dish"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 4: REVIEWS MODERATION */}
        {/* ======================================================== */}
        {activeTab === 'reviews' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-zinc-100 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-extrabold text-zinc-950">Customer Reviews Moderation</h3>
                <p className="text-xs text-zinc-500">Approve authentic guest reviews before displaying publicly</p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                icon={RefreshCw}
                onClick={loadReviews}
                className="text-xs font-semibold"
              >
                Refresh
              </Button>
            </div>

            {loadingReviews ? (
              <div className="py-20 flex justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-[#FF6B00]" />
              </div>
            ) : reviews.length === 0 ? (
              <div className="text-center py-16 text-zinc-400 text-sm">
                No reviews found.
              </div>
            ) : (
              <div className="divide-y divide-zinc-100">
                {reviews.map((rev) => (
                  <div key={rev.id} className="py-5 flex flex-col sm:flex-row items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <img
                        src={rev.avatar || '/assets/user-1.jpeg'}
                        alt={rev.name}
                        className="w-11 h-11 rounded-full object-cover ring-2 ring-zinc-100 shrink-0 mt-0.5"
                      />
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-bold text-zinc-900 text-sm">{rev.name}</h4>
                          <span className="text-xs text-zinc-400">&bull; {rev.location || 'Diner'}</span>
                          <span
                            className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                              rev.isApproved
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-amber-50 text-amber-700 border border-amber-200'
                            }`}
                          >
                            {rev.isApproved ? 'Approved' : 'Pending Moderation'}
                          </span>
                        </div>

                        {/* Stars */}
                        <div className="flex items-center text-amber-400 gap-0.5 mb-2">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`w-3.5 h-3.5 ${
                                i < (rev.rating || 5) ? 'fill-amber-400 text-amber-400' : 'text-zinc-200'
                              }`}
                            />
                          ))}
                        </div>

                        <p className="text-xs text-zinc-600 italic leading-relaxed max-w-2xl">
                          "{rev.review}"
                        </p>
                      </div>
                    </div>

                    {/* Moderation Controls */}
                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                      {!rev.isApproved ? (
                        <button
                          onClick={() => handleApproveReview(rev.id)}
                          className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-bold transition cursor-pointer flex items-center gap-1"
                        >
                          <CheckCircle className="w-3.5 h-3.5" /> Approve
                        </button>
                      ) : (
                        <button
                          onClick={() => handleRejectReview(rev.id)}
                          className="px-3 py-1.5 rounded-xl bg-amber-50 text-amber-700 hover:bg-amber-100 text-xs font-bold transition cursor-pointer flex items-center gap-1"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Reject
                        </button>
                      )}
                      <button
                        onClick={() => handleDeleteReview(rev.id)}
                        className="p-1.5 rounded-xl text-zinc-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                        title="Delete Review"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ======================================================== */}
        {/* ADD / EDIT DISH MODAL */}
        {/* ======================================================== */}
        <AnimatePresence>
          {isDishModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsDishModalOpen(false)}
                className="fixed inset-0 bg-black/60 backdrop-blur-sm"
              />

              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="relative w-full max-w-lg bg-white rounded-3xl p-6 sm:p-8 shadow-2xl z-10 border border-zinc-100 max-h-[90vh] overflow-y-auto"
              >
                <h3 className="text-xl font-extrabold text-zinc-950 mb-1">
                  {editingDish ? 'Edit Culinary Dish' : 'Add New Dish to Menu'}
                </h3>
                <p className="text-xs text-zinc-500 mb-6">
                  Fill in dish details, pricing, and dietary preferences
                </p>

                <form onSubmit={handleSaveDish} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1">
                      Dish Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={dishFormData.title}
                      onChange={(e) => setDishFormData({ ...dishFormData, title: e.target.value })}
                      placeholder="e.g. Lobster Thermidor"
                      className="w-full px-4 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6B00]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1">
                        Price ($) *
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={dishFormData.price}
                        onChange={(e) => setDishFormData({ ...dishFormData, price: e.target.value })}
                        placeholder="24.00"
                        className="w-full px-4 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6B00]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1">
                        Category *
                      </label>
                      <select
                        value={dishFormData.category}
                        onChange={(e) => setDishFormData({ ...dishFormData, category: e.target.value })}
                        className="w-full px-4 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6B00]"
                      >
                        <option value="Starters">Starters</option>
                        <option value="Mains">Mains</option>
                        <option value="Desserts">Desserts</option>
                        <option value="Drinks">Drinks</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1">
                      Image Path or URL *
                    </label>
                    <div className="flex gap-2">
                      <select
                        value={dishFormData.img}
                        onChange={(e) => setDishFormData({ ...dishFormData, img: e.target.value })}
                        className="w-full px-4 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6B00]"
                      >
                        <option value="/assets/dish1.png">Dish 1 (Chicken Alfredo)</option>
                        <option value="/assets/dish2.png">Dish 2 (Mushroom Risotto)</option>
                        <option value="/assets/dish3.png">Dish 3 (Caprese Salad)</option>
                        <option value="/assets/dish4.png">Dish 4 (Spaghetti & Meatballs)</option>
                        <option value="/assets/dish5.png">Dish 5 (Caesar Salad)</option>
                        <option value="/assets/dish6.png">Dish 6 (Atlantic Salmon)</option>
                        <option value="/assets/dish7.png">Dish 7 (Ribeye Steak)</option>
                        <option value="/assets/dish8.png">Dish 8 (Seafood Linguine)</option>
                      </select>
                      <img
                        src={dishFormData.img}
                        alt="Preview"
                        className="w-10 h-10 rounded-full object-contain bg-orange-50 p-1 shrink-0 border"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1">
                      Description
                    </label>
                    <textarea
                      rows="2"
                      value={dishFormData.description}
                      onChange={(e) => setDishFormData({ ...dishFormData, description: e.target.value })}
                      placeholder="Ingredients, cooking style, flavor notes..."
                      className="w-full px-4 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6B00] resize-none"
                    />
                  </div>

                  {/* Dietary Checkboxes */}
                  <div className="pt-2 border-t border-zinc-100">
                    <label className="block text-xs font-semibold uppercase text-zinc-600 mb-2">
                      Dietary Flags & Placement
                    </label>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={dishFormData.isVeg}
                          onChange={(e) => setDishFormData({ ...dishFormData, isVeg: e.target.checked })}
                          className="accent-[#FF6B00]"
                        />
                        <span>Vegetarian</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={dishFormData.isSpicy}
                          onChange={(e) => setDishFormData({ ...dishFormData, isSpicy: e.target.checked })}
                          className="accent-[#FF6B00]"
                        />
                        <span>Spicy</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={dishFormData.isGlutenFree}
                          onChange={(e) => setDishFormData({ ...dishFormData, isGlutenFree: e.target.checked })}
                          className="accent-[#FF6B00]"
                        />
                        <span>Gluten Free</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={dishFormData.isSignature}
                          onChange={(e) => setDishFormData({ ...dishFormData, isSignature: e.target.checked })}
                          className="accent-[#FF6B00]"
                        />
                        <span>Chef Signature</span>
                      </label>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-100">
                    <button
                      type="button"
                      onClick={() => setIsDishModalOpen(false)}
                      className="px-4 py-2 text-xs font-semibold text-zinc-500 hover:text-zinc-800"
                    >
                      Cancel
                    </button>
                    <Button type="submit" variant="primary" size="md" className="font-bold">
                      {editingDish ? 'Save Changes' : 'Create Dish'}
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
