import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response interceptor for consistent error extraction
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const customError = {
      message: error.response?.data?.message || error.message || 'Something went wrong',
      errors: error.response?.data?.errors || null,
      status: error.response?.status || 500,
    };
    return Promise.reject(customError);
  }
);

// Authentication API Service
export const authService = {
  register: async (userData) => {
    const res = await api.post('/auth/register', userData);
    return res.data;
  },

  login: async (credentials) => {
    const res = await api.post('/auth/login', credentials);
    return res.data;
  },

  logout: async () => {
    const res = await api.post('/auth/logout');
    return res.data;
  },

  getMe: async () => {
    const res = await api.get('/auth/me');
    return res.data;
  },
};

// Booking API Service
export const bookingService = {
  getAvailability: async (date) => {
    const res = await api.get(`/bookings/availability?date=${date}`);
    return res.data;
  },

  createBooking: async (bookingData) => {
    const res = await api.post('/bookings', bookingData);
    return res.data;
  },

  getBookings: async (params = {}) => {
    const res = await api.get('/bookings', { params });
    return res.data;
  },

  getMyBookings: async () => {
    const res = await api.get('/bookings/my-bookings');
    return res.data;
  },

  cancelBooking: async (id) => {
    const res = await api.patch(`/bookings/${id}/cancel`);
    return res.data;
  },

  rescheduleBooking: async (id, { date, time }) => {
    const res = await api.patch(`/bookings/${id}/reschedule`, { date, time });
    return res.data;
  },
};

// Admin Management Service
export const adminService = {
  getStats: async () => {
    const res = await api.get('/admin/stats');
    return res.data;
  },

  getBookings: async (params = {}) => {
    const res = await api.get('/admin/bookings', { params });
    return res.data;
  },

  updateBookingStatus: async (id, status) => {
    const res = await api.patch(`/admin/bookings/${id}/status`, { status });
    return res.data;
  },

  deleteBooking: async (id) => {
    const res = await api.delete(`/admin/bookings/${id}`);
    return res.data;
  },

  getMenu: async () => {
    const res = await api.get('/admin/menu');
    return res.data;
  },

  createMenuItem: async (dishData) => {
    const res = await api.post('/admin/menu', dishData);
    return res.data;
  },

  updateMenuItem: async (id, dishData) => {
    const res = await api.put(`/admin/menu/${id}`, dishData);
    return res.data;
  },

  deleteMenuItem: async (id) => {
    const res = await api.delete(`/admin/menu/${id}`);
    return res.data;
  },

  getReviews: async () => {
    const res = await api.get('/admin/reviews');
    return res.data;
  },

  approveReview: async (id) => {
    const res = await api.patch(`/admin/reviews/${id}/approve`);
    return res.data;
  },

  rejectReview: async (id) => {
    const res = await api.patch(`/admin/reviews/${id}/reject`);
    return res.data;
  },

  deleteReview: async (id) => {
    const res = await api.delete(`/admin/reviews/${id}`);
    return res.data;
  },
};

// Public Menu Service
export const menuService = {
  getMenu: async (params = {}) => {
    const res = await api.get('/menu', { params });
    return res.data;
  },
};

// Public & Authenticated Reviews Service
export const reviewService = {
  getReviews: async () => {
    const res = await api.get('/reviews');
    return res.data;
  },

  submitReview: async (reviewData) => {
    const res = await api.post('/reviews', reviewData);
    return res.data;
  },
};

// AI Dining Concierge Service
export const aiService = {
  chat: async (message, history = []) => {
    const res = await api.post('/ai/chat', { message, history });
    return res.data;
  },
};

export default api;
