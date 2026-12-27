'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  ArrowRight,
  MessageCircle,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';
import { useCart } from '@/lib/cart/cart-context';
import { buildWhatsAppChatUrl } from '@/lib/whatsapp';

interface CartDrawerProps {
  whatsappNumber?: string;
  freeShippingThreshold?: number;
}

export default function CartDrawer({
  whatsappNumber = '8801777808328',
  freeShippingThreshold = 0,
}: CartDrawerProps) {
  const {
    cartItems,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    clearCart,
    totalCount,
    totalPrice,
  } = useCart();

  if (!isCartOpen) return null;

  const diffForFreeShipping = freeShippingThreshold - totalPrice;
  const isFreeShipping = freeShippingThreshold > 0 && diffForFreeShipping <= 0;
  const freeShippingProgress = freeShippingThreshold > 0 ? Math.min(100, Math.round((totalPrice / freeShippingThreshold) * 100)) : 0;

  // Build WhatsApp Multi-Item Order Message
  const buildMultiOrderMessage = () => {
    let msg = `Hello Varnox,\nI would like to place an order from your fragrance atelier:\n\n`;
    cartItems.forEach((item, idx) => {
      msg += `${idx + 1}. ${item.name} (${item.size || '50ml'}) x ${item.quantity} = ৳${(
        item.price * item.quantity
      ).toLocaleString()}\n`;
    });
    msg += `\nTotal Amount: ৳${totalPrice.toLocaleString()}\n`;
    msg += isFreeShipping
      ? `Delivery: Free Nationwide Delivery across Bangladesh\n`
      : `Delivery: Standard Cash on Delivery\n`;
    msg += `\nPlease let me know the confirmation and delivery details.`;
    return msg;
  };

  const whatsappCheckoutUrl = buildWhatsAppChatUrl(buildMultiOrderMessage(), whatsappNumber);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-300"
        onClick={() => setIsCartOpen(false)}
      />

      {/* Drawer */}
      <div className="relative w-full max-w-md bg-[#FAF7F2] h-full shadow-2xl flex flex-col z-10 animate-in slide-in-from-right duration-300 border-l border-[#E5BCA9]/40">
        {/* Header */}
        <div className="p-4 sm:p-5 bg-[#3E3F35] text-white flex items-center justify-between border-b border-[#4E5045] shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-[#E8D19F]">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-serif text-base sm:text-lg font-medium text-white">
                Fragrance Bag
              </h3>
              <p className="text-[10px] uppercase tracking-wider text-[#CBA258]">
                {totalCount} {totalCount === 1 ? 'item' : 'items'} selected
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            className="p-1.5 rounded-full hover:bg-white/10 text-white/80 hover:text-white transition-colors"
            aria-label="Close cart"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Progress Ribbon (only when a threshold is set in admin) */}
        {freeShippingThreshold > 0 && (
        <div className="bg-[#FAF0E6] px-4 py-2.5 border-b border-[#E5BCA9]/50 shrink-0">
          <div className="flex items-center justify-between text-[11px] font-medium text-[#1C1917] mb-1">
            <span className="flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-[#BA8E42]" />
              {isFreeShipping ? (
                <span className="text-[#6B7556] font-bold">
                  🎉 You unlocked FREE Nationwide Delivery!
                </span>
              ) : (
                <span>
                  Add <strong>৳{diffForFreeShipping.toLocaleString()}</strong> more for FREE delivery
                </span>
              )}
            </span>
            <span className="text-[10px] text-[#8A8580]">{freeShippingProgress}%</span>
          </div>
          <div className="w-full bg-[#E5BCA9]/40 rounded-full h-1.5 overflow-hidden">
            <div
              className={`h-full transition-all duration-500 rounded-full ${
                isFreeShipping ? 'bg-[#6B7556]' : 'bg-[#BA8E42]'
              }`}
              style={{ width: `${freeShippingProgress}%` }}
            />
          </div>
        </div>

        )}

        {/* Items List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cartItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
              <div className="w-16 h-16 rounded-full bg-[#FBEAD6] flex items-center justify-center text-[#BA8E42]">
                <ShoppingBag className="w-8 h-8 stroke-[1.5]" />
              </div>
              <div>
                <h4 className="font-serif text-lg font-medium text-[#1C1917]">
                  Your bag is empty
                </h4>
                <p className="text-xs text-[#8A8580] mt-1 max-w-xs">
                  Discover our curated artisanal extrait de parfums and pure concentrated attars.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                className="mt-2 bg-[#1C1917] hover:bg-[#BA8E42] text-white px-5 py-2.5 rounded-xl text-xs font-semibold transition-colors"
              >
                Explore Fragrances
              </button>
            </div>
          ) : (
            cartItems.map((item) => (
              <div
                key={item.id}
                className="bg-white p-3 rounded-2xl border border-[#EFE8E1] shadow-2xs flex gap-3 items-center"
              >
                {/* Thumbnail */}
                <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-[#FAF7F2] shrink-0 border border-[#EFE8E1]">
                  <Image
                    src={item.image || '/images/varnox-logo.png'}
                    alt={item.name}
                    fill
                    className="object-cover"
                    sizes="64px"
                  />
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <h4 className="font-serif text-xs sm:text-sm font-semibold text-[#1C1917] truncate">
                    {item.name}
                  </h4>
                  <div className="flex items-center gap-2 text-[11px] text-[#8A8580] mt-0.5">
                    <span>Size: {item.size || '50ml'}</span>
                    <span>•</span>
                    <span className="font-semibold text-[#BA8E42]">
                      ৳{item.price.toLocaleString()}
                    </span>
                  </div>

                  {/* Quantity Controller */}
                  <div className="flex items-center gap-2 mt-2">
                    <div className="inline-flex items-center border border-[#E5BCA9]/60 rounded-lg bg-[#FAF7F2]">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, -1)}
                        className="p-1 hover:bg-[#E5BCA9]/30 text-[#1C1917] transition-colors"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2 text-xs font-semibold text-[#1C1917]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, 1)}
                        className="p-1 hover:bg-[#E5BCA9]/30 text-[#1C1917] transition-colors"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      className="p-1 text-red-400 hover:text-red-600 transition-colors"
                      title="Remove item"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Item Total */}
                <div className="text-right shrink-0">
                  <span className="text-xs font-bold text-[#1C1917]">
                    ৳{(item.price * item.quantity).toLocaleString()}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Checkout Actions */}
        {cartItems.length > 0 && (
          <div className="p-4 bg-white border-t border-[#EFE8E1] shrink-0 space-y-3 shadow-lg">
            {/* Price breakdown */}
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-[#8A8580]">
                <span>Subtotal ({totalCount} items)</span>
                <span>৳{totalPrice.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-[#8A8580]">
                <span>Nationwide Delivery</span>
                <span>{isFreeShipping ? 'FREE' : '৳100 - ৳150 (COD)'}</span>
              </div>
              <div className="pt-2 border-t border-[#EFE8E1] flex justify-between font-serif text-base font-bold text-[#1C1917]">
                <span>Total Payable</span>
                <span className="text-[#BA8E42]">৳{totalPrice.toLocaleString()}</span>
              </div>
            </div>

            {/* Dominant WhatsApp Checkout Button */}
            <a
              href={whatsappCheckoutUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3.5 px-4 bg-[#25D366] hover:bg-[#20ba59] text-white rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-md transition-all active:scale-[0.98]"
            >
              <MessageCircle className="w-4 h-4 fill-white" />
              <span>Order on WhatsApp (৳{totalPrice.toLocaleString()})</span>
            </a>

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={clearCart}
                className="text-[10px] text-red-500 hover:underline"
              >
                Clear Bag
              </button>
              <p className="text-[10px] text-[#8A8580] flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-[#6B7556]" />
                <span>Cash on delivery available nationwide</span>
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
