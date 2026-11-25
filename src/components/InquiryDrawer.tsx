import {
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { PROFILE_CONFIG } from '../data/businessData';
import {
  buildWhatsAppUrl,
  formatNaira,
  formatSelectedItemsMessage,
  type SelectedBasketItem,
} from '../utils/whatsapp';

interface FloatingInquiryBarProps {
  totalCount: number;
  estimatedTotal: number;
  isHidden?: boolean;
  onOpen: () => void;
}

export function FloatingInquiryBar({
  totalCount,
  estimatedTotal,
  isHidden = false,
  onOpen,
}: FloatingInquiryBarProps) {
  if (totalCount === 0 || isHidden) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-700 bg-slate-900/95 px-4 py-3 text-white shadow-2xl backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 sm:px-2 lg:px-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-slate-950">
            <ShoppingBag className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold leading-tight">
              {totalCount} {totalCount === 1 ? 'item' : 'items'} in Inquiry Basket
            </p>
            <p className="truncate text-xs text-slate-300">
              {estimatedTotal > 0
                ? `Est. Skincare Total: ${formatNaira(estimatedTotal)}`
                : 'Ready to send to DR TEE MONEY'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpen}
          className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-all hover:bg-emerald-500 active:scale-[0.98] sm:px-5 sm:text-sm"
        >
          <span>Review &amp; Send</span>
          <MessageCircle className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

interface InquiryDrawerProps {
  isOpen: boolean;
  selectedItems: SelectedBasketItem[];
  defaultName?: string;
  defaultNote?: string;
  onSaveCustomer?: (customer: { name?: string; location?: string }) => void;
  onClose: () => void;
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
  onClearAll: () => void;
}

export function InquiryDrawer({
  isOpen,
  selectedItems,
  defaultName = '',
  defaultNote = '',
  onSaveCustomer,
  onClose,
  onUpdateQuantity,
  onRemove,
  onClearAll,
}: InquiryDrawerProps) {
  const [customerName, setCustomerName] = useState(defaultName);
  const [customerNote, setCustomerNote] = useState(defaultNote);

  useEffect(() => {
    if (defaultName && !customerName) {
      setCustomerName(defaultName);
    }
  }, [defaultName, customerName]);

  useEffect(() => {
    if (defaultNote && !customerNote) {
      setCustomerNote(defaultNote);
    }
  }, [defaultNote, customerNote]);

  if (!isOpen) return null;

  const estimatedTotal = selectedItems.reduce((sum, { item, quantity }) => {
    if (typeof item.numericPrice === 'number') {
      return sum + item.numericPrice * quantity;
    }
    return sum;
  }, 0);

  const hasQuoteOnlyItem = selectedItems.some(
    ({ item }) => typeof item.numericPrice !== 'number'
  );

  const handleSendToWhatsApp = () => {
    if (selectedItems.length === 0) return;

    onSaveCustomer?.({
      name: customerName.trim(),
      location: customerNote.trim(),
    });

    const message = formatSelectedItemsMessage(
      PROFILE_CONFIG.brandName,
      selectedItems,
      customerName,
      customerNote
    );

    const url = buildWhatsAppUrl(PROFILE_CONFIG.whatsappNumber, message);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div
      className="fixed inset-0 z-60 flex justify-end bg-slate-950/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Inquiry Basket"
    >
      <div className="flex h-[100dvh] w-full max-w-md flex-col bg-white shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-amber-600" />
            <h2 className="text-lg font-extrabold text-slate-900">Inquiry Basket</h2>
          </div>

          <div className="flex items-center gap-2">
            {selectedItems.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Inquiry Basket"
              className="rounded-xl p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {selectedItems.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <ShoppingBag className="h-7 w-7" />
              </div>
              <p className="mt-4 text-base font-bold text-slate-900">
                Your Inquiry Basket is empty
              </p>
              <p className="mt-1 max-w-xs text-sm text-slate-500">
                Add DR TEE MONEY skincare products, vehicles, or brand deals to send a
                combined WhatsApp order.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {selectedItems.map(({ item, quantity }) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600">
                        {item.category}
                      </span>
                      <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                      <p className="mt-0.5 text-sm font-semibold text-slate-700">
                        {item.price}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemove(item.id)}
                      aria-label={`Remove ${item.title}`}
                      className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  {item.isQuantityBased && (
                    <div className="flex items-center justify-between border-t border-slate-200/70 pt-2.5">
                      <span className="text-xs font-medium text-slate-500">Quantity</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.id, -1)}
                          aria-label={`Decrease ${item.title}`}
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-6 text-center text-sm font-bold text-slate-900">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.id, 1)}
                          aria-label={`Increase ${item.title}`}
                          className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-900 text-white hover:bg-slate-800"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}

              {/* Customer Name & Delivery Note */}
              <div className="mt-4 space-y-3 border-t border-slate-200 pt-4">
                <div>
                  <label
                    htmlFor="basket-customer-name"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Your Name (optional)
                  </label>
                  <input
                    id="basket-customer-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g., Tunde Bakare"
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 focus:outline-none sm:text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="basket-customer-note"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Delivery Location or Note (optional)
                  </label>
                  <textarea
                    id="basket-customer-note"
                    rows={2}
                    value={customerNote}
                    onChange={(e) => setCustomerNote(e.target.value)}
                    placeholder="e.g., Deliver to Ikeja, or send car inspection details..."
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 focus:outline-none sm:text-sm"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        {selectedItems.length > 0 && (
          <div className="border-t border-slate-200 bg-slate-50 px-5 py-4">
            {estimatedTotal > 0 && (
              <div className="mb-3 flex items-baseline justify-between">
                <span className="text-sm font-medium text-slate-600">
                  Estimated Subtotal
                </span>
                <span className="text-lg font-extrabold text-slate-900">
                  {formatNaira(estimatedTotal)}
                  {hasQuoteOnlyItem && (
                    <span className="ml-1 text-xs font-medium text-slate-500">
                      + quote
                    </span>
                  )}
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={handleSendToWhatsApp}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition-all hover:bg-emerald-700 active:scale-[0.99]"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Send Selection to WhatsApp</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
