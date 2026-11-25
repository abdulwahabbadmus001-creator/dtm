import {
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  MessageCircle,
  Minus,
  Plus,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  CATEGORIES,
  PROFILE_CONFIG,
  type AutoBrandFilter,
  type BusinessCategory,
  type ProductOrService,
} from '../data/businessData';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import { ImageWithFallback } from './ImageWithFallback';

interface CatalogSectionProps {
  items: ProductOrService[];
  isLoading: boolean;
  fetchError: string | null;
  selectedCategory: 'All' | BusinessCategory;
  onSelectCategory: (category: 'All' | BusinessCategory) => void;
  quantities: Record<string, number>;
  onAdd: (item: ProductOrService) => void;
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
  onOpenDetail: (item: ProductOrService) => void;
}

export function CatalogSection({
  items,
  isLoading,
  fetchError,
  selectedCategory,
  onSelectCategory,
  quantities,
  onAdd,
  onUpdateQuantity,
  onRemove,
  onOpenDetail,
}: CatalogSectionProps) {
  const [selectedAutoBrand, setSelectedAutoBrand] =
    useState<AutoBrandFilter>('All Cars');
  const [searchQuery, setSearchQuery] = useState('');
  const [cardImageIndexes, setCardImageIndexes] = useState<Record<string, number>>({});

  const cycleCardImage = (
    e: React.MouseEvent,
    itemId: string,
    totalImages: number,
    direction: 1 | -1
  ) => {
    e.stopPropagation();
    setCardImageIndexes((prev) => {
      const current = prev[itemId] ?? 0;
      const next = (current + direction + totalImages) % totalImages;
      return { ...prev, [itemId]: next };
    });
  };

  const handleCategoryChange = (category: 'All' | BusinessCategory) => {
    onSelectCategory(category);
    if (category !== 'Cars & Autos') {
      setSelectedAutoBrand('All Cars');
    }
  };

  // Only show category pills that actually have items
  const availableCategories = useMemo(() => {
    if (items.length === 0) return [];
    return CATEGORIES.filter(
      (cat) => cat === 'All' || items.some((item) => item.category === cat)
    );
  }, [items]);

  // Only show car brand pills that exist in uploaded Cars & Autos items
  const availableAutoBrands = useMemo<AutoBrandFilter[]>(() => {
    const carBrands = new Set(
      items
        .filter((item) => item.category === 'Cars & Autos' && item.brand && item.brand !== 'All Brands')
        .map((item) => item.brand as Exclude<AutoBrandFilter, 'All Cars'>)
    );
    if (carBrands.size === 0) return [];
    return ['All Cars', ...Array.from(carBrands)];
  }, [items]);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return items.filter((item) => {
      const matchesCategory =
        selectedCategory === 'All' || item.category === selectedCategory;

      const matchesAutoBrand =
        selectedCategory !== 'Cars & Autos' ||
        selectedAutoBrand === 'All Cars' ||
        item.brand === selectedAutoBrand;

      const matchesQuery =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.subtitle.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        (item.brand && item.brand.toLowerCase().includes(query)) ||
        item.highlights.some((h) => h.toLowerCase().includes(query)) ||
        (item.badge && item.badge.toLowerCase().includes(query));

      return matchesCategory && matchesAutoBrand && matchesQuery;
    });
  }, [items, selectedCategory, selectedAutoBrand, searchQuery]);

  const directWhatsAppUrl = buildWhatsAppUrl(
    PROFILE_CONFIG.whatsappNumber,
    `Hello ${PROFILE_CONFIG.brandName}, I would like to inquire about available stock and deals.`
  );

  return (
    <section
      id="catalog"
      className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <span className="text-xs font-bold uppercase tracking-wider text-amber-600">
            DR TEE MONEY Catalog
          </span>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Skincare, Verified Cars &amp; Brand Deals
          </h2>
          <p className="mt-1.5 max-w-xl text-sm text-slate-600">
            Tap any item to view full photos and specs, or add multiple items to your
            Inquiry Basket and send directly to WhatsApp.
          </p>
        </div>

        {/* Search Bar */}
        {items.length > 0 && (
          <div className="relative w-full md:w-80">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search creams, cars, brands..."
              aria-label="Search catalog"
              className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-10 pl-10 text-base text-slate-900 shadow-xs transition-colors placeholder:text-slate-400 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 focus:outline-none sm:text-sm"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Category Filter Tabs */}
      {availableCategories.length > 1 && (
        <div
          className="mt-6 flex flex-wrap gap-2"
          role="tablist"
          aria-label="Catalog categories"
        >
          {availableCategories.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleCategoryChange(category)}
                className={`min-h-[44px] rounded-full px-4 py-2 text-xs font-bold transition-all sm:text-sm ${
                  isActive
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      )}

      {/* Car Brand Sub-Filter Chips */}
      {selectedCategory === 'Cars & Autos' && availableAutoBrands.length > 1 && (
        <div
          className="mt-3 flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white p-2.5"
          aria-label="Filter cars by brand"
        >
          <span className="px-2 text-xs font-bold uppercase tracking-wider text-slate-400">
            Brand:
          </span>
          {availableAutoBrands.map((brand) => {
            const isSelected = selectedAutoBrand === brand;
            return (
              <button
                key={brand}
                type="button"
                onClick={() => setSelectedAutoBrand(brand)}
                className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  isSelected
                    ? 'bg-amber-500 text-slate-950 shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                }`}
              >
                {brand}
              </button>
            );
          })}
        </div>
      )}

      {/* Loading Skeletons */}
      {isLoading ? (
        <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
            >
              <div className="aspect-[16/10] w-full animate-pulse bg-slate-200" />
              <div className="flex flex-1 flex-col space-y-3 p-5">
                <div className="h-5 w-3/4 animate-pulse rounded-md bg-slate-200" />
                <div className="h-3.5 w-1/2 animate-pulse rounded-md bg-slate-100" />
                <div className="h-10 w-full animate-pulse rounded-md bg-slate-100" />
                <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4">
                  <div className="h-6 w-24 animate-pulse rounded-md bg-slate-200" />
                  <div className="h-10 w-28 animate-pulse rounded-xl bg-slate-200" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : fetchError ? (
        <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center">
          <p className="text-base font-bold text-slate-900">
            Unable to load live catalog right now
          </p>
          <p className="mt-1 text-sm text-slate-600">
            You can still submit a Custom Request below or chat directly on WhatsApp.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <a
              href="#custom-request"
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-slate-800"
            >
              Submit Custom Request
            </a>
            <a
              href={directWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Chat on WhatsApp (+234 813 934 7276)</span>
            </a>
          </div>
        </div>
      ) : items.length === 0 ? (
        /* Empty Storefront State */
        <div className="mt-8 rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xs sm:p-12">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-900 text-amber-400">
            <Sparkles className="h-7 w-7" />
          </div>
          <h3 className="mt-4 text-xl font-extrabold text-slate-900 sm:text-2xl">
            New Stock &amp; Deals Updating Soon
          </h3>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-slate-600">
            DR TEE MONEY is currently updating fresh skincare inventory, verified Tokunbo
            &amp; Nigerian-used vehicles, and brand deals. Need something urgently? Send a
            Custom Request or chat directly on WhatsApp.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <a
              href="#custom-request"
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-slate-900 px-6 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-slate-800"
            >
              Submit a Custom Request
            </a>
            <a
              href={directWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-emerald-700"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Chat on WhatsApp (+234 813 934 7276)</span>
            </a>
          </div>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-base font-bold text-slate-800">
            No matching items found
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Try clearing your filters or submit a{' '}
            <a
              href="#custom-request"
              className="font-semibold text-emerald-700 underline underline-offset-2"
            >
              Custom Request
            </a>{' '}
            below.
          </p>
        </div>
      ) : (
        <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
          {filteredItems.map((item) => {
            const qty = quantities[item.id] ?? 0;
            const photoCount = item.images.length;
            const activePhotoIndex =
              (cardImageIndexes[item.id] ?? 0) % Math.max(1, photoCount);

            return (
              <article
                key={item.id}
                className={`group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border bg-white shadow-sm transition-shadow hover:shadow-md ${
                  qty > 0
                    ? 'border-emerald-500 ring-1 ring-emerald-500/30'
                    : 'border-slate-200/80'
                }`}
              >
                {/* Clickable Photo Header */}
                <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-slate-100">
                  <button
                    type="button"
                    onClick={() => onOpenDetail(item)}
                    className="block h-full w-full text-left focus:outline-none"
                    aria-label={`View photos and details for ${item.title}`}
                  >
                    <ImageWithFallback
                      src={item.images[activePhotoIndex]}
                      alt={`${item.title} - photo ${activePhotoIndex + 1}`}
                      category={item.category}
                      subtitle={item.subtitle}
                      isCutout={item.isCutout}
                      className={
                        item.isCutout
                          ? 'h-full w-full'
                          : 'h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105'
                      }
                    />
                  </button>

                  {/* Left / Right Photo Switcher Arrows */}
                  {photoCount > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={(e) => cycleCardImage(e, item.id, photoCount, -1)}
                        aria-label={`Previous photo of ${item.title}`}
                        className="absolute top-1/2 left-2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-slate-950/65 text-white opacity-90 shadow-sm backdrop-blur-xs transition-all hover:bg-slate-950/90 sm:opacity-0 sm:group-hover:opacity-100"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => cycleCardImage(e, item.id, photoCount, 1)}
                        aria-label={`Next photo of ${item.title}`}
                        className="absolute top-1/2 right-2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-slate-950/65 text-white opacity-90 shadow-sm backdrop-blur-xs transition-all hover:bg-slate-950/90 sm:opacity-0 sm:group-hover:opacity-100"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </>
                  )}

                  {/* Top Badges */}
                  <div className="pointer-events-none absolute inset-x-3 top-3 flex flex-wrap items-start justify-between gap-1.5">
                    <span className="rounded-md bg-slate-900/85 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
                      {item.brand ?? item.category}
                    </span>

                    {item.badge && (
                      <span className="rounded-full bg-amber-500 px-2.5 py-1 text-[11px] font-bold text-slate-950 shadow-xs">
                        {item.badge}
                      </span>
                    )}
                  </div>

                  {/* Bottom Photo Gallery & Quick View Badges */}
                  <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between">
                    {photoCount > 1 ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-950/80 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-xs">
                        <Camera className="h-3 w-3 text-amber-400" />
                        <span>
                          {activePhotoIndex + 1}/{photoCount} photos
                        </span>
                      </span>
                    ) : (
                      <span />
                    )}

                    <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-slate-900 shadow-xs backdrop-blur-xs">
                      <Eye className="h-3 w-3" />
                      <span>Details</span>
                    </span>
                  </div>
                </div>

                {/* Card Body */}
                <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
                  <button
                    type="button"
                    onClick={() => onOpenDetail(item)}
                    className="min-w-0 text-left focus:outline-none"
                  >
                    <h3 className="line-clamp-1 text-base font-bold leading-snug text-slate-900 transition-colors group-hover:text-amber-700 sm:text-lg">
                      {item.title}
                    </h3>
                    {item.subtitle && (
                      <p className="mt-1 line-clamp-1 text-xs font-medium leading-relaxed text-slate-500">
                        {item.subtitle}
                      </p>
                    )}
                  </button>

                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                    {item.description}
                  </p>

                  {/* Concise Non-Duplicate Pills */}
                  {item.autoSpecs ? (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                        {item.autoSpecs.inspectionNote}
                      </span>
                      {item.autoSpecs.swapAvailable && (
                        <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                          Car Swap Accepted
                        </span>
                      )}
                    </div>
                  ) : (
                    (item.wholesaleNote || item.highlights.length > 0) && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {item.wholesaleNote && (
                          <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-800 ring-1 ring-emerald-200">
                            Wholesale / Carton Deals
                          </span>
                        )}
                        {item.highlights.slice(0, 2).map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )
                  )}

                  {/* Price & Action Controls */}
                  <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                    <div className="min-w-0">
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Price
                      </span>
                      <span className="break-words text-base font-extrabold text-slate-900">
                        {item.price}
                      </span>
                    </div>

                    {qty === 0 ? (
                      <button
                        type="button"
                        onClick={() => onAdd(item)}
                        className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white transition-all hover:bg-emerald-600 active:scale-[0.98]"
                      >
                        <Plus className="h-4 w-4" />
                        <span>Add to Inquiry</span>
                      </button>
                    ) : item.isQuantityBased ? (
                      <div className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 p-1">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.id, -1)}
                          aria-label={`Decrease quantity of ${item.title}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-slate-700 shadow-xs transition-colors hover:bg-slate-100"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-7 text-center text-sm font-bold text-emerald-900">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.id, 1)}
                          aria-label={`Increase quantity of ${item.title}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white shadow-xs transition-colors hover:bg-emerald-700"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onRemove(item.id)}
                        className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800 transition-colors hover:bg-emerald-100"
                      >
                        <Check className="h-4 w-4 text-emerald-600" />
                        <span>Selected</span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
