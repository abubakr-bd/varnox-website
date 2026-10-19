'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import ProductCard from './ProductCard';
import { Product } from '@/lib/types';

interface ProductSectionCarouselProps {
  viewMoreHref: string;
  products: Product[];
  whatsappNumber?: string;
  source?: string;
}

export default function ProductSectionCarousel({
  viewMoreHref,
  products,
  whatsappNumber,
  source = 'section_carousel',
}: ProductSectionCarouselProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const scrollLeft = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({
        left: -scrollContainerRef.current.clientWidth * 0.85,
        behavior: 'smooth',
      });
    }
  };

  const scrollRight = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({
        left: scrollContainerRef.current.clientWidth * 0.85,
        behavior: 'smooth',
      });
    }
  };

  return (
    <div className="space-y-3">
      {/* Section Header: [View more >] ......... [ « ] [ » ] */}
      <div className="flex items-center justify-between px-3 sm:px-4">
        <Link
          href={viewMoreHref}
          className="text-xs sm:text-sm font-medium text-[#2A2B25] hover:text-[#BA8E42] inline-flex items-center gap-0.5 transition-colors group"
        >
          <span>View more</span>
          <ChevronRight className="w-3.5 h-3.5 stroke-[2] group-hover:translate-x-0.5 transition-transform" />
        </Link>

        {/* Carousel Navigation Buttons « » */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={scrollLeft}
            aria-label="Previous products"
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-md bg-white border border-gray-200 text-gray-500 hover:text-[#1C1917] hover:border-gray-400 flex items-center justify-center text-xs font-serif transition-colors shadow-2xs active:scale-95"
          >
            «
          </button>
          <button
            type="button"
            onClick={scrollRight}
            aria-label="Next products"
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-md bg-white border border-gray-200 text-gray-500 hover:text-[#1C1917] hover:border-gray-400 flex items-center justify-center text-xs font-serif transition-colors shadow-2xs active:scale-95"
          >
            »
          </button>
        </div>
      </div>

      {/* 2-Column Responsive Layout: Scrollable on mobile, grid on desktop */}
      <div
        ref={scrollContainerRef}
        className="flex lg:grid lg:grid-cols-4 gap-2.5 sm:gap-4 overflow-x-auto no-scrollbar px-3 sm:px-4 pb-2 snap-x snap-mandatory"
      >
        {products.map((product) => (
          <div
            key={product.id}
            className="w-[calc(50%-5px)] sm:w-[calc(33.33%-10px)] lg:w-auto shrink-0 snap-start"
          >
            <ProductCard
              product={product}
              whatsappNumber={whatsappNumber}
              source={source}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
