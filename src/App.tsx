import { useEffect, useMemo, useState } from 'react';
import { CatalogSection } from './components/CatalogSection';
import { CookieConsent } from './components/CookieConsent';
import { CustomRequestForm } from './components/CustomRequestForm';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { FloatingInquiryBar, InquiryDrawer } from './components/InquiryDrawer';
import { Navbar } from './components/Navbar';
import { ProductDetailModal } from './components/ProductDetailModal';
import { TrustAndReviews } from './components/TrustAndReviews';
import {
  getCategoryFromSlug,
  getCategorySlug,
  type BusinessCategory,
  type ProductOrService,
} from './data/businessData';
import { fetchLiveItems } from './lib/itemsApi';
import { AdminDashboard } from './pages/AdminDashboard';
import {
  getCookieConsent,
  loadPersistedBasket,
  loadPersistedCustomer,
  loadPreferredCategory,
  saveCookieConsent,
  savePersistedBasket,
  savePersistedCustomer,
  savePreferredCategory,
  type CookieConsentChoice,
  type PersistedCustomer,
} from './utils/cookies';
import type { SelectedBasketItem } from './utils/whatsapp';

const ADMIN_PATH = '/admin_dr_tee_money';

function isAdminPath(): boolean {
  const normalized = window.location.pathname.replace(/\/+$/, '');
  return normalized === ADMIN_PATH;
}

function getInitialCategory(): 'All' | BusinessCategory {
  const params = new URLSearchParams(window.location.search);
  const fromUrl = getCategoryFromSlug(params.get('category'));
  if (fromUrl) return fromUrl;
  return loadPreferredCategory() ?? 'All';
}

