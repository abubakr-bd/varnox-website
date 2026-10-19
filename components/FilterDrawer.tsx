'use client';

import React from 'react';
import { X, RotateCcw, Check } from 'lucide-react';
import { Category, FragranceFamily, Gender } from '@/lib/types';

interface FilterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  categories: Category[];
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  selectedGender: string;
  onSelectGender: (gender: string) => void;
  selectedFamily: string;
  onSelectFamily: (fam: string) => void;
  minPrice: number;
  maxPrice: number;
  priceRange: [number, number];
  onPriceChange: (range: [number, number]) => void;
  sortBy: string;
  onSortChange: (sort: string) => void;
  onReset: () => void;
  totalFilteredCount: number;
}

const FAMILIES: FragranceFamily[] = [
  'Woody',
  'Fresh',
  'Floral',
  'Sweet',
  'Oud',
  'Citrus',
  'Musky',
  'Oriental',
];

const GENDERS: Gender[] = ['Men', 'Women', 'Unisex'];

export default function FilterDrawer({
  isOpen,
  onClose,
  categories,
  selectedCategory,
  onSelectCategory,
  selectedGender,
  onSelectGender,
  selectedFamily,
  onSelectFamily,
  minPrice,
  maxPrice,
  priceRange,
  onPriceChange,
  sortBy,
  onSortChange,
  onReset,
  totalFilteredCount,
}: FilterDrawerProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop with light dismiss */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Bottom Sheet on Mobile / Slide Drawer */}
      <div className="fixed inset-x-0 bottom-0 sm:inset-y-0 sm:right-0 sm:left-auto max-h-[88vh] sm:max-h-full sm:w-[380px] bg-[#FAF7F2] rounded-t-2xl sm:rounded-none shadow-2xl flex flex-col z-50 animate-in slide-in-from-bottom sm:slide-in-from-right duration-300">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#EFE8E1] flex items-center justify-between bg-white/70">
          <div>
            <h3 className="font-serif text-lg font-medium text-[#1C1917]">
              Filter & Sort
            </h3>
            <p className="text-xs text-[#6B6864]">
              {totalFilteredCount} fragrances matching criteria
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onReset}
              className="text-xs text-[#C87D87] hover:underline flex items-center gap-1 font-medium px-2 py-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-[#FBEAD6]/50 text-[#1C1917]"
              aria-label="Close filters"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Filter Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-6">
          {/* Sort By */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#6B7556] mb-2.5">
              Sort By
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { value: 'popular', label: 'Most Popular' },
                { value: 'newest', label: 'Newest Arrivals' },
                { value: 'price-asc', label: 'Price: Low → High' },
                { value: 'price-desc', label: 'Price: High → Low' },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onSortChange(opt.value)}
                  className={`text-xs px-3 py-2 rounded-lg border text-left transition-all ${
                    sortBy === opt.value
                      ? 'border-[#C87D87] bg-[#FBEAD6]/60 text-[#1C1917] font-semibold'
                      : 'border-[#EFE8E1] bg-white text-[#6B6864] hover:border-[#E5BCA9]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Gender */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#6B7556] mb-2.5">
              Gender Classification
            </label>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onSelectGender('')}
                className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                  !selectedGender
                    ? 'border-[#C87D87] bg-[#C87D87] text-white font-medium'
                    : 'border-[#EFE8E1] bg-white text-[#1C1917] hover:border-[#C87D87]'
                }`}
              >
                All Genders
              </button>
              {GENDERS.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => onSelectGender(selectedGender === g ? '' : g)}
                  className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                    selectedGender === g
                      ? 'border-[#C87D87] bg-[#C87D87] text-white font-medium'
                      : 'border-[#EFE8E1] bg-white text-[#1C1917] hover:border-[#C87D87]'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          {/* Fragrance Family */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#6B7556] mb-2.5">
              Fragrance Family (Notes)
            </label>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => onSelectFamily('')}
                className={`text-xs px-2.5 py-1.5 rounded-md border transition-all ${
                  !selectedFamily
                    ? 'border-[#6B7556] bg-[#6B7556] text-[#FBEAD6] font-medium'
                    : 'border-[#EFE8E1] bg-white text-[#1C1917] hover:border-[#6B7556]'
                }`}
              >
                All Families
              </button>
              {FAMILIES.map((fam) => (
                <button
                  key={fam}
                  type="button"
                  onClick={() => onSelectFamily(selectedFamily === fam ? '' : fam)}
                  className={`text-xs px-2.5 py-1.5 rounded-md border transition-all ${
                    selectedFamily === fam
                      ? 'border-[#6B7556] bg-[#6B7556] text-[#FBEAD6] font-medium'
                      : 'border-[#EFE8E1] bg-white text-[#1C1917] hover:border-[#6B7556]'
                  }`}
                >
                  {fam}
                </button>
              ))}
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#6B7556] mb-2.5">
              Product Category
            </label>
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => onSelectCategory('')}
                className={`w-full flex items-center justify-between text-xs px-3 py-2 rounded-lg border text-left transition-all ${
                  !selectedCategory
                    ? 'border-[#C87D87] bg-[#FBEAD6]/50 font-semibold text-[#1C1917]'
                    : 'border-[#EFE8E1] bg-white text-[#6B6864] hover:bg-gray-50'
                }`}
              >
                <span>All Categories</span>
                {!selectedCategory && <Check className="w-3.5 h-3.5 text-[#C87D87]" />}
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() =>
                    onSelectCategory(
                      selectedCategory.toLowerCase() === cat.name.toLowerCase() ? '' : cat.name
                    )
                  }
                  className={`w-full flex items-center justify-between text-xs px-3 py-2 rounded-lg border text-left transition-all ${
                    selectedCategory.toLowerCase() === cat.name.toLowerCase()
                      ? 'border-[#C87D87] bg-[#FBEAD6]/50 font-semibold text-[#1C1917]'
                      : 'border-[#EFE8E1] bg-white text-[#6B6864] hover:bg-gray-50'
                  }`}
                >
                  <span>{cat.name}</span>
                  {selectedCategory.toLowerCase() === cat.name.toLowerCase() && (
                    <Check className="w-3.5 h-3.5 text-[#C87D87]" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Price Range */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#6B7556]">
                Maximum Price
              </label>
              <span className="text-xs font-bold text-[#1C1917]">
                ৳{priceRange[1].toLocaleString()}
              </span>
            </div>
            <input
              type="range"
              min={minPrice}
              max={maxPrice > minPrice ? maxPrice : minPrice + 5000}
              step={100}
              value={priceRange[1]}
              onChange={(e) => onPriceChange([priceRange[0], Number(e.target.value)])}
              className="w-full accent-[#C87D87] h-1.5 bg-[#E5BCA9]/50 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-[#8A8580] mt-1">
              <span>৳{minPrice.toLocaleString()}</span>
              <span>৳{maxPrice.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-[#EFE8E1] bg-white">
          <button
            type="button"
            onClick={onClose}
            className="w-full bg-[#1C1917] hover:bg-[#333333] text-white py-3 rounded-xl text-sm font-semibold shadow-md active:scale-98 transition-all"
          >
            Show {totalFilteredCount} Fragrances
          </button>
        </div>
      </div>
    </div>
  );
}
