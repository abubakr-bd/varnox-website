'use client';

import React, { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  Lock,
  KeyRound,
  ShieldCheck,
  ArrowRight,
  AlertCircle,
  Eye,
  EyeOff,
} from 'lucide-react';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams?.get('redirect') || '/admin';

  const [secretKey, setSecretKey] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!secretKey.trim()) {
      setError('Please enter the Admin Secret Key.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ secretKey: secretKey.trim() }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.error || 'Incorrect Secret Key. Access denied.');
        setLoading(false);
        return;
      }

      // Success! Redirect to target admin route
      router.push(redirectTarget);
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'Network error during unlock');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#1C1917] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background ambient glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[#BA8E42]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-72 h-72 bg-[#C87D87]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md bg-[#252220] rounded-3xl p-6 sm:p-9 border border-[#BA8E42]/30 shadow-2xl relative z-10">
        {/* Header */}
        <div className="text-center mb-8 flex flex-col items-center">
          <Link href="/" className="inline-flex flex-col items-center group">
            <div className="w-16 h-16 rounded-full overflow-hidden bg-black border-2 border-[#BA8E42] shadow-xl mb-3 flex items-center justify-center relative">
              <Image
                src="/images/varnox-logo.png"
                alt="VARNOX Gold Insignia"
                width={64}
                height={64}
                className="object-cover scale-110"
                priority
              />
            </div>
            <span className="font-serif text-3xl tracking-[0.25em] text-white group-hover:text-[#BA8E42] transition-colors">
              VARNOX
            </span>
            <p className="text-[10px] tracking-[0.35em] uppercase text-[#BA8E42] font-semibold mt-1">
              Admin Security Lock
            </p>
          </Link>
          <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#BA8E42]/15 border border-[#BA8E42]/30 text-[#FAF7F2] text-xs">
            <Lock className="w-3.5 h-3.5 text-[#BA8E42]" />
            <span className="text-[11px] font-medium tracking-wide">প্যানেলটি সিকিউরিটি কী দিয়ে সুরক্ষিত</span>
          </div>
          <p className="text-xs text-[#FAF7F2]/65 mt-2 max-w-xs">
            Enter the authorized Secret Key to unlock your store management dashboard.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-3.5 bg-red-950/60 border border-red-500/40 text-red-200 rounded-xl text-xs flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
            <span className="leading-relaxed font-medium">{error}</span>
          </div>
        )}

        <form onSubmit={handleUnlock} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#BA8E42] mb-1.5">
              Admin Secret Key *
            </label>
            <div className="relative">
              <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#BA8E42]" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                autoFocus
                value={secretKey}
                onChange={(e) => setSecretKey(e.target.value)}
                placeholder="Enter Secret Key to unlock"
                className="w-full pl-10 pr-11 py-3 bg-[#1C1917] border border-[#BA8E42]/40 rounded-xl text-sm text-white placeholder-[#8A8580] focus:outline-none focus:border-[#BA8E42] focus:ring-1 focus:ring-[#BA8E42] transition-all font-mono"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#FAF7F2]/50 hover:text-white transition-colors"
                title={showPassword ? 'Hide Secret Key' : 'Show Secret Key'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-[11px] text-[#FAF7F2]/50 mt-1.5 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#25D366]" />
              <span>Without this key, no one can enter this portal.</span>
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 bg-[#BA8E42] hover:bg-[#a67c33] text-black font-semibold rounded-xl text-sm transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed mt-2"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                <span>Verifying Secret Key...</span>
              </>
            ) : (
              <>
                <span>Unlock Admin Panel</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-white/10 text-center">
          <Link
            href="/"
            className="text-xs text-[#FAF7F2]/60 hover:text-[#BA8E42] transition-colors inline-flex items-center gap-1 font-medium"
          >
            ← Return to VARNOX Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#1C1917]" />}>
      <LoginForm />
    </Suspense>
  );
}
