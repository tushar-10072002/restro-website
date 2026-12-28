import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  Leaf,
  Flame,
  WheatOff,
  UtensilsCrossed,
  AlertCircle,
  RefreshCw,
  X,
} from 'lucide-react';
import SectionHeading from '../components/SectionHeading';
import DishCard from '../components/DishCard';
import { DishCardSkeleton } from '../components/SkeletonLoader';
import { menuService } from '../services/api';

const CATEGORIES = ['All', 'Starters', 'Mains', 'Desserts', 'Drinks'];

export default function MenuPage({ onSelectDish }) {
  const [dishes, setDishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [isVeg, setIsVeg] = useState(false);
  const [isSpicy, setIsSpicy] = useState(false);
  const [isGlutenFree, setIsGlutenFree] = useState(false);

  const loadMenu = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (category !== 'All') params.category = category;
      if (search.trim()) params.search = search.trim();
      if (isVeg) params.isVeg = 'true';
      if (isSpicy) params.isSpicy = 'true';
      if (isGlutenFree) params.isGlutenFree = 'true';

      const data = await menuService.getMenu(params);
      setDishes(data.dishes || []);
    } catch (err) {
      setError(err.message || 'Could not load the menu. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadMenu();
    }, 200);
    return () => clearTimeout(timer);
  }, [category, search, isVeg, isSpicy, isGlutenFree]);

  const clearFilters = () => {
    setCategory('All');
    setSearch('');
    setIsVeg(false);
    setIsSpicy(false);
    setIsGlutenFree(false);
  };

  const hasActiveFilters =
    category !== 'All' || search.trim() !== '' || isVeg || isSpicy || isGlutenFree;

  return (
    <div className="min-h-screen pt-28 pb-24 bg-zinc-50/40 dark:bg-zinc-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <SectionHeading
          eyebrow="SEASONAL CULINARY CATALOG"
          title="Our Full Menu"
          subtitle="Explore our chef-curated starters, signature mains, artisanal desserts, and botanical drinks."
          className="mb-10"
        />

        {/* Controls Bar: Search, Categories & Dietary Checkboxes */}
        <div className="bg-white dark:bg-zinc-900 rounded-3xl p-5 sm:p-6 border border-zinc-100 dark:border-zinc-800 shadow-sm mb-10 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Category Tabs */}
            <div className="flex items-center gap-2 flex-wrap">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                    category === cat
                      ? 'bg-[#FF6B00] text-white shadow-md shadow-[#FF6B00]/25'
                      : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 hover:text-zinc-900 dark:hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Search Input */}
            <div className="relative w-full lg:w-72">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search dishes, ingredients..."
                aria-label="Search menu dishes"
                className="w-full pl-10 pr-9 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-full text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#FF6B00] transition"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Dietary Filter Pills */}
          <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 mr-1">
                Dietary Filters:
              </span>

              <button
                type="button"
                aria-pressed={isVeg}
                onClick={() => setIsVeg((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                  isVeg
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-400 shadow-xs'
                    : 'bg-white dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:border-emerald-200'
                }`}
              >
                <Leaf className="w-3.5 h-3.5 text-emerald-600" />
                Vegetarian
              </button>

              <button
                type="button"
                aria-pressed={isSpicy}
                onClick={() => setIsSpicy((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                  isSpicy
                    ? 'bg-red-50 dark:bg-red-950/50 border-red-300 dark:border-red-700 text-red-700 dark:text-red-400 shadow-xs'
                    : 'bg-white dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:border-red-200'
                }`}
              >
                <Flame className="w-3.5 h-3.5 text-red-500" />
                Spicy
              </button>

              <button
                type="button"
                aria-pressed={isGlutenFree}
                onClick={() => setIsGlutenFree((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                  isGlutenFree
                    ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-300 shadow-xs'
                    : 'bg-white dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:border-amber-200'
                }`}
              >
                <WheatOff className="w-3.5 h-3.5 text-amber-600" />
                Gluten-Free
              </button>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-bold text-[#FF6B00] hover:underline cursor-pointer"
              >
                Clear all filters
              </button>
            )}
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div className="max-w-xl mx-auto mb-8 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center justify-between gap-3">
            <span className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
              {error}
            </span>
            <button
              onClick={loadMenu}
              className="inline-flex items-center gap-1.5 font-bold text-red-700 hover:underline shrink-0 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" /> Retry
            </button>
          </div>
        )}

        {/* Results Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 lg:gap-7">
            {Array.from({ length: 8 }).map((_, idx) => (
              <DishCardSkeleton key={idx} />
            ))}
          </div>
        ) : dishes.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-100 dark:border-zinc-800 shadow-sm max-w-lg mx-auto px-6"
          >
            <div className="w-16 h-16 rounded-full bg-orange-50 dark:bg-orange-950/60 text-[#FF6B00] flex items-center justify-center mx-auto mb-4">
              <UtensilsCrossed className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 mb-1">No Matching Dishes Found</h3>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-6">
              Try adjusting your search keywords or clearing your dietary filters.
            </p>
            <button
              onClick={clearFilters}
              className="px-6 py-2.5 rounded-full bg-[#FF6B00] text-white text-xs font-bold hover:bg-[#E05E00] transition cursor-pointer"
            >
              Show All Dishes
            </button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 lg:gap-7">
            {dishes.map((dish, index) => (
              <DishCard
                key={dish.id || dish.title}
                dish={dish}
                index={index}
                showDescription
                onSelect={onSelectDish}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
