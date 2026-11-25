import { Car, ShoppingBag, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { BusinessCategory } from '../data/businessData';

interface ImageWithFallbackProps {
  src?: string;
  alt: string;
  category: BusinessCategory;
  subtitle?: string;
  isCutout?: boolean;
  className?: string;
}

function getFallbackConfig(category: BusinessCategory) {
  switch (category) {
    case 'Skincare & Relief':
      return {
        gradient: 'from-slate-900 via-emerald-900 to-teal-800',
        Icon: Sparkles,
        label: 'DR TEE MONEY Skincare',
      };
    case 'Cars & Autos':
      return {
        gradient: 'from-slate-950 via-slate-900 to-zinc-800',
        Icon: Car,
        label: 'Verified Automobile',
      };
    case 'General Brands':
      return {
        gradient: 'from-slate-900 via-amber-950 to-slate-800',
        Icon: ShoppingBag,
        label: 'Curated Brand Deal',
      };
  }
}

export function ImageWithFallback({
  src,
  alt,
  category,
  subtitle,
  isCutout = false,
  className = 'h-full w-full',
}: ImageWithFallbackProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (!src || hasError) {
    const { gradient, Icon, label } = getFallbackConfig(category);
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br ${gradient} p-4 text-center text-white ${className}`}
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/20 backdrop-blur-xs">
          <Icon className="h-6 w-6 text-amber-400" />
        </div>
        <span className="mt-2.5 text-xs font-bold tracking-wide text-white/95">
          {label}
        </span>
        {subtitle && (
          <span className="mt-0.5 line-clamp-1 max-w-[200px] text-[11px] text-slate-300">
            {subtitle}
          </span>
        )}
      </div>
    );
  }

  if (isCutout) {
    return (
      <div
        className={`relative flex items-center justify-center bg-[radial-gradient(circle_at_50%_40%,#ffffff_0%,#ecfdf5_55%,#fef3c7_100%)] p-3 ${className}`}
      >
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          onError={() => setHasError(true)}
          className="h-full w-full object-contain drop-shadow-[0_12px_18px_rgba(15,23,42,0.22)] transition-transform duration-300 group-hover:scale-105"
        />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setHasError(true)}
      className={`object-cover object-center ${className}`}
    />
  );
}
