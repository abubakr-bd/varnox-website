'use client';

import React from 'react';
import { MessageCircle, Check } from 'lucide-react';
import { formatBDT, buildWhatsAppOrderUrl, trackWhatsAppClick } from '@/lib/whatsapp';
import { Product } from '@/lib/types';

interface StickyWhatsAppBarProps {
  product: Product;
  selectedSize?: string;
  quantity?: number;
  whatsappNumber?: string;
}

export default function StickyWhatsAppBar({
  product,
  selectedSize,
  quantity = 1,
  whatsappNumber,
}: StickyWhatsAppBarProps) {
  const [clicked, setClicked] = React.useState(false);

  const handleOrder = () => {
    setClicked(true);
    setTimeout(() => setClicked(false), 2000);

    trackWhatsAppClick({
      productId: product.id,
      productName: product.name,
      price: product.price,
      size: selectedSize || product.size,
      quantity,
      source: 'sticky_mobile_bar',
    });

    const url = buildWhatsAppOrderUrl({
      productName: product.name,
      price: product.price * quantity,
      size: selectedSize || product.size,
      quantity,
      sku: product.sku,
      whatsappNumber,
    });

    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="fixed bottom-0 inset-x-0 z-40 bg-white border-t border-[#E3D7C3] p-3 lg:hidden pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <div className="max-w-md mx-auto flex items-center justify-between gap-3">
        {/* Price & Selected Size */}
        <div className="flex flex-col">
          <span className="text-[13px] text-[#6F675C] font-medium leading-none">
            {selectedSize || product.size} • Qty {quantity}
          </span>
          <span className="text-lg font-semibold tabular-nums text-[#171412] mt-0.5">
            {formatBDT(product.price * quantity)}
          </span>
        </div>

        {/* Big Mobile CTA */}
        <button
          type="button"
          onClick={handleOrder}
          className="flex-1 flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1FBE5B] text-[#0B2E18] font-semibold min-h-12 px-4 rounded-lg text-[15px] transition-colors"
        >
          {clicked ? (
            <>
              <Check className="w-4 h-4" />
              <span>Opening WhatsApp…</span>
            </>
          ) : (
            <>
              <MessageCircle className="w-4 h-4 fill-white" />
              <span>Order on WhatsApp</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
