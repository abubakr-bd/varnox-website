'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  FolderTree,
  MessageSquare,
  Home,
  MessageCircle,
  Users,
  Settings,
  LogOut,
  ExternalLink,
  Shield,
  Menu,
} from 'lucide-react';
import { AdminRole } from '@/lib/types';

interface AdminNavProps {
  userEmail?: string;
  userRole?: AdminRole;
}

export default function AdminNav({
  userEmail = 'owner@varnox-website-omega.vercel.app',
  userRole = 'Owner',
}: AdminNavProps) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await fetch('/api/admin/auth', { method: 'DELETE' });
      router.push('/admin/login');
      router.refresh();
    } catch {
      router.push('/admin/login');
    }
  };

  const navItems = [
    { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    { label: 'Fragrances', href: '/admin/products', icon: Package },
    { label: 'Categories', href: '/admin/categories', icon: FolderTree },
    { label: 'WhatsApp Leads', href: '/admin/leads', icon: MessageCircle },
    { label: 'Homepage Banners', href: '/admin/homepage', icon: Home },
    { label: 'Customer Reviews', href: '/admin/reviews', icon: MessageSquare },
    { label: 'Access Roles', href: '/admin/access', icon: Users },
    { label: 'Store Settings', href: '/admin/settings', icon: Settings },
  ];

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 bg-[#1C1917] text-[#FAF7F2] flex-col shrink-0 border-r border-[#33302E]">
        {/* Brand Header with 3D Golden Claw Logo */}
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative w-9 h-9 rounded-full overflow-hidden bg-black border border-[#BA8E42]/60 shadow-md shrink-0 flex items-center justify-center">
              <Image
                src="/images/varnox-logo.png"
                alt="VARNOX Logo"
                width={36}
                height={36}
                className="object-cover scale-110"
              />
            </div>
            <div>
              <span className="font-serif text-lg tracking-[0.2em] text-white font-medium">
                VARNOX
              </span>
              <p className="text-[8.5px] uppercase tracking-[0.3em] text-[#BA8E42] font-semibold">
                Control Center
              </p>
            </div>
          </div>
          <Link
            href="/"
            target="_blank"
            className="p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors"
            title="View live storefront"
          >
            <ExternalLink className="w-4 h-4" />
          </Link>
        </div>

        {/* User Profile Badge */}
        <div className="px-5 py-3.5 bg-white/5 border-b border-white/10 flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[#BA8E42]/20 border border-[#BA8E42]/40 flex items-center justify-center text-[#BA8E42] font-bold text-xs">
            {userEmail[0].toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-white truncate">{userEmail}</p>
            <span
              className={`inline-block text-[9px] font-semibold px-2 py-0.2 rounded-full mt-0.5 ${
                userRole === 'Owner'
                  ? 'bg-[#BA8E42] text-white'
                  : userRole === 'Admin'
                  ? 'bg-[#6B7556] text-[#FBEAD6]'
                  : 'bg-white/20 text-white'
              }`}
            >
              {userRole} Account
            </span>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                  isActive
                    ? 'bg-[#BA8E42] text-white shadow-sm'
                    : 'text-[#FAF7F2]/75 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-white/10">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium text-red-300 hover:bg-red-950/30 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="lg:hidden sticky top-0 z-40 bg-[#1C1917] text-white px-3 py-2.5 flex items-center justify-between border-b border-white/10 shadow-xs">
        <div className="flex items-center gap-2.5">
          <div className="relative w-7 h-7 rounded-full overflow-hidden bg-black border border-[#BA8E42]/60 shadow-xs flex items-center justify-center shrink-0">
            <Image
              src="/images/varnox-logo.png"
              alt="VARNOX Logo"
              width={28}
              height={28}
              className="object-cover scale-110"
            />
          </div>
          <div>
            <span className="font-serif text-base tracking-[0.2em] text-white">
              VARNOX
            </span>
            <span className="text-[8px] uppercase tracking-wider text-[#BA8E42] bg-white/10 px-1.5 py-0.2 rounded font-semibold ml-1.5">
              Admin
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/"
            target="_blank"
            className="text-[11px] text-white/80 hover:text-white bg-white/10 hover:bg-white/20 px-2.5 py-1.5 rounded-lg flex items-center gap-1 transition-colors font-medium"
          >
            <span>Live Site</span>
            <ExternalLink className="w-3 h-3 text-[#BA8E42]" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="p-1.5 text-white/60 hover:text-white"
            title="Log out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar (Phone-Friendly) */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#1C1917] border-t border-white/15 px-1 py-1.5 flex items-center justify-around shadow-2xl safe-bottom">
        {[
          { label: 'Stats', href: '/admin', icon: LayoutDashboard },
          { label: 'Fragrances', href: '/admin/products', icon: Package },
          { label: 'Categories', href: '/admin/categories', icon: FolderTree },
          { label: 'Banners', href: '/admin/homepage', icon: Home },
          { label: 'Leads', href: '/admin/leads', icon: MessageCircle },
          { label: 'Settings', href: '/admin/settings', icon: Settings },
        ].map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center py-1 px-2 rounded-lg text-[9.5px] font-medium transition-colors ${
                isActive
                  ? 'text-[#BA8E42] font-bold'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'stroke-[2.5]' : ''}`} />
              <span className="mt-0.5">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}

