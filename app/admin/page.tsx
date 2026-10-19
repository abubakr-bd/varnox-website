import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Package,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  MessageCircle,
  Eye,
  TrendingUp,
  Plus,
  ArrowRight,
  ExternalLink,
  Clock,
  Home,
  Share2,
} from 'lucide-react';

import {
  getProducts,
  getCategories,
  getReviews,
  getWhatsAppLeads,
  getSettings,
} from '@/lib/data/store';
import { formatBDT } from '@/lib/whatsapp';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const [products, categories, reviews, leads, settings] = await Promise.all([
    getProducts(true),
    getCategories(true),
    getReviews(true),
    getWhatsAppLeads(),
    getSettings(),
  ]);

  const totalProducts = products.length;
  const activeProducts = products.filter((p) => p.isActive).length;
  const outOfStock = products.filter((p) => p.stock <= 0).length;
  const lowStock = products.filter((p) => p.stock > 0 && p.stock <= 5).length;
  const bestSellers = products.filter((p) => p.isBestSeller).length;
  const newProducts = products.filter((p) => p.isNew).length;
  const featured = products.filter((p) => p.isFeatured).length;
  const totalLeads = leads.length;

  const recentLeads = leads.slice(0, 6);

  return (
    <div className="p-3 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full space-y-5 sm:space-y-6">
      {/* Top Welcome & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 sm:p-6 rounded-2xl border border-[#EFE8E1] shadow-2xs">
        <div className="flex items-center gap-3.5">
          <div className="relative w-12 h-12 rounded-full overflow-hidden bg-black border-2 border-[#BA8E42] shadow-md shrink-0 flex items-center justify-center">
            <Image
              src="/images/varnox-logo.png"
              alt="VERNOX Logo"
              width={48}
              height={48}
              className="object-cover scale-110"
            />
          </div>
          <div>
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.25em] text-[#BA8E42]">
              Dhaka Atelier Control Center
            </span>
            <h1 className="font-serif text-xl sm:text-2xl font-medium text-[#1C1917] mt-0.5">
              VERNOX Overview
            </h1>
            <p className="text-xs text-[#6B6864] mt-0.5">
              Live status of fragrances, customer WhatsApp leads, and boutique settings.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/products?action=new"
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 bg-[#1C1917] hover:bg-[#BA8E42] text-white px-4 py-2.5 rounded-xl text-xs font-semibold transition-all shadow-xs active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Add Fragrance</span>
          </Link>
          <Link
            href="/admin/settings"
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 bg-[#FAF7F2] hover:bg-[#FBEAD6] text-[#1C1917] border border-[#E5BCA9]/50 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all"
          >
            <span>Social & Settings</span>
          </Link>
        </div>
      </div>

      {/* Mobile Quick Action Tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <Link
          href="/admin/products"
          className="p-3 rounded-xl bg-white border border-[#EFE8E1] hover:border-[#BA8E42] transition-colors flex items-center gap-2.5 shadow-2xs"
        >
          <div className="w-8 h-8 rounded-lg bg-[#FAF7F2] flex items-center justify-center text-[#1C1917]">
            <Package className="w-4 h-4" />
          </div>
          <div>
            <span className="block text-xs font-bold text-[#1C1917]">Manage Catalog</span>
            <span className="text-[10px] text-[#6B6864]">{totalProducts} Fragrances</span>
          </div>
        </Link>

        <Link
          href="/admin/homepage"
          className="p-3 rounded-xl bg-white border border-[#EFE8E1] hover:border-[#BA8E42] transition-colors flex items-center gap-2.5 shadow-2xs"
        >
          <div className="w-8 h-8 rounded-lg bg-[#FAF7F2] flex items-center justify-center text-[#1C1917]">
            <Home className="w-4 h-4" />
          </div>
          <div>
            <span className="block text-xs font-bold text-[#1C1917]">Edit Banners</span>
            <span className="text-[10px] text-[#6B6864]">Homepage Layout</span>
          </div>
        </Link>

        <Link
          href="/admin/settings"
          className="p-3 rounded-xl bg-white border border-[#EFE8E1] hover:border-[#BA8E42] transition-colors flex items-center gap-2.5 shadow-2xs"
        >
          <div className="w-8 h-8 rounded-lg bg-[#FAF7F2] flex items-center justify-center text-[#1C1917]">
            <Share2 className="w-4 h-4 text-[#1877F2]" />
          </div>
          <div>
            <span className="block text-xs font-bold text-[#1C1917]">Social Media</span>
            <span className="text-[10px] text-[#6B6864]">Facebook & Instagram</span>
          </div>
        </Link>

        <Link
          href="/admin/leads"
          className="p-3 rounded-xl bg-white border border-[#EFE8E1] hover:border-[#BA8E42] transition-colors flex items-center gap-2.5 shadow-2xs"
        >
          <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
            <MessageCircle className="w-4 h-4 fill-emerald-600" />
          </div>
          <div>
            <span className="block text-xs font-bold text-[#1C1917]">WhatsApp Leads</span>
            <span className="text-[10px] text-emerald-700 font-semibold">{totalLeads} Orders</span>
          </div>
        </Link>
      </div>


      {/* Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Total Products */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#EFE8E1] shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#6B6864]">Total Products</span>
            <div className="w-8 h-8 rounded-lg bg-[#FAF7F2] text-[#1C1917] flex items-center justify-center">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-[#1C1917] mt-2 font-sans">
            {totalProducts}
          </p>
          <div className="flex items-center gap-1 text-[11px] text-emerald-700 mt-1 font-medium">
            <CheckCircle2 className="w-3 h-3" />
            <span>{activeProducts} Active on site</span>
          </div>
        </div>

        {/* WhatsApp Conversion Clicks */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#EFE8E1] shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#6B6864]">WhatsApp Clicks</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <MessageCircle className="w-4 h-4 fill-emerald-600" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-[#1C1917] mt-2 font-sans">
            {totalLeads}
          </p>
          <p className="text-[11px] text-[#6B6864] mt-1">
            Order & consultation taps
          </p>
        </div>

        {/* Best Sellers */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#EFE8E1] shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#6B6864]">Best Sellers</span>
            <div className="w-8 h-8 rounded-lg bg-[#F9EBEE] text-[#C87D87] flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-[#1C1917] mt-2 font-sans">
            {bestSellers}
          </p>
          <p className="text-[11px] text-[#C87D87] mt-1 font-medium">
            Featured on Homepage
          </p>
        </div>

        {/* Out of Stock / Low Stock */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#EFE8E1] shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#6B6864]">Stock Attention</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-[#1C1917] mt-2 font-sans">
            {outOfStock + lowStock}
          </p>
          <p className="text-[11px] text-amber-700 mt-1 font-medium">
            {outOfStock} out of stock, {lowStock} low
          </p>
        </div>
      </div>

      {/* Secondary Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-4 rounded-xl border border-[#EFE8E1]">
          <span className="text-[11px] text-[#6B6864] font-medium">New Arrivals</span>
          <p className="text-lg font-bold text-[#1C1917]">{newProducts}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-[#EFE8E1]">
          <span className="text-[11px] text-[#6B6864] font-medium">Categories</span>
          <p className="text-lg font-bold text-[#1C1917]">{categories.length}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-[#EFE8E1]">
          <span className="text-[11px] text-[#6B6864] font-medium">Customer Reviews</span>
          <p className="text-lg font-bold text-[#1C1917]">{reviews.length}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-[#EFE8E1]">
          <span className="text-[11px] text-[#6B6864] font-medium">WhatsApp Number</span>
          <p className="text-xs font-bold text-[#25D366] truncate">{settings.displayWhatsappNumber}</p>
        </div>
      </div>

      {/* Two Column Section: Recent WhatsApp Leads & Low Stock Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent WhatsApp Leads */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#EFE8E1] p-5 sm:p-6 shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-serif text-lg font-semibold text-[#1C1917]">
                Recent WhatsApp Order Inquiries
              </h2>
              <p className="text-xs text-[#6B6864]">
                Customer conversions triggered via “Order on WhatsApp”
              </p>
            </div>
            <Link
              href="/admin/leads"
              className="text-xs text-[#C87D87] hover:underline font-semibold flex items-center gap-1"
            >
              <span>View All ({leads.length})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentLeads.length === 0 ? (
            <div className="text-center py-8 text-xs text-[#8A8580]">
              No WhatsApp click events recorded yet. When a customer taps “Order on WhatsApp”, it logs automatically here!
            </div>
          ) : (
            <div className="divide-y divide-[#EFE8E1]">
              {recentLeads.map((lead) => (
                <div
                  key={lead.id}
                  className="py-3 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-[#1C1917] truncate">
                      {lead.productName}
                    </p>
                    <div className="flex items-center gap-2 text-[11px] text-[#8A8580] mt-0.5">
                      <span>{lead.size || 'Standard'}</span>
                      <span>•</span>
                      <span>{lead.device || 'Mobile'}</span>
                      <span>•</span>
                      <span>{new Date(lead.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="font-bold text-[#1C1917]">
                      {formatBDT(lead.price)}
                    </span>
                    <span className="block text-[10px] text-emerald-600 font-medium">
                      WhatsApp Sent
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Low Stock Alerts & Quick Guide */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl border border-[#EFE8E1] p-5 sm:p-6 shadow-2xs">
            <h2 className="font-serif text-lg font-semibold text-[#1C1917] mb-3">
              Inventory Attention
            </h2>
            {products.filter((p) => p.stock <= 5).length === 0 ? (
              <p className="text-xs text-emerald-700 flex items-center gap-1.5 py-4">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                All fragrances currently have healthy stock levels.
              </p>
            ) : (
              <div className="space-y-2.5">
                {products
                  .filter((p) => p.stock <= 5)
                  .slice(0, 4)
                  .map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-[#FAF7F2] border border-[#EFE8E1] text-xs"
                    >
                      <span className="font-medium text-[#1C1917] truncate max-w-[180px]">
                        {p.name}
                      </span>
                      <span
                        className={`font-bold px-2 py-0.5 rounded-md text-[10px] ${
                          p.stock <= 0
                            ? 'bg-red-100 text-red-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {p.stock <= 0 ? 'Out of Stock' : `${p.stock} left`}
                      </span>
                    </div>
                  ))}
              </div>
            )}
          </div>

          {/* Quick Management Shortcuts */}
          <div className="bg-gradient-to-br from-[#FBEAD6]/80 to-[#FAF7F2] rounded-2xl border border-[#E5BCA9]/60 p-5">
            <h3 className="font-serif text-base font-semibold text-[#1C1917] mb-2">
              Mobile Management Tip
            </h3>
            <p className="text-xs text-[#6B6864] leading-relaxed">
              You can add new perfumes, change prices, or toggle best-sellers directly from your mobile phone using the bottom control bar below.
            </p>
            <div className="mt-4 flex items-center gap-2">
              <Link
                href="/admin/products"
                className="text-xs font-semibold text-[#C87D87] hover:underline"
              >
                Go to Products →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
