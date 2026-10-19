import React from 'react';
import Image from 'next/image';
import Link from 'next/link';

interface PromoBannerProps {
  scriptWord: string; // e.g. "Sweet", "Female", "Royal"
  subTitle: string; // e.g. "COLLECTION"
  tagline: string; // e.g. "PREMIUM PERFUME OIL"
  features?: string[]; // e.g. ["SKIN SAFE • ALCOHOL FREE", "LONG LASTING 8-12 HOURS"]
  imageUrl: string;
  imageAlt: string;
  href?: string;
  theme?: 'amber' | 'pink' | 'emerald';
  priority?: boolean;
}

export default function PromoBanner({
  scriptWord,
  subTitle = 'COLLECTION',
  tagline = 'PREMIUM PERFUME OIL',
  features = ['SKIN SAFE • ALCOHOL FREE', 'LONG LASTING 8-12 HOURS'],
  imageUrl,
  imageAlt,
  href = '/shop',
  theme = 'amber',
  priority = false,
}: PromoBannerProps) {
  const themeClasses = {
    amber: {
      bg: 'bg-gradient-to-r from-[#8C5D23] via-[#BA8338] to-[#DF9E48]',
      scriptColor: 'text-[#FFF2D4]',
      subColor: 'text-[#FFF8EA]',
      tagColor: 'text-[#FCE5B5]',
      badgeColor: 'text-[#FFE8C2]/90',
    },
    pink: {
      bg: 'bg-gradient-to-r from-[#F7D2DA] via-[#F4B5C3] to-[#ECA0B2]',
      scriptColor: 'text-[#B82B48]',
      subColor: 'text-[#9A1D36]',
      tagColor: 'text-[#87192F]',
      badgeColor: 'text-[#691425]/80',
    },
    emerald: {
      bg: 'bg-gradient-to-r from-[#3D4734] via-[#5A684C] to-[#798A68]',
      scriptColor: 'text-[#F1F6EC]',
      subColor: 'text-[#E0ECDA]',
      tagColor: 'text-[#C9DFC0]',
      badgeColor: 'text-[#DDE9D6]/90',
    },
  }[theme];

  return (
    <div className="px-3 sm:px-4">
      <Link
        href={href}
        className={`group relative block w-full rounded-2xl sm:rounded-3xl overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 aspect-[2.35/1] sm:aspect-[3.2/1] ${themeClasses.bg}`}
      >
        {/* Banner Content Layout */}
        <div className="relative w-full h-full flex items-center justify-between px-4 sm:px-8 z-10">
          {/* Left Text Block */}
          <div className="flex flex-col justify-center max-w-[62%] sm:max-w-[55%] py-2 sm:py-4">
            {/* Script Heading */}
            <div className="relative">
              <span
                className={`font-script text-3xl sm:text-5xl lg:text-6xl font-normal leading-none block drop-shadow-2xs ${themeClasses.scriptColor}`}
              >
                {scriptWord}
              </span>
              <span
                className={`text-[11px] sm:text-base font-bold tracking-[0.25em] uppercase block -mt-1 sm:-mt-2 ${themeClasses.subColor}`}
              >
                {subTitle}
              </span>
            </div>

            {/* Tagline */}
            <span
              className={`text-[7.5px] sm:text-xs font-semibold tracking-wider uppercase mt-1 block ${themeClasses.tagColor}`}
            >
              {tagline}
            </span>

            {/* Micro Feature Badges */}
            {features.length > 0 && (
              <div className="flex items-center gap-2 mt-2 sm:mt-3 flex-wrap">
                {features.map((feat, i) => (
                  <span
                    key={i}
                    className={`text-[6.5px] sm:text-[9.5px] font-medium tracking-tight uppercase ${themeClasses.badgeColor}`}
                  >
                    {feat}
                    {i < features.length - 1 && <span className="ml-2 opacity-60">|</span>}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Right Showcase Image */}
          <div className="relative h-full w-[45%] sm:w-[40%] flex items-center justify-end">
            <div className="relative h-[95%] w-full">
              <Image
                src={imageUrl}
                alt={imageAlt}
                fill
                priority={priority}
                sizes="(max-width: 640px) 45vw, 30vw"
                className="object-contain object-right drop-shadow-xl group-hover:scale-103 transition-transform duration-500"
              />
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
}
