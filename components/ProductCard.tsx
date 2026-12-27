'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ShoppingCart, Check, MessageCircle } from 'lucide-react';
import { Product } from '@/lib/types';
import { useCart } from '@/lib/cart/cart-context';
import { formatBDT, buildWhatsAppOrderUrl, trackWhatsAppClick } from '@/lib/whatsapp';

interface ProductCardProps {
  product: Product;
  whatsappNumber?: string;
  source?: string;
  priority?: boolean;
}

export default function ProductCard({
  product,
  whatsappNumber,
  source = 'product_card',
  priority = false,
}: ProductCardProps) {
  const [clicked, setClicked] = useState(false);
  const { addToCart } = useCart();

  const displayImage = product.thumbnail || product.images[0] || 'https://placehold.co/600x600';

  // Format price display (supports range if compareAtPrice is different or clean single price)
  const priceDisplay = product.compareAtPrice && product.compareAtPrice > product.price
    ? `${formatBDT(product.price)} - ${formatBDT(product.compareAtPrice)}`
    : formatBDT(product.price);

  const handleOrder = (e: React.MouseEvent) => {
    e.stopPropagation();
    setClicked(true);
    setTimeout(() => setClicked(false), 2000);

    // Track conversion asynchronously
    trackWhatsAppClick({
      productId: product.id,
      productName: product.name,
      price: product.price,
      size: product.size,
      quantity: 1,
      source,
    });

    // Open WhatsApp pre-filled order
    const url = buildWhatsAppOrderUrl({
      productName: product.name,
      price: product.price,
      size: product.size,
      quantity: 1,
      sku: product.sku,
      whatsappNumber,
    });
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="group relative flex flex-col justify-between bg-white rounded-2xl border border-gray-100/90 shadow-2xs hover:shadow-md transition-all duration-300 p-2.5 sm:p-3 overflow-hidden">
      <div>
        {/* Product Image Area */}
        <Link
          href={`/product/${product.slug}`}
          className="relative block aspect-square w-full overflow-hidden rounded-xl bg-[#F6F6F4]"
        >
          <Image
            src={displayImage}
            alt={product.name}
            fill
            priority={priority}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover img-zoom"
          />

          {/* Micro Brand Stamp on Image */}
          <div className="absolute top-2 left-2 z-10 flex items-center gap-1">
            <span className="text-[8px] font-semibold tracking-wider uppercase text-gray-500 bg-white/80 backdrop-blur-2xs px-1.5 py-0.5 rounded-xs">
              {product.size || '12 ML'}
            </span>
          </div>

          {/* Badge Overlay */}
          {product.badge && (
            <div className="absolute top-2 right-2 z-10">
              <span className="bg-[#BA8E42] text-white text-[9px] font-semibold px-2 py-0.5 rounded-full shadow-2xs tracking-wide">
                {product.badge}
              </span>
            </div>
          )}

          {/* Subtitle / Fragrance Family Micro-Tag at bottom */}
          <div className="absolute bottom-1.5 left-2 z-10">
            <span className="text-[8.5px] font-bold uppercase tracking-wider text-gray-700/80 bg-white/70 backdrop-blur-2xs px-1.5 py-0.5 rounded-xs">
              {product.category}
            </span>
          </div>
        </Link>

        {/* Product Name (2 Lines Max) */}
        <Link href={`/product/${product.slug}`} className="block mt-2.5">
          <h3 className="font-sans text-[13px] sm:text-sm font-semibold text-[#1C1917] leading-tight line-clamp-2 min-h-[34px] sm:min-h-[38px] group-hover:text-[#BA8E42] transition-colors">
            {product.name}
          </h3>
        </Link>

        {/* Pricing in Zahab Gold / Honey Brass Color */}
        <div className="my-1.5">
          <span className="text-sm sm:text-base font-bold text-[#BA8E42] font-sans tracking-tight block">
            {priceDisplay}
          </span>
        </div>
      </div>

      {/* Action Buttons Row: [ Buy Now (WhatsApp) ] [ 🛒 (Add to Bag) ] */}
      <div className="mt-2 pt-1 flex items-center gap-2">
        <button
          type="button"
          onClick={handleOrder}
          className={`flex-1 py-2 sm:py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-200 active:scale-95 text-center shadow-2xs ${
            clicked
              ? 'bg-[#1C1917] text-white'
              : 'bg-[#BA8E42] hover:bg-[#a67c33] text-white'
          }`}
        >
          {clicked ? (
            <span className="inline-flex items-center justify-center gap-1 text-xs">
              <Check className="w-3.5 h-3.5" />
              <span>Ordering...</span>
            </span>
          ) : (
            'Buy Now'
          )}
        </button>

        <button
          type="button"
          onClick={handleOrder}
          className="flex-1 py-2 sm:py-2.5 px-2 rounded-lg text-[11px] sm:text-xs font-semibold bg-[#25D366] hover:bg-[#20ba59] text-white transition-all duration-200 active:scale-95 text-center shadow-2xs inline-flex items-center justify-center gap-1"
        >
          <MessageCircle className="w-3.5 h-3.5 fill-white shrink-0" />
          <span className="truncate">WhatsApp Order</span>
        </button>

        {/* Square Cart / Add to Bag Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            addToCart(product);
          }}
          aria-label="Add to Fragrance Bag"
          className="w-8.5 h-8.5 sm:w-9 sm:h-9 shrink-0 flex items-center justify-center rounded-lg border border-[#BA8E42]/40 bg-[#FAF7F2] text-[#BA8E42] hover:bg-[#BA8E42] hover:text-white transition-colors active:scale-95"
          title="Add to Fragrance Bag"
        >
          <ShoppingCart className="w-4 h-4 stroke-[1.8]" />
        </button>
      </div>
    </div>
  );
}
