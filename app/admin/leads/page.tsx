'use client';

import React, { useState, useEffect } from 'react';
import {
  MessageCircle,
  TrendingUp,
  Clock,
  Smartphone,
  Monitor,
  Trash2,
  ExternalLink,
  Sparkles,
  BarChart2,
} from 'lucide-react';
import { WhatsAppLead } from '@/lib/types';
import { formatBDT, buildWhatsAppChatUrl } from '@/lib/whatsapp';

export default function AdminLeadsPage() {
  const [leads, setLeads] = useState<WhatsAppLead[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLeads = async () => {
    try {
      const res = await fetch('/api/admin/leads');
      const data = await res.json();
      if (data.success && data.leads) {
        setLeads(data.leads);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  const handleClear = async () => {
    if (!confirm('Are you sure you want to clear all recorded WhatsApp leads?')) return;
    try {
      const res = await fetch('/api/admin/leads', { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setLeads([]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Compute conversion rankings
  const productCounts = leads.reduce<Record<string, { count: number; revenue: number; name: string }>>(
    (acc, lead) => {
      if (!acc[lead.productName]) {
        acc[lead.productName] = { count: 0, revenue: 0, name: lead.productName };
      }
      acc[lead.productName].count += 1;
      acc[lead.productName].revenue += lead.price;
      return acc;
    },
    {}
  );

  const topProducts = Object.values(productCounts).sort((a, b) => b.count - a.count);

  const mobileCount = leads.filter((l) => l.device === 'Mobile').length;
  const desktopCount = leads.length - mobileCount;

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#EFE8E1] shadow-2xs">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#C87D87]">
            Conversion Intelligence
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-medium text-[#1C1917] mt-0.5">
            WhatsApp Order Leads ({leads.length})
          </h1>
          <p className="text-xs text-[#6B6864] mt-1">
            Real customer purchase intents logged every time “Order on WhatsApp” is tapped.
          </p>
        </div>

        {leads.length > 0 && (
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1.5 text-xs text-red-600 hover:text-red-700 font-medium px-3 py-2 rounded-xl bg-red-50 hover:bg-red-100 transition-colors w-fit"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Lead History</span>
          </button>
        )}
      </div>

      {/* Analytics Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-[#EFE8E1] shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#6B6864]">Total Inquiries</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <MessageCircle className="w-4 h-4 fill-emerald-600" />
            </div>
          </div>
          <p className="text-3xl font-bold text-[#1C1917] mt-2 font-sans">
            {leads.length}
          </p>
          <p className="text-[11px] text-[#6B6864] mt-1">
            Total WhatsApp checkout clicks
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#EFE8E1] shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#6B6864]">Device Breakdown</span>
            <div className="w-8 h-8 rounded-lg bg-[#FAF7F2] text-[#1C1917] flex items-center justify-center">
              <Smartphone className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-4 mt-2">
            <div>
              <span className="text-2xl font-bold text-[#1C1917]">{mobileCount}</span>
              <span className="text-[10px] text-[#8A8580] block">Mobile</span>
            </div>
            <div className="w-px h-6 bg-gray-200" />
            <div>
              <span className="text-2xl font-bold text-[#1C1917]">{desktopCount}</span>
              <span className="text-[10px] text-[#8A8580] block">Desktop/Tablet</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#EFE8E1] shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#6B6864]">Most Requested</span>
            <div className="w-8 h-8 rounded-lg bg-[#F9EBEE] text-[#C87D87] flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <p className="text-base font-bold text-[#1C1917] mt-2 truncate font-serif">
            {topProducts[0]?.name || 'No data yet'}
          </p>
          <p className="text-[11px] text-[#C87D87] mt-1 font-semibold">
            {topProducts[0] ? `${topProducts[0].count} WhatsApp orders` : 'Awaiting first lead'}
          </p>
        </div>
      </div>

      {/* Top Fragrance Demand Ranking */}
      {topProducts.length > 0 && (
        <div className="bg-white rounded-2xl border border-[#EFE8E1] p-5 shadow-2xs">
          <h2 className="font-serif text-base font-semibold text-[#1C1917] mb-3">
            Demand Ranking by Fragrance
          </h2>
          <div className="space-y-2">
            {topProducts.map((p, idx) => {
              const percentage = Math.round((p.count / leads.length) * 100);
              return (
                <div key={p.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#1C1917] truncate max-w-xs">
                      #{idx + 1} {p.name}
                    </span>
                    <span className="font-semibold text-[#6B6864]">
                      {p.count} taps ({percentage}%)
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-[#FAF7F2] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#C87D87] rounded-full transition-all"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Full Activity Feed Table */}
      <div className="bg-white rounded-2xl border border-[#EFE8E1] overflow-hidden shadow-2xs">
        <div className="p-4 sm:p-5 border-b border-[#EFE8E1]">
          <h3 className="font-serif text-base font-semibold text-[#1C1917]">
            Chronological Click Logs
          </h3>
          <p className="text-xs text-[#6B6864]">
            Every click event with exact timestamp and device origin.
          </p>
        </div>

        {loading ? (
          <div className="p-12 text-center text-xs text-gray-500">Loading leads...</div>
        ) : leads.length === 0 ? (
          <div className="p-12 text-center text-xs text-[#8A8580]">
            No leads logged yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#FAF7F2] border-b border-[#EFE8E1] text-[#6B7556] uppercase text-[10px] font-semibold">
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Fragrance</th>
                  <th className="py-3 px-4">Size & Qty</th>
                  <th className="py-3 px-4">Price</th>
                  <th className="py-3 px-4">Source Page</th>
                  <th className="py-3 px-4">Device</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE8E1]">
                {leads.map((l) => (
                  <tr key={l.id} className="hover:bg-[#FAF7F2]/50">
                    <td className="py-3 px-4 text-[#8A8580] whitespace-nowrap">
                      {new Date(l.timestamp).toLocaleString()}
                    </td>
                    <td className="py-3 px-4 font-semibold text-[#1C1917]">
                      {l.productName}
                    </td>
                    <td className="py-3 px-4 text-[#6B6864]">
                      {l.size || 'Standard'} (Qty: {l.quantity || 1})
                    </td>
                    <td className="py-3 px-4 font-bold text-[#1C1917]">
                      {formatBDT(l.price)}
                    </td>
                    <td className="py-3 px-4 text-[#6B6864] capitalize">
                      {l.source.replace(/_/g, ' ')}
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center gap-1 text-[10px] font-medium bg-[#FAF7F2] px-2 py-0.5 rounded border border-[#EFE8E1]">
                        {l.device === 'Mobile' ? (
                          <Smartphone className="w-3 h-3 text-[#C87D87]" />
                        ) : (
                          <Monitor className="w-3 h-3 text-[#6B7556]" />
                        )}
                        <span>{l.device || 'Mobile'}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
