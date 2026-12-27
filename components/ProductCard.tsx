'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { MessageCircle, ShoppingBag } from 'lucide-react';
import { Product } from '@/lib/types';
import { useCart } from '@/lib/cart/cart-context';
import {
  formatBDT,
  buildWhatsAppOrderUrl,
  trackWhatsAppClick,
} from '@/lib/whatsapp';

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
  const { addToCart } = useCart();
  const displayImage =
    product.thumbnail || product.images[0] || 'https://placehold.co/600x600';

  const orderUrl = buildWhatsAppOrderUrl({
    productName: product.name,
    price: product.price,
    size: product.size,
    quantity: 1,
    sku: product.sku,
    whatsappNumber,
  });

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-[#E3D7C3] bg-white">
      <Link
        href={`/product/${product.slug}`}
        className="relative block aspect-square w-full bg-[#F3EDE2]"
      >
        <Image
          src={displayImage}
          alt={product.name}
          fill
          priority={priority}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover"
        />
      </Link>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <Link href={`/product/${product.slug}`}>
          <h3 className="font-serif text-xl font-medium leading-snug text-[#171412]">
            {product.name}
          </h3>
        </Link>
        <p className="mt-1 text-sm text-[#6F675C]">
          {[product.category, product.size].filter(Boolean).join(' · ')}
        </p>
        <p className="mt-3 flex items-baseline gap-2">
          <span className="text-xl font-semibold tabular-nums text-[#171412]">
            {formatBDT(product.price)}
          </span>
          {product.compareAtPrice && product.compareAtPrice > product.price && (
            <span className="text-sm tabular-nums text-[#6F675C] line-through">
              {formatBDT(product.compareAtPrice)}
            </span>
          )}
        </p>

        <div className="mt-auto flex gap-2 pt-4">
          <a
            href={orderUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackWhatsAppClick({
                productId: product.id,
                productName: product.name,
                price: product.price,
                size: product.size,
                quantity: 1,
                source,
              })
            }
            className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-[#25D366] px-4 text-[15px] font-semibold text-[#0B2E18] transition-colors hover:bg-[#1FBE5B]"
          >
            <MessageCircle className="w-4.5 h-4.5 shrink-0" />
            Order on WhatsApp
          </a>
          <button
            type="button"
            onClick={() => addToCart(product)}
            aria-label={`Add ${product.name} to bag`}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#E3D7C3] text-[#171412] transition-colors hover:border-[#BA8E42]"
          >
            <ShoppingBag className="w-5 h-5" />
          </button>
        </div>
      </div>
    </article>
  );
}
