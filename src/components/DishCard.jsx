import React from 'react';
import { motion } from 'framer-motion';
import { Plus, Leaf, Flame, WheatOff } from 'lucide-react';

export function formatDishPrice(price) {
  if (typeof price === 'string') {
    return price.startsWith('$') ? price : `$${price}`;
  }
  const num = Number(price);
  if (Number.isNaN(num)) return '$0';
  return Number.isInteger(num) ? `$${num}` : `$${num.toFixed(2)}`;
}

export default function DishCard({ dish, onSelect, index = 0, showDescription = false }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 25 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.06, 0.36) }}
      whileHover={{ y: -6 }}
      className="group relative bg-white dark:bg-zinc-900 rounded-3xl p-5 border border-zinc-100 dark:border-zinc-800 shadow-sm hover:shadow-xl hover:border-orange-200/80 dark:hover:border-orange-800/80 transition-all duration-300 flex flex-col items-center text-center justify-between"
    >
      <div className="w-full flex flex-col items-center">
        {/* Top Row: Category badge + Dietary icons */}
        <div className="w-full flex items-center justify-between min-h-[22px] mb-1">
          {dish.category ? (
            <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800 px-2.5 py-0.5 rounded-full">
              {dish.category}
            </span>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-1">
            {dish.isVeg && (
              <span
                title="Vegetarian"
                aria-label="Vegetarian"
                className="w-5 h-5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-200/70 dark:border-emerald-800 flex items-center justify-center"
              >
                <Leaf className="w-3 h-3" />
              </span>
            )}
            {dish.isSpicy && (
              <span
                title="Spicy"
                aria-label="Spicy"
                className="w-5 h-5 rounded-full bg-red-50 dark:bg-red-950/60 text-red-500 dark:text-red-400 border border-red-200/70 dark:border-red-800 flex items-center justify-center"
              >
                <Flame className="w-3 h-3" />
              </span>
            )}
            {dish.isGlutenFree && (
              <span
                title="Gluten-Free"
                aria-label="Gluten-Free"
                className="w-5 h-5 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 border border-amber-200/70 dark:border-amber-800 flex items-center justify-center"
              >
                <WheatOff className="w-3 h-3" />
              </span>
            )}
          </div>
        </div>

        {/* Circular Image Container */}
        <div className="relative w-36 h-36 sm:w-40 sm:h-40 my-3 rounded-full overflow-hidden p-2 transition-transform duration-500 group-hover:scale-105">
          <div className="absolute inset-0 rounded-full bg-gradient-to-b from-orange-50 to-orange-100/50 dark:from-zinc-800 dark:to-zinc-800/60 -z-10 group-hover:from-orange-100 group-hover:to-orange-200/60 dark:group-hover:from-orange-950/40 transition-colors" />
          <img
            src={dish.img}
            alt={dish.title}
            className="w-full h-full object-contain filter drop-shadow-md transition-transform duration-500 group-hover:rotate-3"
            loading="lazy"
          />
        </div>

        {/* Dish Title & Optional Description */}
        <h3 className="font-bold text-zinc-900 dark:text-zinc-100 text-base sm:text-lg group-hover:text-[#FF6B00] transition-colors line-clamp-1 mt-1">
          {dish.title}
        </h3>

        {showDescription && dish.description && (
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1.5 line-clamp-2 leading-relaxed">
            {dish.description}
          </p>
        )}
      </div>

      {/* Price & Action */}
      <div className="mt-4 flex items-center justify-between w-full pt-3 border-t border-zinc-100 dark:border-zinc-800">
        <span className="text-xl font-extrabold text-[#FF6B00]">
          {formatDishPrice(dish.price)}
        </span>

        <button
          onClick={() => onSelect && onSelect(dish)}
          className="w-9 h-9 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 flex items-center justify-center hover:bg-[#FF6B00] hover:text-white transition-all shadow-sm hover:shadow-md cursor-pointer"
          title="Book table for this dish"
          aria-label={`Order or reserve ${dish.title}`}
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
}
