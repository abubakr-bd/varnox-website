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
    <div className="fixed bottom-0 inset-x-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-md border-t border-[#E5BCA9]/40 p-3 lg:hidden shadow-lg safe-bottom">
      <div className="max-w-md mx-auto flex items-center justify-between gap-3">
        {/* Price & Selected Size */}
        <div className="flex flex-col">
          <span className="text-[11px] text-[#6B6864] font-medium leading-none">
            {selectedSize || product.size} • Qty {quantity}
          </span>
          <span className="text-base font-bold text-[#1C1917] font-sans mt-0.5">
            {formatBDT(product.price * quantity)}
          </span>
        </div>

        {/* Big Mobile CTA */}
        <button
          type="button"
          onClick={handleOrder}
          className="flex-1 flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20ba59] active:scale-95 text-white font-semibold py-3 px-4 rounded-xl shadow-md text-sm transition-all"
        >
          {clicked ? (
            <>
              <Check className="w-4 h-4" />
              <span>Connecting WhatsApp...</span>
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
