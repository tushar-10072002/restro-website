import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import ReservationModal from '../components/ReservationModal';
import { bookingService } from '../services/api';

vi.mock('../services/api', () => ({
  bookingService: {
    getAvailability: vi.fn().mockResolvedValue({
      isClosed: false,
      availableSlots: ['19:00', '20:00'],
      slots: [
        { time: '19:00', available: true, remainingTables: 5 },
        { time: '20:00', available: true, remainingTables: 4 },
      ],
    }),
    createBooking: vi.fn().mockResolvedValue({
      success: true,
      booking: {
        bookingCode: 'RES-999111',
        name: 'Test Guest',
        date: '2026-12-20',
        time: '19:00',
        guests: 2,
        email: 'guest@example.com',
      },
    }),
  },
}));

describe('ReservationModal component', () => {
  it('displays preselected dish message and validates empty submission', async () => {
    const onClose = vi.fn();
    render(
      <ReservationModal
        isOpen
        onClose={onClose}
        preselectedDish={{ title: 'Grilled Ribeye Steak' }}
      />
    );

    expect(screen.getByText(/Grilled Ribeye Steak/i)).toBeInTheDocument();
    expect(bookingService.getAvailability).toHaveBeenCalled();

    const submitBtn = screen.getByRole('button', { name: /confirm table reservation/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText(/name must be at least 2 characters/i)).toBeInTheDocument();
    });
  });
});
