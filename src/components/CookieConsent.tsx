import { Cookie, ShieldCheck, X } from 'lucide-react';
import { useState } from 'react';
import type { CookieConsentChoice } from '../utils/cookies';

interface CookieConsentProps {
  isVisible: boolean;
  onAcceptAll: () => void;
  onEssentialOnly: () => void;
  onClose?: () => void;
  onPolicyOpenChange?: (isOpen: boolean) => void;
  currentConsent: CookieConsentChoice | null;
}

export function CookieConsent({
  isVisible,
  onAcceptAll,
  onEssentialOnly,
  onClose,
  onPolicyOpenChange,
  currentConsent,
}: CookieConsentProps) {
  const [showPolicyModal, setShowPolicyModal] = useState(false);

  const updatePolicyModal = (open: boolean) => {
    setShowPolicyModal(open);
    onPolicyOpenChange?.(open);
  };

  if (!isVisible && !showPolicyModal) return null;

  return (
    <>
      {isVisible && (
        <div
          role="region"
          aria-label="Cookie consent"
          className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-2xl rounded-2xl border border-slate-700 bg-slate-900/95 p-4 text-white shadow-2xl backdrop-blur-md sm:left-6 sm:right-auto sm:p-5"
        >
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600/20 text-emerald-400 ring-1 ring-emerald-500/30">
              <Cookie className="h-5 w-5" />
            </div>

            <div className="flex-1">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-white">
                  Your Privacy &amp; Basket Preferences
                </h3>
                {currentConsent && onClose && (
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close cookie banner"
                    className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                DR TEE MONEY uses cookies to remember your Inquiry Basket, speed up
                WhatsApp orders on return visits, and improve your browsing experience.
              </p>

              <div className="mt-3.5 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onAcceptAll}
                  className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-emerald-500"
                >
                  Accept All Cookies
                </button>
                <button
                  type="button"
                  onClick={onEssentialOnly}
                  className="rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:bg-slate-700"
                >
                  Essential Only
                </button>
                <button
                  type="button"
                  onClick={() => updatePolicyModal(true)}
                  className="min-h-[38px] px-2 py-1.5 text-xs font-semibold text-amber-400 underline underline-offset-2 hover:text-amber-300"
                >
                  Privacy &amp; Cookie Policy
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Privacy & Cookie Policy Modal */}
      {showPolicyModal && (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Privacy and Cookie Policy"
          onClick={() => updatePolicyModal(false)}
        >
          <div
            className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 text-slate-900 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-emerald-600" />
                <h2 className="text-lg font-extrabold text-slate-900">
                  Privacy &amp; Cookie Policy
                </h2>
              </div>
              <button
                type="button"
                onClick={() => updatePolicyModal(false)}
                aria-label="Close policy modal"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-xs leading-relaxed text-slate-600 sm:text-sm">
              <p>
                <strong>DR TEE MONEY</strong> respects your privacy and handles your
                browsing preferences in alignment with the{' '}
                <strong>Nigeria Data Protection Act (NDPA)</strong>. We do not sell or
                share your personal details with third-party advertisers.
              </p>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                  1. Essential Cookies (Always Active)
                </h3>
                <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs">
                  <li>
                    <code>drteemoney_cookie_consent</code> (180 days): Stores your cookie
                    preference.
                  </li>
                  <li>
                    <code>drteemoney_basket</code> (30 days): Keeps your selected Inquiry
                    Basket items intact across page reloads.
                  </li>
                </ul>
              </div>

              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-900">
                  2. Functional Cookies (Optional — Accept All)
                </h3>
                <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-emerald-950">
                  <li>
                    <code>drteemoney_customer</code> (90 days): Remembers your name and
                    delivery city to autofill WhatsApp checkout and custom request forms.
                  </li>
                  <li>
                    <code>drteemoney_preferred_category</code> (90 days): Remembers your
                    last viewed catalog tab.
                  </li>
                </ul>
              </div>

              <p className="text-xs text-slate-500">
                You can update your preference anytime via the{' '}
                <strong>Cookie Preferences</strong> link in the footer.
              </p>
            </div>

            <div className="mt-5 flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => {
                  onEssentialOnly();
                  updatePolicyModal(false);
                }}
                className="min-h-[44px] rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                Essential Only
              </button>
              <button
                type="button"
                onClick={() => {
                  onAcceptAll();
                  updatePolicyModal(false);
                }}
                className="min-h-[44px] rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
              >
                Accept All Cookies
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
