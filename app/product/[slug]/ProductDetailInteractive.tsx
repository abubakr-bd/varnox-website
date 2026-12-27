'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { MessageCircle, Check, Plus, Minus, ShoppingBag } from 'lucide-react';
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
  const images =
    product.images && product.images.length > 0
      ? product.images
      : [product.thumbnail || 'https://placehold.co/800x800'];

  const { addToCart } = useCart();
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const hasDiscount =
    product.compareAtPrice && product.compareAtPrice > product.price;

  const orderUrl = buildWhatsAppOrderUrl({
    productName: product.name,
    price: product.price * quantity,
    size: product.size,
    quantity,
    sku: product.sku,
    whatsappNumber: settings.whatsappNumber,
  });

  const handleAddToBag = () => {
    addToCart(product, product.size, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const noteGroups = [
    { label: 'Top notes', notes: product.topNotes },
    { label: 'Middle notes', notes: product.middleNotes },
    { label: 'Base notes', notes: product.baseNotes },
  ].filter((g) => g.notes && g.notes.length > 0);

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-14 items-start">
        <div>
          <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-[#E3D7C3] bg-white">
            <Image
              src={images[activeImageIndex] || images[0]}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-3 overflow-x-auto no-scrollbar">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImageIndex(idx)}
                  aria-label={`View photo ${idx + 1}`}
                  className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border-2 ${
                    activeImageIndex === idx
                      ? 'border-[#BA8E42]'
                      : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <Image
                    src={img}
                    alt=""
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <p className="text-sm text-[#6F675C]">{product.category}</p>
          <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-medium leading-tight text-[#171412]">
            {product.name}
          </h1>
          {product.shortDescription && (
            <p className="mt-3 text-base text-[#6F675C] leading-relaxed">
              {product.shortDescription}
            </p>
          )}

          <p className="mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="text-3xl font-semibold tabular-nums text-[#171412]">
              {formatBDT(product.price * quantity)}
            </span>
            {hasDiscount && (
              <span className="text-base tabular-nums text-[#6F675C] line-through">
                {formatBDT(product.compareAtPrice! * quantity)}
              </span>
            )}
            {quantity > 1 && (
              <span className="text-sm text-[#6F675C]">
                {formatBDT(product.price)} each
              </span>
            )}
          </p>
          <p className="mt-1.5 text-sm text-[#6F675C]">
            {product.stock > 0
              ? 'In stock. Cash on delivery across Bangladesh.'
              : 'Out of stock right now. Message us on WhatsApp to ask when it is back.'}
          </p>

          <dl className="mt-6 border-t border-[#E3D7C3] text-[15px]">
            {product.size && (
              <div className="flex items-baseline justify-between gap-4 border-b border-[#E3D7C3] py-3">
                <dt className="text-[#6F675C]">Size</dt>
                <dd className="font-medium text-right">{product.size}</dd>
              </div>
            )}
            <div className="flex items-center justify-between gap-4 border-b border-[#E3D7C3] py-3">
              <dt className="text-[#6F675C]">Quantity</dt>
              <dd className="inline-flex items-center rounded-lg border border-[#E3D7C3] bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="flex h-11 w-11 items-center justify-center text-[#171412]"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-8 text-center font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="flex h-11 w-11 items-center justify-center text-[#171412]"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <a
              href={orderUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackWhatsAppClick({
                  productId: product.id,
                  productName: product.name,
                  price: product.price * quantity,
                  size: product.size,
                  quantity,
                  source: 'product_details_primary',
                })
              }
              className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-[#25D366] px-6 text-base font-semibold text-[#0B2E18] transition-colors hover:bg-[#1FBE5B]"
            >
              <MessageCircle className="w-5 h-5" />
              Order on WhatsApp
            </a>
            <button
              type="button"
              onClick={handleAddToBag}
              className="flex min-h-12 items-center justify-center gap-2 rounded-lg border border-[#171412] px-6 text-base font-medium text-[#171412] transition-colors hover:bg-[#171412] hover:text-white"
            >
              {added ? (
                <>
                  <Check className="w-5 h-5" /> Added to bag
                </>
              ) : (
                <>
                  <ShoppingBag className="w-5 h-5" /> Add to bag
                </>
              )}
            </button>
          </div>
          <p className="mt-3 text-sm text-[#6F675C]">
            No account needed. Pay cash when your order arrives.
          </p>

          {product.description && (
            <div className="mt-10 border-t border-[#E3D7C3] pt-6">
              <h2 className="font-serif text-xl font-medium">
                About this product
              </h2>
              <p className="mt-2 text-[15px] text-[#44403C] leading-relaxed whitespace-pre-line">
                {product.description}
              </p>
            </div>
          )}

          {noteGroups.length > 0 && (
            <div className="mt-8 border-t border-[#E3D7C3] pt-6">
              <h2 className="font-serif text-xl font-medium">Fragrance notes</h2>
              <dl className="mt-3 space-y-2 text-[15px]">
                {noteGroups.map((g) => (
                  <div key={g.label} className="flex gap-4">
                    <dt className="w-28 shrink-0 text-[#6F675C]">{g.label}</dt>
                    <dd>{g.notes.join(', ')}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {(product.longevity || product.projection) && (
            <dl className="mt-8 border-t border-[#E3D7C3] pt-6 space-y-2 text-[15px]">
              {product.longevity && (
                <div className="flex gap-4">
                  <dt className="w-28 shrink-0 text-[#6F675C]">Lasts</dt>
                  <dd>{product.longevity}</dd>
                </div>
              )}
              {product.projection && (
                <div className="flex gap-4">
                  <dt className="w-28 shrink-0 text-[#6F675C]">Strength</dt>
                  <dd>{product.projection}</dd>
                </div>
              )}
            </dl>
          )}
        </div>
      </div>

      <StickyWhatsAppBar
        product={product}
        selectedSize={product.size}
        quantity={quantity}
        whatsappNumber={settings.whatsappNumber}
      />
    </>
  );
}
