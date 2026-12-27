'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { Home, Save, Check, Upload, Sparkles, Sliders, Bell } from 'lucide-react';
import { HomepageConfig } from '@/lib/types';

export default function AdminHomepageManager() {
  const [config, setConfig] = useState<HomepageConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    fetch('/api/admin/homepage')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.homepage) {
          setConfig({
            ...data.homepage,
            offer: data.homepage.offer || {
              enabled: true, title: '', text: '', image: '',
              buttonText: 'Shop now', buttonLink: '/shop', price: '',
            },
          });
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!config) return;

    setSaving(true);
    setSaveSuccess(false);

    try {
      const res = await fetch('/api/admin/homepage', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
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

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, target: 'hero' | 'offer' = 'hero') => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (data.success && data.url) {
        setConfig((prev) => {
          if (!prev) return null;
          return target === 'offer'
            ? { ...prev, offer: { ...(prev.offer as any), image: data.url } }
            : { ...prev, hero: { ...prev.hero, image: data.url } };
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUploadingImage(false);
    }
  };

  if (loading || !config) {
    return (
      <div className="p-8 text-center text-xs text-gray-500">
        Loading homepage layout settings...
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto w-full space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#EFE8E1] shadow-2xs">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#C87D87]">
            Visual Merchandising
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-medium text-[#1C1917] mt-0.5">
            Homepage Editor
          </h1>
          <p className="text-xs text-[#6B6864] mt-1">
            Customize hero editorial banner, toggle sections, and change announcements without code.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 bg-[#1C1917] hover:bg-[#C87D87] text-white px-6 py-2.5 rounded-xl text-xs font-semibold shadow-xs transition-all disabled:opacity-50"
        >
          {saveSuccess ? (
            <>
              <Check className="w-4 h-4 text-emerald-300" />
              <span>Saved Successfully!</span>
            </>
          ) : saving ? (
            <span>Saving changes...</span>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>Save Homepage</span>
            </>
          )}
        </button>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Top Announcement Bar */}
        <div className="bg-white p-5 rounded-2xl border border-[#EFE8E1] space-y-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#6B7556]">
              <Bell className="w-4 h-4" />
              <span>Top Announcement Ribbon</span>
            </div>
            <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={config.announcement.enabled}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    announcement: {
                      ...config.announcement,
                      enabled: e.target.checked,
                    },
                  })
                }
                className="w-4 h-4 accent-[#C87D87]"
              />
              <span>Display Banner</span>
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1C1917] mb-1">
              Banner Message Text
            </label>
            <input
              type="text"
              value={config.announcement.text}
              onChange={(e) =>
                setConfig({
                  ...config,
                  announcement: { ...config.announcement, text: e.target.value },
                })
              }
              className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-lg text-xs text-[#1C1917]"
            />
          </div>
        </div>

        {/* Hero Banner Section */}
        <div className="bg-white p-5 rounded-2xl border border-[#EFE8E1] space-y-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#C87D87]">
              <Sparkles className="w-4 h-4" />
              <span>Editorial Hero Banner</span>
            </div>
            <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={config.hero.enabled}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    hero: { ...config.hero, enabled: e.target.checked },
                  })
                }
                className="w-4 h-4 accent-[#C87D87]"
              />
              <span>Enable Hero</span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                Badge Headline
              </label>
              <input
                type="text"
                value={config.hero.badge || ''}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    hero: { ...config.hero, badge: e.target.value },
                  })
                }
                placeholder="e.g. Artisanal Perfume Boutique • Dhaka"
                className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-lg text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                Main Hero Title
              </label>
              <input
                type="text"
                value={config.hero.title}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    hero: { ...config.hero, title: e.target.value },
                  })
                }
                className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-lg text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1C1917] mb-1">
              Hero Subtitle / Description
            </label>
            <textarea
              rows={2}
              value={config.hero.subtitle}
              onChange={(e) =>
                setConfig({
                  ...config,
                  hero: { ...config.hero, subtitle: e.target.value },
                })
              }
              className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-lg text-xs"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                Primary Button Text
              </label>
              <input
                type="text"
                value={config.hero.buttonText}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    hero: { ...config.hero, buttonText: e.target.value },
                  })
                }
                className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-lg text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                Primary Button Destination Link
              </label>
              <input
                type="text"
                value={config.hero.buttonLink}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    hero: { ...config.hero, buttonLink: e.target.value },
                  })
                }
                className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-lg text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1C1917] mb-1">
              Banner Price / Offer Text (e.g. ৳399)
            </label>
            <input
              type="text"
              value={config.hero.price || ''}
              onChange={(e) =>
                setConfig({
                  ...config,
                  hero: { ...config.hero, price: e.target.value },
                })
              }
              placeholder="৳399"
              className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-lg text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1C1917] mb-1">
              Hero Banner Image / Offer Poster (upload or paste URL)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={config.hero.image}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    hero: { ...config.hero, image: e.target.value },
                  })
                }
                className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-lg text-xs"
              />
              <label className="cursor-pointer px-4 py-2 bg-[#FAF7F2] border border-[#E5BCA9]/60 rounded-lg text-xs font-semibold flex items-center gap-1.5 shrink-0">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadingImage ? '...' : 'Upload'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e, 'hero')}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>

        
        {/* Offer Poster Editor */}
        <div className="bg-white p-5 rounded-2xl border border-[#EFE8E1] space-y-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <div className="text-xs font-bold uppercase tracking-wider text-[#6B7556]">
              Offer Poster Banner
            </div>
            <label className="flex items-center gap-2 text-xs font-medium">
              Show
              <input
                type="checkbox"
                checked={!!config.offer?.enabled}
                onChange={(e) => setConfig({ ...config, offer: { ...(config.offer as any), enabled: e.target.checked } })}
                className="w-4 h-4 accent-[#C87D87]"
              />
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">Offer Title</label>
              <input type="text" value={config.offer?.title || ''}
                onChange={(e) => setConfig({ ...config, offer: { ...(config.offer as any), title: e.target.value } })}
                className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-lg text-xs" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">Price Label</label>
              <input type="text" value={config.offer?.price || ''} placeholder="৳399"
                onChange={(e) => setConfig({ ...config, offer: { ...(config.offer as any), price: e.target.value } })}
                className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-lg text-xs" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">Offer Text</label>
              <input type="text" value={config.offer?.text || ''}
                onChange={(e) => setConfig({ ...config, offer: { ...(config.offer as any), text: e.target.value } })}
                className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-lg text-xs" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">Button Text</label>
              <input type="text" value={config.offer?.buttonText || ''}
                onChange={(e) => setConfig({ ...config, offer: { ...(config.offer as any), buttonText: e.target.value } })}
                className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-lg text-xs" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">Button Link</label>
              <input type="text" value={config.offer?.buttonLink || ''} placeholder="/shop"
                onChange={(e) => setConfig({ ...config, offer: { ...(config.offer as any), buttonLink: e.target.value } })}
                className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-lg text-xs" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">Offer Poster Image (upload or paste URL)</label>
              <div className="flex gap-2">
                <input type="text" value={config.offer?.image || ''}
                  onChange={(e) => setConfig({ ...config, offer: { ...(config.offer as any), image: e.target.value } })}
                  className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-lg text-xs" />
                <label className="cursor-pointer px-4 py-2 bg-[#FAF7F2] border border-[#E5BCA9]/60 rounded-lg text-xs font-semibold flex items-center gap-1.5 shrink-0">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingImage ? '...' : 'Upload'}</span>
                  <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, 'offer')} className="hidden" />
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Section Toggles */}
        <div className="bg-white p-5 rounded-2xl border border-[#EFE8E1] space-y-4 shadow-2xs">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#6B7556]">
            <Sliders className="w-4 h-4" />
            <span>Storefront Section Visibility</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            {[
              { key: 'categoriesEnabled', label: 'Shop by Category Section' },
              { key: 'bestSellersEnabled', label: 'Featured Product Section' },
              { key: 'fragranceDiscoveryEnabled', label: 'Fragrance Discovery (unused)' },
              { key: 'newArrivalsEnabled', label: 'New Arrivals (unused)' },
              { key: 'whyVarnoxEnabled', label: 'Trust Section (4 items below)' },
              { key: 'reviewsEnabled', label: 'Customer Reviews & Social Proof' },
              { key: 'finalCtaEnabled', label: 'Final Conversion CTA Banner' },
            ].map(({ key, label }) => (
              <label
                key={key}
                className="flex items-center justify-between p-3 rounded-xl bg-[#FAF7F2] border border-[#EFE8E1] cursor-pointer hover:border-[#E5BCA9]"
              >
                <span className="text-xs font-medium text-[#1C1917]">{label}</span>
                <input
                  type="checkbox"
                  checked={(config.sections as any)[key]}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      sections: {
                        ...config.sections,
                        [key]: e.target.checked,
                      },
                    })
                  }
                  className="w-4 h-4 accent-[#C87D87]"
                />
              </label>
            ))}
          </div>
        </div>

        {/* Trust Pillars Editor */}
        <div className="bg-white p-5 rounded-2xl border border-[#EFE8E1] space-y-4 shadow-2xs">
          <div className="text-xs font-bold uppercase tracking-wider text-[#6B7556]">
            Trust Section Items
          </div>
          {(config.whyVarnox || []).map((pillar, i) => (
            <div key={i} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={pillar.title}
                onChange={(e) => {
                  const next = [...config.whyVarnox];
                  next[i] = { ...next[i], title: e.target.value };
                  setConfig({ ...config, whyVarnox: next });
                }}
                placeholder="Title"
                className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-lg text-xs"
              />
              <input
                type="text"
                value={pillar.description}
                onChange={(e) => {
                  const next = [...config.whyVarnox];
                  next[i] = { ...next[i], description: e.target.value };
                  setConfig({ ...config, whyVarnox: next });
                }}
                placeholder="Short description"
                className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-lg text-xs"
              />
            </div>
          ))}
        </div>

        {/* Final CTA Customization */}
        <div className="bg-white p-5 rounded-2xl border border-[#EFE8E1] space-y-4 shadow-2xs">
          <div className="text-xs font-bold uppercase tracking-wider text-[#6B7556]">
            Final CTA Banner Content
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                Heading
              </label>
              <input
                type="text"
                value={config.finalCta.title}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    finalCta: { ...config.finalCta, title: e.target.value },
                  })
                }
                className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-lg text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                Subheading
              </label>
              <input
                type="text"
                value={config.finalCta.subtitle}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    finalCta: { ...config.finalCta, subtitle: e.target.value },
                  })
                }
                className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-lg text-xs"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="bg-[#1C1917] hover:bg-[#BA8E42] text-white px-8 py-3 rounded-xl text-xs font-semibold shadow-sm transition-all"
          >
            {saving ? 'Saving...' : 'Apply Homepage Changes'}
          </button>
        </div>
      </form>

      {/* Floating Sticky Save Bar on Mobile */}
      <div className="lg:hidden fixed bottom-14 inset-x-0 p-3 bg-white/95 backdrop-blur-md border-t border-[#EFE8E1] shadow-lg flex items-center justify-between z-30">
        <span className="text-xs font-medium text-[#6B6864]">
          {saveSuccess ? 'Changes saved!' : 'Homepage edited?'}
        </span>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="bg-[#1C1917] hover:bg-[#BA8E42] text-white px-5 py-2.5 rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 active:scale-95 transition-transform"
        >
          {saveSuccess ? (
            <Check className="w-4 h-4 text-emerald-300" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          <span>{saving ? 'Saving...' : saveSuccess ? 'Saved!' : 'Save Banners'}</span>
        </button>
      </div>
    </div>
  );
}

