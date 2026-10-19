'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Search, X, Sparkles, ArrowRight } from 'lucide-react';
import { Product } from '@/lib/types';
import { formatBDT } from '@/lib/whatsapp';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Fetch products when modal opens
  useEffect(() => {
    if (isOpen) {
      setLoading(true);
      fetch('/api/data')
        .then((res) => res.json())
        .then((res) => {
          if (res.success && res.data?.products) {
            setProducts(res.data.products);
          }
        })
        .catch((err) => console.error(err))
        .finally(() => setLoading(false));

      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  // Handle Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!isOpen) return null;

  const filtered = query.trim()
    ? products.filter((p) => {
        const q = query.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.shortDescription?.toLowerCase().includes(q) ||
          p.category?.toLowerCase().includes(q) ||
          p.fragranceFamily?.toLowerCase().includes(q) ||
          p.gender?.toLowerCase().includes(q) ||
          p.topNotes?.some((n) => n.toLowerCase().includes(q)) ||
          p.middleNotes?.some((n) => n.toLowerCase().includes(q)) ||
          p.baseNotes?.some((n) => n.toLowerCase().includes(q))
        );
      })
    : [];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <div className="min-h-screen px-4 text-center flex items-start justify-center pt-16 sm:pt-24 pb-8">
        <div
          className="relative inline-block w-full max-w-xl p-4 sm:p-6 my-4 overflow-hidden text-left align-middle transition-all transform bg-[#FAF7F2] shadow-2xl rounded-2xl border border-[#E5BCA9]/50 z-50"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Search Input Box */}
          <div className="relative flex items-center border-b border-[#EFE8E1] pb-3">
            <Search className="w-5 h-5 text-[#C87D87] mr-3 shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by perfume name, notes (e.g. Saffron, Oud, Rose)..."
              className="w-full bg-transparent text-[#1C1917] placeholder-[#8A8580] text-sm sm:text-base outline-none pr-8"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="p-1 rounded-full text-[#8A8580] hover:text-[#1C1917]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="ml-2 text-xs text-[#6B6864] hover:text-[#1C1917] hidden sm:block bg-white px-2 py-1 rounded border border-[#EFE8E1]"
            >
              ESC
            </button>
          </div>

          {/* Quick Notes Suggestions */}
          {!query && (
            <div className="py-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7556] mb-2">
                Popular Fragrance Inquiries
              </p>
              <div className="flex flex-wrap gap-1.5">
                {['Saffron Noir', 'Sylhet Rain', 'Oud', 'Velvet Rose', 'Fresh', 'Woody', 'Attar', 'Vanilla'].map(
                  (tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setQuery(tag)}
                      className="text-xs bg-white border border-[#EFE8E1] hover:border-[#C87D87] hover:bg-[#FBEAD6]/30 px-2.5 py-1 rounded-full text-[#1C1917] transition-colors"
                    >
                      {tag}
                    </button>
                  )
                )}
              </div>
            </div>
          )}

          {/* Search Results List */}
          <div className="max-h-80 overflow-y-auto mt-2 divide-y divide-[#EFE8E1]">
            {loading ? (
              <div className="py-8 text-center text-xs text-[#6B6864]">
                Loading boutique collection...
              </div>
            ) : query.trim() && filtered.length === 0 ? (
              <div className="py-8 text-center">
                <p className="font-serif text-lg text-[#1C1917]">
                  “No scent matched your search.”
                </p>
                <p className="text-xs text-[#6B6864] mt-1">
                  Try searching for notes like Oud, Amber, Vanilla, or Rose.
                </p>
                <Link
                  href="/shop"
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 mt-4 text-xs font-semibold text-[#C87D87] hover:text-[#A85D67]"
                >
                  <span>Browse all fragrances</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ) : (
              filtered.map((prod) => (
                <Link
                  key={prod.id}
                  href={`/product/${prod.slug}`}
                  onClick={onClose}
                  className="flex items-center gap-3 py-3 hover:bg-[#FBEAD6]/40 px-2 rounded-lg transition-colors group"
                >
                  <div className="relative w-12 h-12 rounded-md overflow-hidden bg-white shrink-0 border border-[#EFE8E1]">
                    <Image
                      src={prod.thumbnail || prod.images[0] || 'https://placehold.co/100'}
                      alt={prod.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform"
                      sizes="48px"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="font-serif text-sm text-[#1C1917] truncate font-medium group-hover:text-[#C87D87]">
                        {prod.name}
                      </p>
                      <span className="text-xs font-semibold text-[#1C1917] ml-2">
                        {formatBDT(prod.price)}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#6B6864] truncate">
                      {prod.shortDescription || `${prod.fragranceFamily} • ${prod.gender}`}
                    </p>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
