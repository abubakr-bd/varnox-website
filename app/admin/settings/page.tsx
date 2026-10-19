'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import {
  Settings,
  Save,
  Check,
  MessageCircle,
  MapPin,
  Mail,
  Phone,
  DollarSign,
  Upload,
  Plus,
  Trash2,
  ExternalLink,
  Sparkles,
  Share2,
  KeyRound,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { FacebookIcon, InstagramIcon } from '@/components/icons/SocialIcons';
import { StoreSettings, CustomSocialLink } from '@/lib/types';

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  useEffect(() => {
    fetch('/api/admin/settings')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.settings) {
          setSettings({
            ...data.settings,
            facebookUrl: data.settings.facebookUrl || 'https://www.facebook.com/Varnoxbd/',
            instagramUrl: data.settings.instagramUrl || 'https://instagram.com/varnoxbd',
            logoUrl: data.settings.logoUrl || '/images/varnox-logo.png',
            customSocialLinks: data.settings.customSocialLinks || [],
          });
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!settings) return;

    setSaving(true);
    setSaveSuccess(false);

    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });

      const data = await res.json();
      if (data.success) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingLogo(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (data.success && data.url) {
        setSettings((prev) => (prev ? { ...prev, logoUrl: data.url } : null));
      } else {
        alert(data.error || 'Failed to upload logo');
      }
    } catch (err: any) {
      alert(err.message || 'Upload failed');
    } finally {
      setUploadingLogo(false);
    }
  };

  const addCustomSocialLink = () => {
    if (!settings) return;
    const newLink: CustomSocialLink = {
      id: `soc-${Date.now()}`,
      platform: 'TikTok',
      label: 'TikTok',
      url: 'https://tiktok.com/@varnoxbd',
    };
    setSettings({
      ...settings,
      customSocialLinks: [...(settings.customSocialLinks || []), newLink],
    });
  };

  const updateCustomSocialLink = (
    id: string,
    field: 'platform' | 'label' | 'url',
    value: string
  ) => {
    if (!settings) return;
    const updated = (settings.customSocialLinks || []).map((item) =>
      item.id === id ? { ...item, [field]: value } : item
    );
    setSettings({ ...settings, customSocialLinks: updated });
  };

  const removeCustomSocialLink = (id: string) => {
    if (!settings) return;
    const updated = (settings.customSocialLinks || []).filter(
      (item) => item.id !== id
    );
    setSettings({ ...settings, customSocialLinks: updated });
  };

  if (loading || !settings) {
    return (
      <div className="p-8 text-center text-xs text-gray-500">
        Loading boutique settings...
      </div>
    );
  }

  return (
    <div className="p-3 sm:p-6 lg:p-8 max-w-4xl mx-auto w-full space-y-5 pb-24 lg:pb-12">
      {/* Top Banner / Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 sm:p-5 rounded-2xl border border-[#EFE8E1] shadow-2xs">
        <div>
          <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.25em] text-[#BA8E42]">
            Storefront Configuration
          </span>
          <h1 className="font-serif text-xl sm:text-2xl font-medium text-[#1C1917] mt-0.5">
            Store Settings & Social Media
          </h1>
          <p className="text-xs text-[#6B6864] mt-0.5">
            Manage your Facebook, Instagram, logo, WhatsApp hotline, and address.
          </p>
        </div>

        <button
          type="button"
          onClick={() => handleSave()}
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 bg-[#1C1917] hover:bg-[#BA8E42] text-white px-5 py-2.5 rounded-xl text-xs font-semibold shadow-xs transition-all disabled:opacity-50 active:scale-98"
        >
          {saveSuccess ? (
            <>
              <Check className="w-4 h-4 text-emerald-300" />
              <span>Saved Successfully!</span>
            </>
          ) : saving ? (
            <span>Saving...</span>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>Save All Settings</span>
            </>
          )}
        </button>
      </div>

      <form onSubmit={handleSave} className="space-y-5">
        {/* ========================================================
            1. BRAND LOGO & VISUAL IDENTITY
        ======================================================== */}
        <div className="bg-white rounded-2xl border border-[#EFE8E1] p-4 sm:p-6 shadow-2xs space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#BA8E42]">
            <Sparkles className="w-4 h-4" />
            <span>Brand Logo & Identity</span>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-xl bg-[#FAF7F2] border border-[#EFE8E1]">
            {/* Live Logo Preview */}
            <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden bg-black border-2 border-[#BA8E42] shadow-md shrink-0 flex items-center justify-center">
              <Image
                src={settings.logoUrl || '/images/varnox-logo.png'}
                alt="Brand Logo"
                width={80}
                height={80}
                className="object-cover scale-110"
              />
            </div>

            <div className="flex-1 space-y-2">
              <h4 className="text-xs font-bold text-[#1C1917]">
                Official Golden Logo Insignia
              </h4>
              <p className="text-[11px] text-[#6B6864]">
                This logo is automatically displayed on the Header, Mobile Menu Drawer, Footer, and Admin Portal.
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1C1917] text-white hover:bg-[#BA8E42] text-xs font-medium transition-colors shadow-2xs">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingLogo ? 'Uploading...' : 'Upload New Logo'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                    disabled={uploadingLogo}
                  />
                </label>

                <input
                  type="text"
                  value={settings.logoUrl || ''}
                  onChange={(e) =>
                    setSettings({ ...settings, logoUrl: e.target.value })
                  }
                  placeholder="/images/varnox-logo.png"
                  className="px-3 py-1.5 bg-white border border-[#E5BCA9]/50 rounded-lg text-xs text-[#1C1917] font-mono flex-1 min-w-[200px]"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                Brand Name
              </label>
              <input
                type="text"
                value={settings.brandName}
                onChange={(e) =>
                  setSettings({ ...settings, brandName: e.target.value })
                }
                className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-xl text-xs text-[#1C1917]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                Brand Tagline (Shown in Footer)
              </label>
              <input
                type="text"
                value={settings.tagline}
                onChange={(e) =>
                  setSettings({ ...settings, tagline: e.target.value })
                }
                className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-xl text-xs text-[#1C1917]"
              />
            </div>
          </div>
        </div>

        {/* ========================================================
            2. SOCIAL MEDIA CHANNELS (Facebook, Instagram, TikTok, etc.)
        ======================================================== */}
        <div className="bg-white rounded-2xl border border-[#EFE8E1] p-4 sm:p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1877F2]">
              <Share2 className="w-4 h-4" />
              <span>Social Media Channels</span>
            </div>
            <button
              type="button"
              onClick={addCustomSocialLink}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#BA8E42] hover:text-[#1C1917] bg-[#FAF7F2] hover:bg-[#FBEAD6] px-2.5 py-1 rounded-lg border border-[#EFE8E1] transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ Add Social Channel</span>
            </button>
          </div>

          <p className="text-xs text-[#6B6864]">
            These links appear directly in your website Footer, Mobile Navigation Drawer, and Contact cards.
          </p>

          <div className="space-y-3">
            {/* Facebook Page Input */}
            <div className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#EFE8E1] space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-1.5 text-xs font-bold text-[#1877F2]">
                  <FacebookIcon className="w-4 h-4 fill-[#1877F2]" />
                  <span>Facebook Page URL</span>
                </label>
                {settings.facebookUrl && (
                  <a
                    href={settings.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[10px] font-semibold text-[#1877F2] hover:underline flex items-center gap-0.5"
                  >
                    <span>Visit Facebook</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
              <input
                type="text"
                value={settings.facebookUrl || ''}
                onChange={(e) =>
                  setSettings({ ...settings, facebookUrl: e.target.value })
                }
                placeholder="https://www.facebook.com/Varnoxbd/"
                className="w-full px-3 py-2 bg-white border border-[#E5BCA9]/50 rounded-lg text-xs text-[#1C1917] focus:border-[#1877F2]"
              />
              <p className="text-[10px] text-[#8A8580]">
                Connected to official page: <strong className="text-[#1C1917]">https://www.facebook.com/Varnoxbd/</strong>
              </p>
            </div>

            {/* Instagram Profile Input */}
            <div className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#EFE8E1] space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-1.5 text-xs font-bold text-[#E4405F]">
                  <InstagramIcon className="w-4 h-4" />
                  <span>Instagram Profile URL</span>
                </label>
                {settings.instagramUrl && (
                  <a
                    href={settings.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[10px] font-semibold text-[#E4405F] hover:underline flex items-center gap-0.5"
                  >
                    <span>Visit Instagram</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
              <input
                type="text"
                value={settings.instagramUrl || ''}
                onChange={(e) =>
                  setSettings({ ...settings, instagramUrl: e.target.value })
                }
                placeholder="https://instagram.com/varnoxbd"
                className="w-full px-3 py-2 bg-white border border-[#E5BCA9]/50 rounded-lg text-xs text-[#1C1917] focus:border-[#E4405F]"
              />
            </div>

            {/* TikTok Profile Input */}
            <div className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#EFE8E1] space-y-1.5">
              <label className="block text-xs font-bold text-[#1C1917]">
                TikTok Profile URL (Optional)
              </label>
              <input
                type="text"
                value={settings.tiktokUrl || ''}
                onChange={(e) =>
                  setSettings({ ...settings, tiktokUrl: e.target.value })
                }
                placeholder="https://tiktok.com/@varnoxbd"
                className="w-full px-3 py-2 bg-white border border-[#E5BCA9]/50 rounded-lg text-xs text-[#1C1917]"
              />
            </div>

            {/* YouTube Channel Input */}
            <div className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#EFE8E1] space-y-1.5">
              <label className="block text-xs font-bold text-[#1C1917]">
                YouTube Channel URL (Optional)
              </label>
              <input
                type="text"
                value={settings.youtubeUrl || ''}
                onChange={(e) =>
                  setSettings({ ...settings, youtubeUrl: e.target.value })
                }
                placeholder="https://youtube.com/@varnoxbd"
                className="w-full px-3 py-2 bg-white border border-[#E5BCA9]/50 rounded-lg text-xs text-[#1C1917]"
              />
            </div>

            {/* Custom Added Social Links */}
            {settings.customSocialLinks && settings.customSocialLinks.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-[#EFE8E1]">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#6B7556] block">
                  Custom Added Platforms
                </span>
                {settings.customSocialLinks.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-xl bg-white border border-[#EFE8E1] flex flex-col sm:flex-row items-center gap-2"
                  >
                    <input
                      type="text"
                      value={item.label}
                      onChange={(e) =>
                        updateCustomSocialLink(item.id, 'label', e.target.value)
                      }
                      placeholder="e.g. Threads, Pinterest"
                      className="w-full sm:w-1/3 px-2.5 py-1.5 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-lg text-xs text-[#1C1917] font-semibold"
                    />
                    <input
                      type="text"
                      value={item.url}
                      onChange={(e) =>
                        updateCustomSocialLink(item.id, 'url', e.target.value)
                      }
                      placeholder="https://..."
                      className="w-full sm:flex-1 px-2.5 py-1.5 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-lg text-xs text-[#1C1917]"
                    />
                    <button
                      type="button"
                      onClick={() => removeCustomSocialLink(item.id)}
                      className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg shrink-0 self-end sm:self-center"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ========================================================
            3. WHATSAPP ORDERING & DIRECT CALL HOTLINE
        ======================================================== */}
        <div className="bg-white rounded-2xl border border-[#EFE8E1] p-4 sm:p-6 shadow-2xs space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#25D366]">
            <MessageCircle className="w-4 h-4 fill-[#25D366]" />
            <span>WhatsApp Ordering Channel</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                WhatsApp Direct Number *
              </label>
              <input
                type="text"
                required
                value={settings.whatsappNumber}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    whatsappNumber: e.target.value.replace(/[^0-9]/g, ''),
                  })
                }
                placeholder="8801777808328"
                className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-xl text-xs text-[#1C1917] font-mono"
              />
              <p className="text-[10px] text-[#8A8580] mt-1">
                Internationally formatted (e.g. 8801777808328)
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                Display Format (Customers see this) *
              </label>
              <input
                type="text"
                required
                value={settings.displayWhatsappNumber}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    displayWhatsappNumber: e.target.value,
                  })
                }
                placeholder="01777-808328"
                className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-xl text-xs text-[#1C1917]"
              />
              <p className="text-[10px] text-[#8A8580] mt-1">
                Shown on buttons & header
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                Direct Hotline / Phone Call
              </label>
              <input
                type="text"
                value={settings.phone || '01777-808328'}
                onChange={(e) =>
                  setSettings({ ...settings, phone: e.target.value })
                }
                placeholder="01777-808328"
                className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-xl text-xs text-[#1C1917]"
              />
              <p className="text-[10px] text-[#8A8580] mt-1">
                For direct telephone dialing
              </p>
            </div>
          </div>
        </div>

        {/* ========================================================
            4. ATELIER LOCATION & DELIVERY
        ======================================================== */}
        <div className="bg-white rounded-2xl border border-[#EFE8E1] p-4 sm:p-6 shadow-2xs space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#6B7556]">
            <MapPin className="w-4 h-4" />
            <span>Atelier Location & Delivery</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                Concierge Email
              </label>
              <input
                type="email"
                value={settings.email}
                onChange={(e) =>
                  setSettings({ ...settings, email: e.target.value })
                }
                className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-xl text-xs text-[#1C1917]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                Free Delivery Threshold (৳)
              </label>
              <input
                type="number"
                value={settings.freeShippingThreshold}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    freeShippingThreshold: Number(e.target.value),
                  })
                }
                className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-xl text-xs text-[#1C1917]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1C1917] mb-1">
              Atelier / Studio Address
            </label>
            <input
              type="text"
              value={settings.address}
              onChange={(e) =>
                setSettings({ ...settings, address: e.target.value })
              }
              className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-xl text-xs text-[#1C1917]"
            />
          </div>
        </div>

        {/* ========================================================
            5. MASTER ADMIN SECRET KEY (SECURITY LOCK)
        ======================================================== */}
        <div className="bg-[#1C1917] text-white rounded-2xl border border-[#BA8E42]/40 p-4 sm:p-6 shadow-md space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#BA8E42]">
              <KeyRound className="w-4 h-4" />
              <span>Admin Panel Security Lock</span>
            </div>
            <span className="text-[10px] bg-[#25D366]/20 text-[#25D366] px-2.5 py-0.5 rounded-full border border-[#25D366]/30 font-semibold">
              Lock Active
            </span>
          </div>

          <p className="text-xs text-[#FAF7F2]/75 leading-relaxed">
            This Secret Key locks the entire Admin Panel. Without entering this key, nobody can access or view any part of the admin panel.
          </p>

          <div>
            <label className="block text-xs font-semibold text-[#BA8E42] mb-1.5">
              Current Admin Secret Key *
            </label>
            <input
              type="text"
              value={settings.adminSecretKey || 'VERNOX-ADMIN-808328'}
              onChange={(e) =>
                setSettings({ ...settings, adminSecretKey: e.target.value })
              }
              placeholder="VERNOX-ADMIN-808328"
              className="w-full px-3.5 py-2.5 bg-[#252220] border border-[#BA8E42]/50 rounded-xl text-sm text-white font-mono tracking-wider focus:outline-none focus:border-[#BA8E42]"
            />
            <p className="text-[11px] text-[#FAF7F2]/50 mt-1.5 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#25D366]" />
              <span>Whenever you change this key, all previous sessions become invalid.</span>
            </p>
          </div>
        </div>
      </form>

      {/* Floating Sticky Save Bar on Mobile */}
      <div className="lg:hidden fixed bottom-14 inset-x-0 p-3 bg-white/95 backdrop-blur-md border-t border-[#EFE8E1] shadow-lg flex items-center justify-between z-30">
        <span className="text-xs font-medium text-[#6B6864]">
          {saveSuccess ? 'Changes saved!' : 'Ready to update settings?'}
        </span>
        <button
          type="button"
          onClick={() => handleSave()}
          disabled={saving}
          className="bg-[#1C1917] hover:bg-[#BA8E42] text-white px-5 py-2.5 rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 active:scale-95 transition-transform"
        >
          {saveSuccess ? (
            <Check className="w-4 h-4 text-emerald-300" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          <span>{saving ? 'Saving...' : saveSuccess ? 'Saved!' : 'Save Settings'}</span>
        </button>
      </div>
    </div>
  );
}
