import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  MessageCircle,
  Minus,
  Package,
  Plus,
  Share2,
  ShoppingBag,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { PROFILE_CONFIG, type ProductOrService } from '../data/businessData';
import { buildWhatsAppUrl, formatSelectedItemsMessage } from '../utils/whatsapp';
import { ImageWithFallback } from './ImageWithFallback';

interface ProductDetailModalProps {
  item: ProductOrService | null;
  quantity: number;
  onClose: () => void;
  onAdd: (item: ProductOrService) => void;
  onUpdateQuantity: (id: string, delta: number) => void;
}

export function ProductDetailModal({
  item,
  quantity,
  onClose,
  onAdd,
  onUpdateQuantity,
}: ProductDetailModalProps) {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    setActiveImageIndex(0);
    setCopiedLink(false);
  }, [item?.id]);

  if (!item) return null;

  const activeImage = item.images[activeImageIndex] ?? item.images[0];
  const isCar = item.category === 'Cars & Autos';

  const getDirectItemUrl = () => {
    const url = new URL(window.location.href);
    url.searchParams.set('product', item.id);
    return url.toString();
  };

  const handleCopyDirectLink = async () => {
    const shareUrl = getDirectItemUrl();
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      window.prompt('Copy this direct link:', shareUrl);
    }
  };

  const handleShareViaWhatsApp = () => {
    const shareUrl = getDirectItemUrl();
    const topHighlights = item.highlights.slice(0, 3).join(' • ');
    const shareText = [
      `Check out *${item.title}* (${item.price}) from *${PROFILE_CONFIG.brandName}*`,
      topHighlights ? `Highlights: ${topHighlights}` : '',
      `View details: ${shareUrl}`,
    ]
      .filter(Boolean)
      .join('\n');

    window.open(
      `https://wa.me/?text=${encodeURIComponent(shareText)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const handleInstantWhatsApp = () => {
    const message = formatSelectedItemsMessage(PROFILE_CONFIG.brandName, [
      { item, quantity: Math.max(1, quantity) },
    ]);
    const url = buildWhatsAppUrl(PROFILE_CONFIG.whatsappNumber, message);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleWholesaleInquiry = () => {
    const message = `Hello ${PROFILE_CONFIG.brandName}, I would like to inquire about *Wholesale / Carton Pricing* for *${item.title}* (for pharmacy/vendor supply). Please share carton quantities and rates.`;
    const url = buildWhatsAppUrl(PROFILE_CONFIG.whatsappNumber, message);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div
      className="fixed inset-0 z-60 flex items-end justify-center bg-slate-950/65 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[90dvh] w-full max-w-3xl flex-col overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl md:grid md:grid-cols-12 md:overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-3.5 right-3.5 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/95 text-slate-700 shadow-md backdrop-blur-xs transition-colors hover:bg-white hover:text-slate-950"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Left: Multi-Photo Gallery */}
        <div className="flex flex-col bg-slate-100 p-4 md:col-span-6">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-slate-900">
            <ImageWithFallback
              src={activeImage}
              alt={`${item.title} - photo ${activeImageIndex + 1}`}
              category={item.category}
              subtitle={item.subtitle}
              isCutout={item.isCutout}
              className="h-full w-full"
            />
            {item.badge && (
              <span className="absolute top-3 left-3 rounded-full bg-amber-500 px-3 py-1 text-[11px] font-bold text-slate-950 shadow-sm">
                {item.badge}
              </span>
            )}
            {item.images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setActiveImageIndex(
                      (prev) => (prev - 1 + item.images.length) % item.images.length
                    )
                  }
                  aria-label="Previous photo"
                  className="absolute top-1/2 left-2.5 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-slate-950/65 text-white shadow-sm backdrop-blur-xs transition-colors hover:bg-slate-950/90"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveImageIndex((prev) => (prev + 1) % item.images.length)
                  }
                  aria-label="Next photo"
                  className="absolute top-1/2 right-2.5 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-slate-950/65 text-white shadow-sm backdrop-blur-xs transition-colors hover:bg-slate-950/90"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </>
            )}
          </div>

          {item.images.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
              {item.images.map((imgUrl, idx) => {
                const isSelected = idx === activeImageIndex;
                return (
                  <button
                    key={`${item.id}-thumb-${idx}`}
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    aria-label={`View photo ${idx + 1} of ${item.title}`}
                    className={`relative h-16 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition-all ${
                      isSelected
                        ? 'border-amber-500 ring-2 ring-amber-500/30'
                        : 'border-transparent opacity-75 hover:opacity-100'
                    }`}
                  >
                    <ImageWithFallback
                      src={imgUrl}
                      alt={`${item.title} thumbnail ${idx + 1}`}
                      category={item.category}
                      isCutout={item.isCutout}
                      className="h-full w-full"
                    />
                  </button>
                );
              })}
            </div>
          )}

          {/* Share & Direct Link Controls */}
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopyDirectLink}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              {copiedLink ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  <span className="text-emerald-700">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy Direct Link</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleShareViaWhatsApp}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-100"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span>Share Item via WhatsApp</span>
            </button>
          </div>
        </div>

        {/* Right: Details, Highlights & Actions */}
        <div className="flex min-w-0 flex-col p-5 sm:p-6 md:col-span-6 md:overflow-y-auto">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-amber-600">
              {item.category}
            </span>
            <h2 className="mt-1 text-xl font-extrabold leading-snug text-slate-900">
              {item.title}
            </h2>
            <p className="mt-1 text-xs font-medium text-slate-500">{item.subtitle}</p>

            <div className="mt-3 inline-flex items-baseline gap-2 rounded-xl bg-slate-100 px-3.5 py-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Price:
              </span>
              <span className="text-lg font-extrabold text-slate-900">{item.price}</span>
            </div>

            {/* Wholesale Banner */}
            {item.wholesaleNote && (
              <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50/80 p-3">
                <p className="text-xs font-bold text-emerald-900">{item.wholesaleNote}</p>
                <button
                  type="button"
                  onClick={handleWholesaleInquiry}
                  className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-emerald-700"
                >
                  <Package className="h-3.5 w-3.5" />
                  <span>Inquire Wholesale Price</span>
                </button>
              </div>
            )}

            {/* Auto Inspection & Swap Pills */}
            {item.autoSpecs && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-amber-400">
                  {item.autoSpecs.inspectionNote}
                </span>
                {item.autoSpecs.swapAvailable && (
                  <span className="rounded-lg bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-900">
                    Car Swap / Part-Exchange Accepted
                  </span>
                )}
              </div>
            )}

            <p className="mt-4 text-sm leading-relaxed text-slate-600">
              {item.description}
            </p>

            {item.highlights.length > 0 && (
              <div className="mt-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {isCar ? 'Key Specifications' : 'Benefits & Highlights'}
                </h3>
                <ul className="mt-2 grid grid-cols-1 gap-1.5">
                  {item.highlights.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2 text-xs font-medium text-slate-700"
                    >
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="mt-6 flex flex-col gap-2.5 border-t border-slate-100 pt-4">
            {item.isQuantityBased && quantity > 0 && (
              <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2">
                <span className="text-xs font-bold text-emerald-900">
                  In Inquiry Basket
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onUpdateQuantity(item.id, -1)}
                    aria-label="Decrease quantity"
                    className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-slate-700 shadow-xs hover:bg-slate-100"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="min-w-5 text-center text-sm font-bold text-emerald-950">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => onUpdateQuantity(item.id, 1)}
                    aria-label="Increase quantity"
                    className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600 text-white shadow-xs hover:bg-emerald-700"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                if (quantity === 0) onAdd(item);
                onClose();
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-bold text-white transition-all hover:bg-slate-800 active:scale-[0.99]"
            >
              <ShoppingBag className="h-4 w-4 text-amber-400" />
              <span>
                {quantity > 0 ? 'Done (Added to Basket)' : 'Add to WhatsApp Inquiry'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleInstantWhatsApp}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition-all hover:bg-emerald-700 active:scale-[0.99]"
            >
              <MessageCircle className="h-4 w-4" />
              <span>
                {isCar ? 'Inquire About This Car Now' : 'Order Instantly on WhatsApp'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
