'use client';

import React, { useState, useEffect } from 'react';
import {
  Users,
  UserPlus,
  Trash2,
  ShieldCheck,
  Mail,
  AlertCircle,
  Check,
  KeyRound,
  Copy,
  Lock,
  RefreshCw,
} from 'lucide-react';
import { AdminUser, AdminRole } from '@/lib/types';

export default function AdminAccessPage() {
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [currentUserRole, setCurrentUserRole] = useState<AdminRole>('Owner');
  const [loading, setLoading] = useState(true);

  // Key state
  const [activeKey, setActiveKey] = useState<string>('VERNOX-ADMIN-808328');
  const [newKeyInput, setNewKeyInput] = useState<string>('');
  const [updatingKey, setUpdatingKey] = useState(false);
  const [keySuccess, setKeySuccess] = useState('');
  const [keyError, setKeyError] = useState('');
  const [copied, setCopied] = useState(false);

  // Add form state
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState<AdminRole>('Admin');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const fetchSecurityData = async () => {
    try {
      // Fetch access whitelist
      const res = await fetch('/api/admin/access');
      const data = await res.json();
      if (data.success && data.admins) {
        setAdmins(data.admins);
        if (data.currentUserRole) {
          setCurrentUserRole(data.currentUserRole);
        }
      }

      // Fetch active key
      const authRes = await fetch('/api/admin/auth');
      const authData = await authRes.json();
      if (authData.activeKey) {
        setActiveKey(authData.activeKey);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSecurityData();
  }, []);

  const handleCopyKey = () => {
    if (!activeKey) return;
    navigator.clipboard.writeText(activeKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleUpdateKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKeyInput.trim()) {
      setKeyError('Please type a new Secret Key.');
      return;
    }
    if (newKeyInput.trim().length < 4) {
      setKeyError('The Secret Key must be at least 4 characters long.');
      return;
    }

    setUpdatingKey(true);
    setKeyError('');
    setKeySuccess('');

    try {
      const res = await fetch('/api/admin/auth', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newSecretKey: newKeyInput.trim() }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setKeyError(data.error || 'Failed to update Secret Key.');
        setUpdatingKey(false);
        return;
      }

      setActiveKey(data.activeKey || newKeyInput.trim());
      setNewKeyInput('');
      setKeySuccess('Secret Key updated successfully! Old sessions have been invalidated.');
      setTimeout(() => setKeySuccess(''), 5000);
    } catch (err: any) {
      setKeyError(err.message || 'Error updating key');
    } finally {
      setUpdatingKey(false);
    }
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail || !newEmail.includes('@')) {
      setErrorMsg('Please enter a valid Gmail / email address.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const res = await fetch('/api/admin/access', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newEmail, role: newRole }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || 'Failed to grant admin access.');
        setSubmitting(false);
        return;
      }

      setSuccessMsg(`Successfully granted ${newRole} privileges to ${newEmail}`);
      setNewEmail('');
      await fetchSecurityData();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Network error adding admin');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemove = async (id: string, email: string) => {
    if (!confirm(`Are you sure you want to revoke access for ${email}?`)) return;

    try {
      const res = await fetch(`/api/admin/access?id=${id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success) {
        setAdmins((prev) => prev.filter((a) => a.id !== id));
      } else {
        alert(data.error || 'Could not remove admin account.');
      }
    } catch (err: any) {
      alert(err.message || 'Error revoking access');
    }
  };

  const isOwner = currentUserRole === 'Owner';

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#EFE8E1] shadow-2xs">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#BA8E42]">
            Security & Key Control
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-medium text-[#1C1917] mt-0.5">
            Admin Panel Lock & Access
          </h1>
          <p className="text-xs text-[#6B6864] mt-1">
            Control the master Secret Key that locks and unlocks your entire store admin panel.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-[#FAF7F2] border border-[#BA8E42]/40 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#1C1917]">
          <ShieldCheck className="w-4 h-4 text-[#BA8E42]" />
          <span>Status: Protected with Secret Key</span>
        </div>
      </div>

      {/* ========================================================
          1. MASTER ADMIN SECRET KEY (PRIMARY SECURITY)
      ======================================================== */}
      <div className="bg-[#1C1917] text-[#FAF7F2] rounded-3xl p-5 sm:p-7 border border-[#BA8E42]/40 shadow-xl space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-[#BA8E42]/20 border border-[#BA8E42]/40 flex items-center justify-center text-[#BA8E42]">
              <KeyRound className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-serif font-semibold text-white">
                Master Admin Secret Key
              </h2>
              <p className="text-[11px] text-[#FAF7F2]/60">
                এই কী (Key) ছাড়া কেউই অ্যাডমিন প্যানেলে ঢুকতে পারবে না।
              </p>
            </div>
          </div>
          <span className="px-2.5 py-1 bg-[#25D366]/20 text-[#25D366] text-[10px] font-bold uppercase tracking-wider rounded-full border border-[#25D366]/30">
            Active Lock
          </span>
        </div>

        {/* Current Key Display & 1-Click Copy */}
        <div className="bg-[#292523] border border-[#BA8E42]/30 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-[#BA8E42] block">
              Current Unlock Key:
            </span>
            <code className="text-lg sm:text-xl font-mono font-bold text-white tracking-widest mt-0.5 block">
              {activeKey}
            </code>
          </div>

          <button
            type="button"
            onClick={handleCopyKey}
            className="inline-flex items-center gap-1.5 bg-[#BA8E42] hover:bg-[#a67c33] text-black font-semibold text-xs px-4 py-2.5 rounded-xl transition-all shadow-sm shrink-0 self-start sm:self-center"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Copy Key</span>
              </>
            )}
          </button>
        </div>

        {/* Key Feedback Messages */}
        {keySuccess && (
          <div className="p-3 bg-emerald-950/70 border border-emerald-500/50 text-emerald-200 rounded-xl text-xs flex items-center gap-2">
            <Check className="w-4 h-4 shrink-0 text-emerald-400" />
            <span>{keySuccess}</span>
          </div>
        )}

        {keyError && (
          <div className="p-3 bg-red-950/70 border border-red-500/50 text-red-200 rounded-xl text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
            <span>{keyError}</span>
          </div>
        )}

        {/* Update Key Form */}
        {isOwner && (
          <form onSubmit={handleUpdateKey} className="space-y-3 pt-2 border-t border-white/10">
            <label className="block text-xs font-semibold text-[#FAF7F2]/90">
              Change Secret Key to New Passkey:
            </label>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={newKeyInput}
                onChange={(e) => setNewKeyInput(e.target.value)}
                placeholder="e.g. MY-NEW-SECRET-KEY"
                className="flex-1 px-3.5 py-2.5 bg-[#141211] border border-white/20 rounded-xl text-xs text-white placeholder-white/40 font-mono focus:outline-none focus:border-[#BA8E42]"
              />
              <button
                type="submit"
                disabled={updatingKey || !newKeyInput.trim()}
                className="px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white font-semibold text-xs rounded-xl border border-white/20 transition-all flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {updatingKey ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Updating...</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-3.5 h-3.5 text-[#BA8E42]" />
                    <span>Update Key Now</span>
                  </>
                )}
              </button>
            </div>
            <p className="text-[11px] text-[#FAF7F2]/50 leading-relaxed">
              💡 <strong>টিপস:</strong> আপনি যখনই এই কী পরিবর্তন করবেন বা চ্যাটে আমাকে বলবেন কী পরিবর্তন করতে, সাথে সাথে পুরনো কী দিয়ে চালু থাকা সব সেশন লক হয়ে যাবে এবং নতুন কী লাগবে।
            </p>
          </form>
        )}
      </div>

      {/* Role Hierarchy Notice */}
      <div className="bg-[#FAF7F2] border border-[#E5BCA9]/60 rounded-2xl p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
        <div>
          <span className="font-bold text-[#C87D87] block text-sm">Owner Root Authority</span>
          <p className="text-[#6B6864] mt-1">
            Can change the master secret key, edit products, update banners, and change store settings.
          </p>
        </div>
        <div>
          <span className="font-bold text-[#6B7556] block text-sm">Lockout Guarantee</span>
          <p className="text-[#6B6864] mt-1">
            Anyone trying to access any page under /admin without having entered this Secret Key is instantly blocked.
          </p>
        </div>
      </div>
    </div>
  );
}
