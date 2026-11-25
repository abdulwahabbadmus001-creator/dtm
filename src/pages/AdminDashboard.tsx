import type { Session } from '@supabase/supabase-js';
import {
  ArrowLeft,
  CheckCircle2,
  Edit3,
  ImagePlus,
  Loader2,
  Lock,
  LogOut,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ADMIN_AUTO_BRANDS,
  CATEGORIES,
  type BusinessCategory,
  type ProductOrService,
  type VehicleBrand,
} from '../data/businessData';
import {
  createCatalogItem,
  deleteCatalogItem,
  fetchLiveItems,
  updateCatalogItem,
  uploadCatalogImages,
} from '../lib/itemsApi';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

const STORE_CATEGORIES = CATEGORIES.filter(
  (c): c is BusinessCategory => c !== 'All'
);

interface FormState {
  title: string;
  subtitle: string;
  category: BusinessCategory;
  brand: Exclude<VehicleBrand, 'All Brands'>;
  price: string;
  numericPrice: string;
  isQuantityBased: boolean;
  badge: string;
  wholesaleNote: string;
  description: string;
  highlightsText: string;
  images: string[];
}

const INITIAL_FORM: FormState = {
  title: '',
  subtitle: '',
  category: 'Skincare & Relief',
  brand: 'Lexus',
  price: '',
  numericPrice: '',
  isQuantityBased: true,
  badge: '',
  wholesaleNote: '',
  description: '',
  highlightsText: '',
  images: [],
};