export function App() {
  const adminRoute = isAdminPath();

  // Inject <meta name="robots" content="noindex, nofollow" /> on secret admin route
  useEffect(() => {
    if (!adminRoute) return;

    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);

    return () => {
      document.head.removeChild(meta);
    };
  }, [adminRoute]);

  const [items, setItems] = useState<ProductOrService[]>([]);
  const [isLoadingItems, setIsLoadingItems] = useState(!adminRoute);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const [selectedCategory, setSelectedCategory] =
    useState<'All' | BusinessCategory>(getInitialCategory);
  const [quantities, setQuantities] = useState<Record<string, number>>(loadPersistedBasket);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [detailItem, setDetailItem] = useState<ProductOrService | null>(null);
  const [isPolicyModalOpen, setIsPolicyModalOpen] = useState(false);

  const [cookieConsent, setCookieConsent] = useState<CookieConsentChoice | null>(
    getCookieConsent
  );
  const [showCookieBanner, setShowCookieBanner] = useState<boolean>(
    () => getCookieConsent() === null
  );
  const [savedCustomer, setSavedCustomer] = useState<PersistedCustomer>(loadPersistedCustomer);

  // Fetch live catalog items from Supabase on storefront load
  useEffect(() => {
    if (adminRoute) return;

    let cancelled = false;
    setIsLoadingItems(true);
    setFetchError(null);

    fetchLiveItems()
      .then((liveItems) => {
        if (cancelled) return;
        setItems(liveItems);

        const params = new URLSearchParams(window.location.search);
        const productId = params.get('product');
        if (productId) {
          const matched = liveItems.find((item) => item.id === productId) ?? null;
          setDetailItem(matched);
        }
      })
      .catch((err) => {
        if (cancelled) return;
        setFetchError(
          err instanceof Error ? err.message : 'Could not fetch live items.'
        );
      })
      .finally(() => {
        if (!cancelled) setIsLoadingItems(false);
      });

    return () => {
      cancelled = true;
    };
  }, [adminRoute]);

  const isAnyModalOrDrawerOpen = isDrawerOpen || detailItem !== null || isPolicyModalOpen;

  // Lock background scroll when any modal or drawer is open
  useEffect(() => {
    if (adminRoute) return;
    const previousOverflow = document.body.style.overflow;
    if (isAnyModalOrDrawerOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [adminRoute, isAnyModalOrDrawerOpen]);

  // Persist basket to cookie + localStorage
  useEffect(() => {
    savePersistedBasket(quantities);
  }, [quantities]);

  // Sync category & product modal state to URL query parameters on storefront
  useEffect(() => {
    if (adminRoute || isLoadingItems) return;

    const url = new URL(window.location.href);
    if (selectedCategory === 'All') {
      url.searchParams.delete('category');
    } else {
      url.searchParams.set('category', getCategorySlug(selectedCategory));
    }

    if (detailItem) {
      url.searchParams.set('product', detailItem.id);
    } else {
      url.searchParams.delete('product');
    }

    window.history.replaceState({}, '', url.toString());
  }, [adminRoute, isLoadingItems, selectedCategory, detailItem]);

  const selectedItems: SelectedBasketItem[] = useMemo(() => {
    return items
      .filter((item) => (quantities[item.id] ?? 0) > 0)
      .map((item) => ({
        item,
        quantity: quantities[item.id],
      }));
  }, [items, quantities]);

  const totalCount = useMemo(
    () => selectedItems.reduce((sum, entry) => sum + entry.quantity, 0),
    [selectedItems]
  );

  const estimatedTotal = useMemo(
    () =>
      selectedItems.reduce((sum, { item, quantity }) => {
        if (typeof item.numericPrice === 'number') {
          return sum + item.numericPrice * quantity;
        }
        return sum;
      }, 0),
    [selectedItems]
  );

  if (adminRoute) {
    return <AdminDashboard />;
  }

  const handleSelectCategory = (category: 'All' | BusinessCategory) => {
    setSelectedCategory(category);
    savePreferredCategory(category);
  };

  const handleAcceptAllCookies = () => {
    saveCookieConsent('all');
    setCookieConsent('all');
    setShowCookieBanner(false);
    savePreferredCategory(selectedCategory);
  };

  const handleEssentialOnlyCookies = () => {
    saveCookieConsent('essential');
    setCookieConsent('essential');
    setSavedCustomer({ name: '', location: '' });
    setShowCookieBanner(false);
  };

  const handleSaveCustomer = (customer: { name?: string; location?: string }) => {
    savePersistedCustomer(customer);
    if (getCookieConsent() === 'all') {
      setSavedCustomer(loadPersistedCustomer());
    }
  };

  const handleAdd = (item: ProductOrService) => {
    setQuantities((prev) => ({
      ...prev,
      [item.id]: 1,
    }));
  };

  const handleUpdateQuantity = (id: string, delta: number) => {
    setQuantities((prev) => {
      const nextQty = (prev[id] ?? 0) + delta;
      if (nextQty <= 0) {
        const rest = { ...prev };
        delete rest[id];
        return rest;
      }
      return {
        ...prev,
        [id]: nextQty,
      };
    });
  };

  const handleRemove = (id: string) => {
    setQuantities((prev) => {
      const rest = { ...prev };
      delete rest[id];
      return rest;
    });
  };

  const handleClearAll = () => {
    setQuantities({});
  };

  const hideBottomFloatingControls = showCookieBanner || isAnyModalOrDrawerOpen;

  return (
    <div className="min-h-screen bg-slate-50 pb-28 text-slate-900">
      <Navbar
        totalCount={totalCount}
        onOpenBasket={() => setIsDrawerOpen(true)}
        onSelectCategory={handleSelectCategory}
      />

      <main>
        <Hero />
        <CatalogSection
          items={items}
          isLoading={isLoadingItems}
          fetchError={fetchError}
          selectedCategory={selectedCategory}
          onSelectCategory={handleSelectCategory}
          quantities={quantities}
          onAdd={handleAdd}
          onUpdateQuantity={handleUpdateQuantity}
          onRemove={handleRemove}
          onOpenDetail={(item) => setDetailItem(item)}
        />
        <TrustAndReviews />
        <CustomRequestForm
          defaultName={savedCustomer.name}
          defaultLocation={savedCustomer.location}
          onSaveCustomer={handleSaveCustomer}
        />
      </main>

      <Footer
        hasFloatingBar={totalCount > 0 && !hideBottomFloatingControls}
        hideFloatingWhatsApp={hideBottomFloatingControls}
        onOpenCookiePreferences={() => setShowCookieBanner(true)}
      />

      <FloatingInquiryBar
        totalCount={totalCount}
        estimatedTotal={estimatedTotal}
        isHidden={hideBottomFloatingControls}
        onOpen={() => setIsDrawerOpen(true)}
      />

      <InquiryDrawer
        isOpen={isDrawerOpen}
        selectedItems={selectedItems}
        defaultName={savedCustomer.name}
        defaultNote={savedCustomer.location}
        onSaveCustomer={handleSaveCustomer}
        onClose={() => setIsDrawerOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemove={handleRemove}
        onClearAll={handleClearAll}
      />

      <ProductDetailModal
        item={detailItem}
        quantity={detailItem ? (quantities[detailItem.id] ?? 0) : 0}
        onClose={() => setDetailItem(null)}
        onAdd={handleAdd}
        onUpdateQuantity={handleUpdateQuantity}
      />

      <CookieConsent
        isVisible={showCookieBanner}
        currentConsent={cookieConsent}
        onAcceptAll={handleAcceptAllCookies}
        onEssentialOnly={handleEssentialOnlyCookies}
        onClose={() => setShowCookieBanner(false)}
        onPolicyOpenChange={setIsPolicyModalOpen}
      />
    </div>
  );
}

export default App;
