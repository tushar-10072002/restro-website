import React from 'react';
import Hero from '../sections/Hero';
import About from '../sections/About';
import Features from '../sections/Features';
import SignatureDishes from '../sections/SignatureDishes';
import WhyUs from '../sections/WhyUs';
import Reservation from '../sections/Reservation';
import OpeningHours from '../sections/OpeningHours';
import Testimonials from '../sections/Testimonials';
import Faq from '../sections/Faq';
import CtaBanner from '../sections/CtaBanner';

export default function HomePage({ onOpenBooking }) {
  return (
    <main>
      {/* 2. Hero Section */}
      <Hero onOpenBooking={() => onOpenBooking()} />

      {/* 3. About Section */}
      <About onOpenBooking={() => onOpenBooking()} />

      {/* 4. Features Section */}
      <Features />

      {/* 5. Signature Dishes Section */}
      <SignatureDishes onSelectDish={(dish) => onOpenBooking(dish)} />

      {/* 6. Why Us Section */}
      <WhyUs />

      {/* 7. Reservation Steps Section */}
      <Reservation onOpenBooking={() => onOpenBooking()} />

      {/* 8. Opening Hours Section */}
      <OpeningHours onOpenBooking={() => onOpenBooking()} />

      {/* 9. Testimonials Section */}
      <Testimonials />

      {/* 10. FAQ Section */}
      <Faq />

      {/* 11. CTA Banner Section */}
      <CtaBanner onOpenBooking={() => onOpenBooking()} />
    </main>
  );
}
