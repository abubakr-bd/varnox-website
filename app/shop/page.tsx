'use client';

import React, { useState, useEffect, useMemo, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  SlidersHorizontal,
  Search,
  RotateCcw,
  Sparkles,
  ArrowRight,
  ChevronDown,
  Layers,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import FilterDrawer from '@/components/FilterDrawer';
import { Product, Category, StoreSettings } from '@/lib/types';
import { formatBDT } from '@/lib/whatsapp';

function ShopContent() {
  const searchParams = useSearchParams();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [loading, setLoading] = useState(true);

  // Filters state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedGender, setSelectedGender] = useState('');
  const [selectedFamily, setSelectedFamily] = useState('');
  const [selectedBadge, setSelectedBadge] = useState('');
  const [sortBy, setSortBy] = useState('popular');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 10000]);
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);

  // Read URL query parameters on mount
  useEffect(() => {
    const cat = searchParams.get('category');
    const gen = searchParams.get('gender');
    const fam = searchParams.get('family');
    const badge = searchParams.get('badge');
    const q = searchParams.get('q');

    if (cat) setSelectedCategory(cat);
    if (gen) setSelectedGender(gen);
    if (fam) setSelectedFamily(fam);
    if (badge) setSelectedBadge(badge);
    if (q) setSearchQuery(q);
  }, [searchParams]);

  // Fetch live store data
  useEffect(() => {
    fetch('/api/data')
      .then((res) => res.json())
      .then((res) => {
        if (res.success && res.data) {
          setProducts(res.data.products || []);
          setCategories(res.data.categories || []);
          setSettings(res.data.settings || null);

          // Calculate initial max price
          const prices = (res.data.products || []).map((p: Product) => p.price);
          const maxP = prices.length ? Math.max(...prices) : 5000;
          setPriceRange([0, Math.ceil(maxP / 500) * 500]);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  // Filtered & Sorted products
  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        // Search query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const match =
            p.name.toLowerCase().includes(q) ||
            p.shortDescription?.toLowerCase().includes(q) ||
            p.description?.toLowerCase().includes(q) ||
            p.fragranceFamily?.toLowerCase().includes(q) ||
            p.topNotes?.some((n) => n.toLowerCase().includes(q)) ||
            p.middleNotes?.some((n) => n.toLowerCase().includes(q)) ||
            p.baseNotes?.some((n) => n.toLowerCase().includes(q));
          if (!match) return false;
        }

        // Category filter
        if (selectedCategory) {
          const catLower = selectedCategory.toLowerCase();
          if (
            p.category.toLowerCase() !== catLower &&
            p.slug.toLowerCase() !== catLower
          ) {
            return false;
          }
        }

        // Gender filter
        if (selectedGender && p.gender.toLowerCase() !== selectedGender.toLowerCase()) {
          return false;
        }

        // Fragrance family
        if (selectedFamily && p.fragranceFamily.toLowerCase() !== selectedFamily.toLowerCase()) {
          return false;
        }

        // Badge / query filter (e.g. bestseller or new)
        if (selectedBadge) {
          if (selectedBadge === 'bestseller' && !p.isBestSeller) return false;
          if (selectedBadge === 'new' && !p.isNew) return false;
        }

        // Price filter
        if (p.price > priceRange[1]) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        if (sortBy === 'newest') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        // default: popular / best seller / sort order
        if (a.isBestSeller && !b.isBestSeller) return -1;
        if (!a.isBestSeller && b.isBestSeller) return 1;
        return a.sortOrder - b.sortOrder;
      });
  }, [
    products,
    searchQuery,
    selectedCategory,
    selectedGender,
    selectedFamily,
    selectedBadge,
    priceRange,
    sortBy,
  ]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('');
    setSelectedGender('');
    setSelectedFamily('');
    setSelectedBadge('');
    setSortBy('popular');
    const prices = products.map((p) => p.price);
    const maxP = prices.length ? Math.max(...prices) : 5000;
    setPriceRange([0, Math.ceil(maxP / 500) * 500]);
  };

  const hasActiveFilters =
    Boolean(searchQuery) ||
    Boolean(selectedCategory) ||
    Boolean(selectedGender) ||
    Boolean(selectedFamily) ||
    Boolean(selectedBadge);

  const maxProductPrice = useMemo(() => {
    const prices = products.map((p) => p.price);
    return prices.length ? Math.max(...prices) : 5000;
  }, [products]);

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar
        whatsappNumber={settings?.whatsappNumber}
        displayWhatsappNumber={settings?.displayWhatsappNumber}
        facebookUrl={settings?.facebookUrl}
        instagramUrl={settings?.instagramUrl}
        logoUrl={settings?.logoUrl}
      />



      <main className="flex-1 bg-[#FAF7F2] py-6 sm:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header Title */}
          <div className="text-center sm:text-left mb-6 sm:mb-8">
            <span className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#6B7556]">
              Atelier Fragrance Library
            </span>
            <h1 className="font-serif text-2xl sm:text-4xl font-medium text-[#1C1917] mt-1">
              {selectedCategory
                ? `${selectedCategory} Collection`
                : selectedGender
                ? `${selectedGender}’s Fragrances`
                : selectedFamily
                ? `${selectedFamily} Fragrance Family`
                : selectedBadge === 'bestseller'
                ? 'Best Selling Fragrances'
                : selectedBadge === 'new'
                ? 'New Arrivals'
                : 'All Fragrances'}
            </h1>
            <p className="text-xs sm:text-sm text-[#6B6864] mt-1 max-w-xl">
              Discover extrait de parfums and concentrated attars. Tap any fragrance to view olfactory notes and order directly on WhatsApp.
            </p>
          </div>

          {/* Search & Filter Trigger Bar */}
          <div className="bg-white p-3 sm:p-4 rounded-xl sm:rounded-2xl border border-[#EFE8E1] shadow-2xs mb-6 flex flex-col sm:flex-row items-center justify-between gap-3">
            {/* Search Input */}
            <div className="relative w-full sm:max-w-md">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#C87D87]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search notes, names or family..."
                className="w-full bg-[#FAF7F2] border border-[#E5BCA9]/40 rounded-xl pl-10 pr-4 py-2 text-xs sm:text-sm text-[#1C1917] placeholder-[#8A8580] focus:outline-none focus:border-[#C87D87]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#8A8580] hover:text-[#1C1917]"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Quick Actions (Filter Drawer Trigger & Desktop Sort) */}
            <div className="flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto">
              {/* Filter Trigger Button */}
              <button
                type="button"
                onClick={() => setIsFilterDrawerOpen(true)}
                className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${
                  hasActiveFilters
                    ? 'bg-[#C87D87] text-white border-[#C87D87]'
                    : 'bg-[#FAF7F2] text-[#1C1917] border-[#E5BCA9]/60 hover:bg-[#FBEAD6]/50'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Filters {hasActiveFilters && `(Active)`}</span>
              </button>

              {/* Desktop Sort Dropdown */}
              <div className="hidden sm:flex items-center gap-2">
                <span className="text-xs text-[#6B6864]">Sort:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-xl px-3 py-2 text-xs font-medium text-[#1C1917] focus:outline-none focus:border-[#C87D87] cursor-pointer"
                >
                  <option value="popular">Most Popular</option>
                  <option value="newest">Newest Arrivals</option>
                  <option value="price-asc">Price: Low → High</option>
                  <option value="price-desc">Price: High → Low</option>
                </select>
              </div>

              {/* Active Filters Reset */}
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="text-xs text-[#C87D87] hover:underline p-1 flex items-center gap-1 font-medium"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span className="hidden sm:inline">Reset</span>
                </button>
              )}
            </div>
          </div>

          {/* Quick Category Chips for Fast Browsing */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-3 mb-6">
            <button
              type="button"
              onClick={() => setSelectedCategory('')}
              className={`shrink-0 text-xs px-3.5 py-1.5 rounded-full border transition-all ${
                !selectedCategory
                  ? 'bg-[#1C1917] text-white border-[#1C1917] font-semibold'
                  : 'bg-white text-[#6B6864] border-[#EFE8E1] hover:border-[#E5BCA9]'
              }`}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() =>
                  setSelectedCategory(
                    selectedCategory.toLowerCase() === cat.name.toLowerCase() ? '' : cat.name
                  )
                }
                className={`shrink-0 text-xs px-3.5 py-1.5 rounded-full border transition-all ${
                  selectedCategory.toLowerCase() === cat.name.toLowerCase()
                    ? 'bg-[#C87D87] text-white border-[#C87D87] font-semibold'
                    : 'bg-white text-[#6B6864] border-[#EFE8E1] hover:border-[#E5BCA9]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Product Grid: 2 Columns Mobile, 3 Cols Tablet, 4 Cols Desktop */}
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="bg-white rounded-2xl border border-[#EFE8E1] p-4 h-72 animate-pulse flex flex-col justify-between"
                >
                  <div className="w-full aspect-square bg-[#FAF7F2] rounded-xl" />
                  <div className="space-y-2 mt-3">
                    <div className="h-4 bg-gray-200 rounded w-3/4" />
                    <div className="h-3 bg-gray-100 rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            /* Smart Empty States */
            <div className="bg-white rounded-2xl border border-[#EFE8E1] p-8 sm:p-12 text-center max-w-lg mx-auto my-8">
              <div className="w-16 h-16 rounded-full bg-[#FBEAD6] text-[#C87D87] flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-8 h-8" />
              </div>
              <h3 className="font-serif text-xl sm:text-2xl font-medium text-[#1C1917]">
                {searchQuery
                  ? 'No scent matched your search.'
                  : 'Something new is coming.'}
              </h3>
              <p className="text-xs sm:text-sm text-[#6B6864] mt-2 leading-relaxed">
                {searchQuery
                  ? `We could not find fragrances matching "${searchQuery}". Try searching for notes like Oud, Amber, Vanilla, or Rose.`
                  : 'Our atelier is continuously blending new seasonal extraits and artisanal batches.'}
              </p>
              <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#1C1917] text-white px-6 py-2.5 rounded-full text-xs font-semibold hover:bg-[#C87D87] transition-colors"
                >
                  <span>Browse all fragrances</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  whatsappNumber={settings?.whatsappNumber}
                  source="shop_grid"
                />
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Mobile Bottom-Sheet Filter Drawer */}
      <FilterDrawer
        isOpen={isFilterDrawerOpen}
        onClose={() => setIsFilterDrawerOpen(false)}
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        selectedGender={selectedGender}
        onSelectGender={setSelectedGender}
        selectedFamily={selectedFamily}
        onSelectFamily={setSelectedFamily}
        minPrice={0}
        maxPrice={maxProductPrice}
        priceRange={priceRange}
        onPriceChange={setPriceRange}
        sortBy={sortBy}
        onSortChange={setSortBy}
        onReset={handleResetFilters}
        totalFilteredCount={filteredProducts.length}
      />

      <Footer />
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center text-xs text-[#6B6864]">
          Loading fragrance boutique...
        </div>
      }
    >
      <ShopContent />
    </Suspense>
  );
}
