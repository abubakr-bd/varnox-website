'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import {
  MessageCircle,
  Sparkles,
  Clock,
  Wind,
  ShieldCheck,
  Truck,
  RotateCcw,
  Share2,
  Check,
  Plus,
  Minus,
  ShoppingBag,
} from 'lucide-react';
import { useCart } from '@/lib/cart/cart-context';
import { Product, StoreSettings } from '@/lib/types';
import {
  formatBDT,
  buildWhatsAppOrderUrl,
  trackWhatsAppClick,
} from '@/lib/whatsapp';
import StickyWhatsAppBar from '@/components/StickyWhatsAppBar';

interface Props {
  product: Product;
  settings: StoreSettings;
}

export default function ProductDetailInteractive({ product, settings }: Props) {
  const images = product.images && product.images.length > 0
    ? product.images
    : [product.thumbnail || 'https://placehold.co/800x800'];

  const { addToCart } = useCart();
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState(product.size || '50ml');
  const [quantity, setQuantity] = useState(1);
  const [copiedLink, setCopiedLink] = useState(false);
  const [btnClicked, setBtnClicked] = useState(false);

  const hasDiscount = product.compareAtPrice && product.compareAtPrice > product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.compareAtPrice! - product.price) / product.compareAtPrice!) * 100)
    : product.discount || null;

  // Available size options (if size contains comma or options, or fallback to product.size)
  const sizeOptions = product.size
    ? [product.size]
    : ['50ml Extrait'];

  const handleWhatsAppOrder = () => {
    setBtnClicked(true);
    setTimeout(() => setBtnClicked(false), 2000);

    trackWhatsAppClick({
      productId: product.id,
      productName: product.name,
      price: product.price * quantity,
      size: selectedSize,
      quantity,
      source: 'product_details_primary',
    });

    const url = buildWhatsAppOrderUrl({
      productName: product.name,
      price: product.price * quantity,
      size: selectedSize,
      quantity,
      sku: product.sku,
      whatsappNumber: settings.whatsappNumber,
    });

    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleShare = () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      navigator.share({
        title: `${product.name} | VERNOX`,
        text: `Check out ${product.name} at VERNOX Haute Parfumerie Dhaka:`,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard?.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* ========================================================
            LEFT COLUMN: IMAGE GALLERY
        ======================================================== */}
        <div className="lg:col-span-6 space-y-4">
          {/* Main Large Visual Display */}
          <div className="relative aspect-square w-full rounded-2xl sm:rounded-3xl overflow-hidden bg-white border border-[#EFE8E1] shadow-sm">
            <Image
              src={images[activeImageIndex] || images[0]}
              alt={`${product.name} - View ${activeImageIndex + 1}`}
              fill
              priority
              fetchPriority="high"
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover transition-opacity duration-300"
            />

            {/* Badges Overlay */}
            {product.badge && (
              <div className="absolute top-4 left-4 z-10">
                <span className="bg-[#C87D87] text-white text-xs font-semibold px-3 py-1 rounded-full shadow-xs tracking-wider uppercase">
                  {product.badge}
                </span>
              </div>
            )}

            {discountPercent && (
              <div className="absolute top-4 right-4 z-10">
                <span className="bg-[#1C1917]/85 backdrop-blur-xs text-white text-xs font-semibold px-2.5 py-1 rounded-md">
                  Save {discountPercent}%
                </span>
              </div>
            )}
          </div>

          {/* Thumbnails Row */}
          {images.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-1 no-scrollbar">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImageIndex(idx)}
                  className={`relative w-20 h-20 rounded-xl overflow-hidden shrink-0 border-2 transition-all ${
                    activeImageIndex === idx
                      ? 'border-[#C87D87] shadow-sm scale-102'
                      : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  <Image
                    src={img}
                    alt={`Thumbnail ${idx + 1}`}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ========================================================
            RIGHT COLUMN: CONVERSION & PRODUCT INFORMATION
        ======================================================== */}
        <div className="lg:col-span-6 space-y-6">
          {/* Header & Category info */}
          <div>
            <div className="flex items-center justify-between text-xs font-medium text-[#6B7556] mb-1.5">
              <span>
                {product.category} • {product.gender} • {product.fragranceFamily}
              </span>
              <button
                type="button"
                onClick={handleShare}
                className="flex items-center gap-1 text-[#8A8580] hover:text-[#1C1917] transition-colors"
                title="Share fragrance"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span className="text-[11px]">{copiedLink ? 'Link Copied!' : 'Share'}</span>
              </button>
            </div>

            <h1 className="font-serif text-2xl sm:text-4xl font-normal text-[#1C1917] leading-tight">
              {product.name}
            </h1>

            {product.shortDescription && (
              <p className="text-sm text-[#6B6864] mt-1.5 font-normal">
                {product.shortDescription}
              </p>
            )}
          </div>

          {/* Pricing & Stock status */}
          <div className="p-4 rounded-2xl bg-white border border-[#EFE8E1] space-y-2">
            <div className="flex items-baseline gap-3">
              <span className="text-2xl sm:text-3xl font-bold text-[#1C1917]">
                {formatBDT(product.price * quantity)}
              </span>
              {hasDiscount && (
                <span className="text-base text-[#8A8580] line-through">
                  {formatBDT(product.compareAtPrice! * quantity)}
                </span>
              )}
              {quantity > 1 && (
                <span className="text-xs text-[#6B6864]">
                  ({formatBDT(product.price)} each)
                </span>
              )}
            </div>

            {/* Ethical stock indicator */}
            <div className="flex items-center gap-2 pt-1 text-xs">
              {product.stock <= 0 ? (
                <span className="inline-flex items-center gap-1.5 text-red-600 font-medium">
                  <span className="w-2 h-2 rounded-full bg-red-600" />
                  Currently Out of Stock (Available on backorder via WhatsApp)
                </span>
              ) : product.stock <= 5 ? (
                <span className="inline-flex items-center gap-1.5 text-amber-700 font-medium">
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                  Limited batch remaining: Only {product.stock} bottles in stock
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-emerald-700 font-medium">
                  <span className="w-2 h-2 rounded-full bg-emerald-600" />
                  In Stock • Ready to dispatch in 24h
                </span>
              )}
            </div>
          </div>

          {/* Size Selection & Quantity Selector */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Size */}
            {product.size && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#6B7556] mb-1.5">
                  Bottle Size / Concentration
                </label>
                <div className="flex items-center gap-2">
                  <span className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#FBEAD6]/60 border border-[#C87D87] text-[#1C1917]">
                    {product.size}
                  </span>
                  {product.subCategory && (
                    <span className="text-xs text-[#8A8580]">
                      ({product.subCategory})
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#6B7556] mb-1.5">
                Quantity
              </label>
              <div className="inline-flex items-center bg-white border border-[#E5BCA9]/50 rounded-xl p-1">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-[#1C1917] hover:bg-[#FAF7F2] transition-colors"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-10 text-center font-bold text-sm text-[#1C1917]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-[#1C1917] hover:bg-[#FAF7F2] transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* PRIMARY DOMINANT WHATSAPP CTA + ADD TO BAG */}
          <div className="space-y-2.5 pt-2">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={handleWhatsAppOrder}
                className={`flex-1 py-3.5 sm:py-4 px-6 rounded-2xl flex items-center justify-center gap-2.5 text-sm sm:text-base font-semibold shadow-lg transition-all duration-200 active:scale-98 ${
                  btnClicked
                    ? 'bg-[#1C1917] text-white'
                    : 'bg-[#25D366] hover:bg-[#20ba59] text-white shadow-emerald-500/20'
                }`}
              >
                {btnClicked ? (
                  <>
                    <Check className="w-5 h-5" />
                    <span>Connecting with Vernox Concierge...</span>
                  </>
                ) : (
                  <>
                    <MessageCircle className="w-5 h-5 fill-white" />
                    <span>Order on WhatsApp • {formatBDT(product.price * quantity)}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => addToCart(product, selectedSize, quantity)}
                className="py-3.5 sm:py-4 px-6 rounded-2xl flex items-center justify-center gap-2 text-sm sm:text-base font-semibold bg-[#1C1917] hover:bg-[#BA8E42] text-white transition-all shadow-md active:scale-98"
              >
                <ShoppingBag className="w-5 h-5" />
                <span>Add to Bag</span>
              </button>
            </div>

            <p className="text-[11px] text-center text-[#8A8580]">
              Instant checkout • Cash on Delivery across Bangladesh • No account required
            </p>
          </div>

          {/* Performance & Longevity Meters */}
          {(product.longevity || product.projection) && (
            <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-white border border-[#EFE8E1]">
              {product.longevity && (
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#FAF7F2] text-[#C87D87] flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-[#8A8580] block">
                      Longevity
                    </span>
                    <span className="text-xs font-semibold text-[#1C1917]">
                      {product.longevity}
                    </span>
                  </div>
                </div>
              )}

              {product.projection && (
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#FAF7F2] text-[#6B7556] flex items-center justify-center shrink-0">
                    <Wind className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-[#8A8580] block">
                      Sillage & Projection
                    </span>
                    <span className="text-xs font-semibold text-[#1C1917]">
                      {product.projection}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Fragrance Olfactory Pyramid (Top, Heart, Base Notes) */}
          {(product.topNotes?.length > 0 ||
            product.middleNotes?.length > 0 ||
            product.baseNotes?.length > 0) && (
            <div className="p-5 rounded-2xl bg-[#FFFFFF] border border-[#EFE8E1] space-y-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#C87D87]" />
                <h3 className="font-serif text-base font-semibold text-[#1C1917]">
                  Olfactory Pyramid
                </h3>
              </div>

              {/* Top Notes */}
              {product.topNotes?.length > 0 && (
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#6B7556] block mb-1.5">
                    Top Notes (First 15-30 Mins)
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {product.topNotes.map((note, i) => (
                      <span
                        key={i}
                        className="text-xs px-2.5 py-1 rounded-md bg-[#FAF7F2] border border-[#EFE8E1] text-[#1C1917]"
                      >
                        {note}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Middle / Heart Notes */}
              {product.middleNotes?.length > 0 && (
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#C87D87] block mb-1.5">
                    Heart Notes (2 - 6 Hours)
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {product.middleNotes.map((note, i) => (
                      <span
                        key={i}
                        className="text-xs px-2.5 py-1 rounded-md bg-[#F9EBEE] border border-[#EFE8E1] text-[#1C1917]"
                      >
                        {note}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Base Notes */}
              {product.baseNotes?.length > 0 && (
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#5C4033] block mb-1.5">
                    Base Notes (Dry Down & Trail)
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {product.baseNotes.map((note, i) => (
                      <span
                        key={i}
                        className="text-xs px-2.5 py-1 rounded-md bg-[#FBEAD6]/50 border border-[#E5BCA9]/60 text-[#1C1917]"
                      >
                        {note}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Description & Story */}
          {product.description && (
            <div className="p-5 rounded-2xl bg-white border border-[#EFE8E1]">
              <h3 className="font-serif text-base font-semibold text-[#1C1917] mb-2">
                About The Blend
              </h3>
              <p className="text-xs sm:text-sm text-[#6B6864] leading-relaxed whitespace-pre-line">
                {product.description}
              </p>
            </div>
          )}

          {/* Trust Guarantees */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="flex items-center gap-2.5 text-xs text-[#6B6864]">
              <ShieldCheck className="w-4 h-4 text-[#6B7556] shrink-0" />
              <span>100% Guaranteed Authentic</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-[#6B6864]">
              <Truck className="w-4 h-4 text-[#C87D87] shrink-0" />
              <span>Fast 24-48h Delivery</span>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Bar for Frictionless 1-Tap Ordering */}
      <StickyWhatsAppBar
        product={product}
        selectedSize={selectedSize}
        quantity={quantity}
        whatsappNumber={settings.whatsappNumber}
      />
    </>
  );
}
