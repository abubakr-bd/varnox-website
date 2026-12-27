'use client';

import React, { useState, useEffect, useMemo, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import { Product, StoreSettings } from '@/lib/types';

function ShopContent() {
  const searchParams = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured');

  const categoryParam = searchParams.get('category') || '';

  useEffect(() => {
    fetch('/api/data')
      .then((res) => res.json())
      .then((res) => {
        if (res.success && res.data) {
          setProducts(res.data.products || []);
          setSettings(res.data.settings || null);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const shown = useMemo(() => {
    let list = products;
    if (categoryParam) {
      const c = categoryParam.toLowerCase();
      list = list.filter(
        (p) => p.category.toLowerCase() === c || p.slug.toLowerCase() === c
      );
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.shortDescription?.toLowerCase().includes(q)
      );
    }
    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      return a.sortOrder - b.sortOrder;
    });
  }, [products, categoryParam, searchQuery, sortBy]);

  // Search and sorting only earn their place once there are enough products.
  const showTools = products.length > 4;

  return (
    <div className="flex flex-col min-h-screen bg-[#FAF6EF] text-[#171412]">
      <Navbar
        whatsappNumber={settings?.whatsappNumber}
        displayWhatsappNumber={settings?.displayWhatsappNumber}
        logoUrl={settings?.logoUrl}
      />

      <main className="flex-1">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-14">
          <h1 className="font-serif text-3xl sm:text-4xl font-medium">Shop</h1>
          <p className="mt-2 text-base text-[#6F675C]">
            Order on WhatsApp. Cash on delivery across Bangladesh.
          </p>

          {showTools && (
            <div className="mt-6 flex flex-col sm:flex-row gap-3">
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
              </select>
            </div>
          )}

          {loading ? (
            <p className="mt-10 text-[#6F675C]">Loading products…</p>
          ) : shown.length > 0 ? (
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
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
              <p className="text-base">No products here right now.</p>
              <Link
                href="/"
                className="mt-2 inline-block py-1.5 font-medium underline decoration-[#BA8E42] decoration-2 underline-offset-4"
              >
                See the Discovery Kit
              </Link>
            </div>
          )}
        </div>
      </main>

      <Footer settings={settings || undefined} />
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