export function AdminDashboard() {
  const [session, setSession] = useState<Session | null>(null);
  const [authChecking, setAuthChecking] = useState(true);

  // Login form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  // Inventory & CRUD state
  const [items, setItems] = useState<ProductOrService[]>([]);
  const [loadingItems, setLoadingItems] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [uploadProgress, setUploadProgress] = useState('');
  const [savingItem, setSavingItem] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!supabase) {
      setAuthChecking(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session ?? null);
      setAuthChecking(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession ?? null);
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  const loadInventory = async () => {
    setLoadingItems(true);
    try {
      const liveItems = await fetchLiveItems();
      setItems(liveItems);
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to load inventory.',
      });
    } finally {
      setLoadingItems(false);
    }
  };

  useEffect(() => {
    if (session) {
      void loadInventory();
    }
  }, [session]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;

    setAuthError('');
    setSigningIn(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        setAuthError(error.message);
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign in failed.');
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setItems([]);
    setEditingId(null);
    setForm(INITIAL_FORM);
  };

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    const files = Array.from(fileList);
    setUploadingPhotos(true);
    setStatusMessage(null);
    setUploadProgress(`Compressing & uploading 0/${files.length}...`);

    try {
      const urls = await uploadCatalogImages(files, (done, total) => {
        setUploadProgress(`Uploading ${done}/${total} photos...`);
      });

      setForm((prev) => ({
        ...prev,
        images: [...prev.images, ...urls],
      }));
      setStatusMessage({
        type: 'success',
        text: `${urls.length} photo${urls.length === 1 ? '' : 's'} compressed and uploaded.`,
      });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Photo upload failed.',
      });
    } finally {
      setUploadingPhotos(false);
      setUploadProgress('');
      e.target.value = '';
    }
  };

  const handleRemovePhoto = (indexToRemove: number) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, idx) => idx !== indexToRemove),
    }));
  };

  const handleSubmitItem = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.price.trim()) {
      setStatusMessage({
        type: 'error',
        text: 'Please provide both a Title and a Price display.',
      });
      return;
    }

    setSavingItem(true);
    setStatusMessage(null);

    const parsedNumeric = form.numericPrice.trim()
      ? Number(form.numericPrice.replace(/[^0-9.]/g, ''))
      : null;

    const highlights = form.highlightsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      title: form.title.trim(),
      subtitle: form.subtitle.trim(),
      category: form.category,
      brand: form.category === 'Cars & Autos' ? form.brand : null,
      price: form.price.trim(),
      numericPrice:
        parsedNumeric !== null && !Number.isNaN(parsedNumeric) && parsedNumeric > 0
          ? parsedNumeric
          : null,
      badge: form.badge.trim() || null,
      wholesaleNote: form.wholesaleNote.trim() || null,
      description: form.description.trim(),
      highlights,
      images: form.images,
      isQuantityBased: form.isQuantityBased,
    };

    try {
      if (editingId) {
        const updated = await updateCatalogItem(editingId, payload);
        setItems((prev) => prev.map((it) => (it.id === editingId ? updated : it)));
        setStatusMessage({
          type: 'success',
          text: `Updated "${updated.title}" successfully.`,
        });
      } else {
        const created = await createCatalogItem(payload);
        setItems((prev) => [created, ...prev]);
        setStatusMessage({
          type: 'success',
          text: `Published "${created.title}" to live catalog.`,
        });
      }

      setEditingId(null);
      setForm(INITIAL_FORM);
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to save listing.',
      });
    } finally {
      setSavingItem(false);
    }
  };

  const handleStartEdit = (item: ProductOrService) => {
    setEditingId(item.id);
    setForm({
      title: item.title,
      subtitle: item.subtitle,
      category: item.category,
      brand:
        item.brand && item.brand !== 'All Brands' ? item.brand : 'Lexus',
      price: item.price,
      numericPrice:
        typeof item.numericPrice === 'number' ? String(item.numericPrice) : '',
      isQuantityBased: item.isQuantityBased,
      badge: item.badge ?? '',
      wholesaleNote: item.wholesaleNote ?? '',
      description: item.description,
      highlightsText: item.highlights.join(', '),
      images: item.images,
    });
    setStatusMessage(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (item: ProductOrService) => {
    const confirmed = window.confirm(
      `Delete "${item.title}" and remove its uploaded photos?`
    );
    if (!confirmed) return;

    setDeletingId(item.id);
    setStatusMessage(null);

    try {
      await deleteCatalogItem(item.id, item.images);
      setItems((prev) => prev.filter((it) => it.id !== item.id));
      if (editingId === item.id) {
        setEditingId(null);
        setForm(INITIAL_FORM);
      }
      setStatusMessage({
        type: 'success',
        text: `Deleted "${item.title}".`,
      });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to delete listing.',
      });
    } finally {
      setDeletingId(null);
    }
  };

  if (!isSupabaseConfigured) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 text-white">
        <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900 p-6 text-center shadow-2xl">
          <Lock className="mx-auto h-10 w-10 text-amber-400" />
          <h1 className="mt-4 text-xl font-extrabold">Supabase Not Configured</h1>
          <p className="mt-2 text-sm text-slate-300">
            Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to
            your <code>.env</code> file to enable the DR TEE MONEY Admin Studio.
          </p>
          <a
            href="/"
            className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-500"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Public Storefront</span>
          </a>
        </div>
      </div>
    );
  }

  if (authChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        <Loader2 className="h-8 w-8 animate-spin text-amber-400" />
      </div>
    );
  }

  // Login Gate
  if (!session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10 text-white">
        <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-2xl sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-800 text-amber-400 ring-1 ring-amber-500/30">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-white">
                DR TEE MONEY Admin Access
              </h1>
              <p className="text-xs text-slate-400">
                Sign in to manage skincare &amp; vehicle inventory
              </p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            {authError && (
              <div
                role="alert"
                className="rounded-xl border border-red-500/40 bg-red-950/60 px-4 py-3 text-xs font-medium text-red-200"
              >
                {authError}
              </div>
            )}

            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-semibold text-slate-300"
              >
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@drteemoney.com"
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-base text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold text-slate-300"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-base text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none sm:text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={signingIn}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-emerald-500 disabled:opacity-60"
            >
              {signingIn ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Lock className="h-4 w-4" />
              )}
              <span>{signingIn ? 'Signing In...' : 'Sign In'}</span>
            </button>
          </form>

          <div className="mt-6 border-t border-slate-800 pt-4 text-center">
            <a
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 transition-colors hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Public Storefront</span>
            </a>
          </div>
        </div>
      </div>
    );
  }

  // Authenticated Admin Studio
  return (
    <div className="min-h-screen bg-slate-50 pb-16 text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-900 text-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-xs font-extrabold text-slate-950">
              DTM
            </span>
            <div className="min-w-0">
              <h1 className="truncate text-sm font-extrabold sm:text-base">
                DR TEE MONEY Admin Studio
              </h1>
              <p className="hidden truncate text-[11px] text-slate-400 sm:block">
                Signed in as {session.user.email}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <a
              href="/"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Back to Public Storefront</span>
              <span className="sm:hidden">Storefront</span>
            </a>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-red-600/90 px-3 py-2 text-xs font-bold text-white hover:bg-red-600"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {statusMessage && (
          <div
            role="status"
            className={`mb-6 flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm font-medium ${
              statusMessage.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                : 'border-red-200 bg-red-50 text-red-800'
            }`}
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{statusMessage.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setStatusMessage(null)}
              className="rounded-lg p-1 hover:bg-black/5"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Add / Edit Listing Form */}
          <section className="lg:col-span-6">
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">
                    {editingId ? 'Edit Listing' : 'Add New Listing'}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Upload creams, cars, or brand deals straight from your phone or PC.
                  </p>
                </div>
                {editingId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setForm(INITIAL_FORM);
                    }}
                    className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              <form onSubmit={handleSubmitItem} className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="item-title"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="item-title"
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g., DR TEE MONEY Anti-Sport Cream or 2018 Lexus RX 350"
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none sm:text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="item-subtitle"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Subtitle / Quick Specs
                  </label>
                  <input
                    id="item-subtitle"
                    type="text"
                    value={form.subtitle}
                    onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                    placeholder="e.g., Honey & Milk Nutrient • ₦300 or SUV • Automatic • V6"
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none sm:text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="item-category"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Category
                    </label>
                    <select
                      id="item-category"
                      value={form.category}
                      onChange={(e) => {
                        const nextCat = e.target.value as BusinessCategory;
                        setForm({
                          ...form,
                          category: nextCat,
                          isQuantityBased: nextCat !== 'Cars & Autos',
                        });
                      }}
                      className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none sm:text-sm"
                    >
                      {STORE_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  {form.category === 'Cars & Autos' ? (
                    <div>
                      <label
                        htmlFor="item-brand"
                        className="block text-xs font-semibold text-slate-700"
                      >
                        Car Brand
                      </label>
                      <select
                        id="item-brand"
                        value={form.brand}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            brand: e.target.value as Exclude<VehicleBrand, 'All Brands'>,
                          })
                        }
                        className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none sm:text-sm"
                      >
                        {ADMIN_AUTO_BRANDS.map((brand) => (
                          <option key={brand} value={brand}>
                            {brand}
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <div>
                      <label
                        htmlFor="item-badge"
                        className="block text-xs font-semibold text-slate-700"
                      >
                        Badge (optional)
                      </label>
                      <input
                        id="item-badge"
                        type="text"
                        value={form.badge}
                        onChange={(e) => setForm({ ...form, badge: e.target.value })}
                        placeholder="e.g., Original Product, Hot Deal"
                        className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none sm:text-sm"
                      />
                    </div>
                  )}
                </div>

                {form.category === 'Cars & Autos' && (
                  <div>
                    <label
                      htmlFor="item-car-badge"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Badge (optional)
                    </label>
                    <input
                      id="item-car-badge"
                      type="text"
                      value={form.badge}
                      onChange={(e) => setForm({ ...form, badge: e.target.value })}
                      placeholder="e.g., Verified Tokunbo, Hot Deal"
                      className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none sm:text-sm"
                    />
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="item-price"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Price Display <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="item-price"
                      type="text"
                      required
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: e.target.value })}
                      placeholder="e.g., ₦300 or ₦14,500,000 or Request Best Price"
                      className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none sm:text-sm"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="item-numeric-price"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Numeric Price (optional, for basket total)
                    </label>
                    <input
                      id="item-numeric-price"
                      type="number"
                      min="0"
                      value={form.numericPrice}
                      onChange={(e) =>
                        setForm({ ...form, numericPrice: e.target.value })
                      }
                      placeholder="e.g., 300 or 14500000"
                      className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none sm:text-sm"
                    />
                  </div>
                </div>

                {/* Quantity-Based vs Single Inquiry Toggle */}
                <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                  <div>
                    <p className="text-xs font-bold text-slate-800">
                      Quantity-Based Item (creams/goods)
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Turn off for Single Inquiry Items (cars/services)
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={form.isQuantityBased}
                    onChange={(e) =>
                      setForm({ ...form, isQuantityBased: e.target.checked })
                    }
                    aria-label="Quantity-Based Item toggle"
                    className="h-5 w-5 rounded accent-emerald-600"
                  />
                </div>

                <div>
                  <label
                    htmlFor="item-description"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Description
                  </label>
                  <textarea
                    id="item-description"
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Full details, condition, usage instructions, or vehicle history..."
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none sm:text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="item-highlights"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Highlights / Features (comma-separated)
                  </label>
                  <input
                    id="item-highlights"
                    type="text"
                    value={form.highlightsText}
                    onChange={(e) =>
                      setForm({ ...form, highlightsText: e.target.value })
                    }
                    placeholder="e.g., Pimples & Black Spots, Ringworm, Full Body Smoothing"
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none sm:text-sm"
                  />
                </div>

                {form.category !== 'Cars & Autos' && (
                  <div>
                    <label
                      htmlFor="item-wholesale"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Wholesale / Carton Note (optional)
                    </label>
                    <input
                      id="item-wholesale"
                      type="text"
                      value={form.wholesaleNote}
                      onChange={(e) =>
                        setForm({ ...form, wholesaleNote: e.target.value })
                      }
                      placeholder="e.g., Wholesale / Carton Deals Available for Pharmacies & Vendors"
                      className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none sm:text-sm"
                    />
                  </div>
                )}

                {/* Multi-Photo Uploader */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Product / Vehicle Photos
                  </label>
                  <label className="mt-1.5 flex min-h-[84px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-4 text-center transition-colors hover:border-emerald-500 hover:bg-emerald-50/40">
                    {uploadingPhotos ? (
                      <>
                        <Loader2 className="h-6 w-6 animate-spin text-emerald-600" />
                        <span className="mt-1.5 text-xs font-semibold text-emerald-800">
                          {uploadProgress}
                        </span>
                      </>
                    ) : (
                      <>
                        <ImagePlus className="h-6 w-6 text-slate-500" />
                        <span className="mt-1.5 text-xs font-bold text-slate-700">
                          Tap to select photos from phone gallery or camera
                        </span>
                        <span className="text-[11px] text-slate-500">
                          Auto-compressed to max 1200px WebP/JPEG (~100–250 KB)
                        </span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      disabled={uploadingPhotos}
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>

                  {form.images.length > 0 && (
                    <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                      {form.images.map((url, idx) => (
                        <div
                          key={`${url}-${idx}`}
                          className="group relative aspect-square overflow-hidden rounded-xl border border-slate-200 bg-slate-100"
                        >
                          <img
                            src={url}
                            alt={`Uploaded preview ${idx + 1}`}
                            className="h-full w-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemovePhoto(idx)}
                            aria-label={`Remove photo ${idx + 1}`}
                            className="absolute top-1 right-1 flex h-7 w-7 items-center justify-center rounded-full bg-slate-950/80 text-white hover:bg-red-600"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={savingItem || uploadingPhotos}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-emerald-700 disabled:opacity-60"
                >
                  {savingItem ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Plus className="h-4 w-4" />
                  )}
                  <span>
                    {savingItem
                      ? 'Saving...'
                      : editingId
                        ? 'Save Listing Changes'
                        : 'Publish to Live Storefront'}
                  </span>
                </button>
              </form>
            </div>
          </section>

          {/* Right: Live Inventory Manager */}
          <section className="lg:col-span-6">
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">
                    Live Inventory ({items.length})
                  </h2>
                  <p className="text-xs text-slate-500">
                    Edit or remove live items from your public catalog.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void loadInventory()}
                  className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Refresh
                </button>
              </div>

              {loadingItems ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-6 w-6 animate-spin text-amber-500" />
                </div>
              ) : items.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="text-sm font-bold text-slate-700">
                    No live items uploaded yet
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Use the form to publish your first cream, car, or brand deal.
                  </p>
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-200">
                          {item.images[0] ? (
                            <img
                              src={item.images[0]}
                              alt={item.title}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-[10px] font-bold text-slate-400">
                              No Photo
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700">
                            {item.brand ? `${item.category} • ${item.brand}` : item.category}
                          </span>
                          <h3 className="truncate text-sm font-bold text-slate-900">
                            {item.title}
                          </h3>
                          <p className="text-xs font-extrabold text-emerald-700">
                            {item.price}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleStartEdit(item)}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          disabled={deletingId === item.id}
                          onClick={() => void handleDelete(item)}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                        >
                          {deletingId === item.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="h-3.5 w-3.5" />
                          )}
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
