import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, RefreshCw } from 'lucide-react';
import SectionHeading from '../components/SectionHeading';
import DishCard from '../components/DishCard';
import { DishCardSkeleton } from '../components/SkeletonLoader';
import { menuService } from '../services/api';
import { dishes as fallbackDishes } from '../data/data';

export default function SignatureDishes({ onSelectDish }) {
  const [activeCategory, setActiveCategory] = useState('All');
  const [dishes, setDishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const categories = ['All', 'Mains', 'Starters'];

  const fetchDishes = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await menuService.getMenu({ signatureOnly: true });
      setDishes(data.dishes && data.dishes.length > 0 ? data.dishes : fallbackDishes);
    } catch (err) {
      setError('Could not load live menu from server. Showing chef favorites.');
      setDishes(fallbackDishes);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDishes();
  }, []);

  const filteredDishes =
    activeCategory === 'All'
      ? dishes
      : dishes.filter((d) => d.category?.toLowerCase() === activeCategory.toLowerCase());

  return (
    <section id="dishes" className="py-20 md:py-32 bg-white dark:bg-zinc-950 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <SectionHeading
          eyebrow="CHEF'S SIGNATURE SELECTION"
          title="Discover our signature dishes"
          subtitle="Carefully handcrafted culinary creations prepared with the freshest seasonal produce and authentic recipes."
          className="mb-10"
        />

        {/* Filter Category Tabs */}
        <div className="flex items-center justify-center gap-2 mb-10 flex-wrap">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-5 py-2 rounded-full text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer ${
                activeCategory === cat
                  ? 'bg-[#FF6B00] text-white shadow-md shadow-[#FF6B00]/25'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Error notice with retry */}
        {error && (
          <div className="max-w-xl mx-auto mb-8 p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center justify-between gap-3">
            <span className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
              {error}
            </span>
            <button
              onClick={fetchDishes}
              className="inline-flex items-center gap-1 font-bold text-[#FF6B00] hover:underline shrink-0 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Retry
            </button>
          </div>
        )}

        {/* 4-Column Grid with Skeletons or Live Dishes */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 lg:gap-7">
            {Array.from({ length: 8 }).map((_, idx) => (
              <DishCardSkeleton key={idx} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 lg:gap-7">
            {filteredDishes.map((dish, index) => (
              <DishCard
                key={dish.id || dish.title}
                dish={dish}
                index={index}
                onSelect={onSelectDish}
              />
            ))}
          </div>
        )}

        {/* Link to Full /menu page */}
        <div className="mt-12 text-center">
          <Link
            to="/menu"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-zinc-900 text-white hover:bg-[#FF6B00] text-sm font-bold shadow-md transition-all group"
          >
            <span>Explore Full Menu & Dietary Filters</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}
