'use client';

import React, { useState, useEffect, useMemo, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import { Category, Product, StoreSettings } from '@/lib/types';

function ShopContent() {
  const searchParams = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const [category, setCategory] = useState(searchParams.get('category') || '');

  useEffect(() => {
    setCategory(searchParams.get('category') || '');
  }, [searchParams]);

  useEffect(() => {
    fetch('/api/data')
      .then((res) => res.json())
      .then((res) => {
        if (res.success && res.data) {
          setProducts(res.data.products || []);
          setCategories(res.data.categories || []);
          setSettings(res.data.settings || null);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  // Category chips: only categories that have products.
  const shopCategories = useMemo(
    () =>
      categories.filter((cat) =>
        products.some(
          (p) =>
            p.category.toLowerCase() === cat.name.toLowerCase() ||
            p.category.toLowerCase() === cat.slug.toLowerCase()
        )
      ),
    [categories, products]
  );

  const shown = useMemo(() => {
    let list = products;
    if (category) {
      const c = category.toLowerCase();
      list = list.filter(
        (p) => p.category.toLowerCase() === c || p.slug.toLowerCase() === c
      );
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.shortDescription?.toLowerCase().includes(q)
      );
    }
    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      return Number(b.isFeatured) - Number(a.isFeatured) || a.sortOrder - b.sortOrder;
    });
  }, [products, category, searchQuery, sortBy]);

  const navCategories = shopCategories.map((c) => ({ name: c.name, slug: c.slug }));

  const chip = (active: boolean) =>
    `inline-flex min-h-11 items-center rounded-full border px-4 text-[15px] font-medium transition-colors ${
      active
        ? 'border-[#171412] bg-[#171412] text-white'
        : 'border-[#E3D7C3] bg-white text-[#171412] hover:border-[#BA8E42]'
    }`;

  return (
    <div className="flex flex-col min-h-screen bg-[#FAF6EF] text-[#171412]">
      <Navbar
        whatsappNumber={settings?.whatsappNumber}
        displayWhatsappNumber={settings?.displayWhatsappNumber}
        logoUrl={settings?.logoUrl}
        categories={navCategories}
      />

      <main className="flex-1">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-14">
          <h1 className="font-serif text-3xl sm:text-4xl font-medium">
            {category || 'Shop all products'}
          </h1>
          <p className="mt-2 text-base text-[#6F675C]">
            Order on WhatsApp. Cash on delivery across Bangladesh.
          </p>

          {/* Category filter chips */}
          <div className="mt-7 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
            <button type="button" onClick={() => setCategory('')} className={chip(!category)}>
              All products
            </button>
            {shopCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.name)}
                className={chip(category.toLowerCase() === cat.name.toLowerCase())}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Search + sort */}
          <div className="mt-4 flex flex-col sm:flex-row gap-3">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products"
              aria-label="Search products"
              className="min-h-11 flex-1 rounded-lg border border-[#E3D7C3] bg-white px-4 text-[15px] outline-none focus:border-[#BA8E42]"
            />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort products"
              className="min-h-11 rounded-lg border border-[#E3D7C3] bg-white px-3 text-[15px] outline-none focus:border-[#BA8E42]"
            >
              <option value="featured">Featured first</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="name">Name: A to Z</option>
            </select>
          </div>

          {!loading && (
            <p className="mt-5 text-sm text-[#6F675C]">
              {shown.length} {shown.length === 1 ? 'product' : 'products'}
              {category ? ` in ${category}` : ''}
            </p>
          )}

          {loading ? (
            <p className="mt-10 text-[#6F675C]">Loading products…</p>
          ) : shown.length > 0 ? (
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {shown.map((product, i) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  whatsappNumber={settings?.whatsappNumber}
                  source="shop"
                  priority={i === 0}
                />
              ))}
            </div>
          ) : (
            <div className="mt-10 border-t border-[#E3D7C3] pt-8">
              <p className="text-base">No products found.</p>
              <button
                type="button"
                onClick={() => {
                  setCategory('');
                  setSearchQuery('');
                }}
                className="mt-2 py-1.5 font-medium underline decoration-[#BA8E42] decoration-2 underline-offset-4"
              >
                See all products
              </button>
              <span className="mx-2 text-[#6F675C]">·</span>
              <Link href="/" className="py-1.5 font-medium underline decoration-[#BA8E42] decoration-2 underline-offset-4">
                Back to home
              </Link>
            </div>
          )}
        </div>
      </main>

      <Footer settings={settings || undefined} categories={navCategories} />
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense>
      <ShopContent />
    </Suspense>
  );
}
