import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import DishCard, { formatDishPrice } from '../components/DishCard';

describe('formatDishPrice utility', () => {
  it('formats integer and decimal numeric prices cleanly', () => {
    expect(formatDishPrice(24)).toBe('$24');
    expect(formatDishPrice(24.5)).toBe('$24.50');
  });

  it('preserves already formatted string prices', () => {
    expect(formatDishPrice('$29')).toBe('$29');
    expect(formatDishPrice('18')).toBe('$18');
  });
});

describe('DishCard component', () => {
  const sampleDish = {
    id: 'dish-1',
    title: 'Mushroom Risotto',
    category: 'Mains',
    price: 22,
    img: '/assets/dish2.png',
    isVeg: true,
    isSpicy: false,
    isGlutenFree: true,
  };

  it('renders dish details, dietary indicators, and triggers onSelect', () => {
    const onSelect = vi.fn();
    render(<DishCard dish={sampleDish} onSelect={onSelect} />);

    expect(screen.getByText('Mushroom Risotto')).toBeInTheDocument();
    expect(screen.getByText('$22')).toBeInTheDocument();
    expect(screen.getByText('Mains')).toBeInTheDocument();
    expect(screen.getByLabelText('Vegetarian')).toBeInTheDocument();
    expect(screen.getByLabelText('Gluten-Free')).toBeInTheDocument();

    const reserveBtn = screen.getByRole('button', { name: /order or reserve mushroom risotto/i });
    fireEvent.click(reserveBtn);
    expect(onSelect).toHaveBeenCalledWith(sampleDish);
  });
});
