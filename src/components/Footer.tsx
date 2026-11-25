import { Clock, Cookie, MapPin, MessageCircle, Phone, ShieldCheck } from 'lucide-react';
import { PROFILE_CONFIG } from '../data/businessData';
import { buildWhatsAppUrl } from '../utils/whatsapp';

interface FooterProps {
  hasFloatingBar: boolean;
  hideFloatingWhatsApp: boolean;
  onOpenCookiePreferences: () => void;
}

export function Footer({
  hasFloatingBar,
  hideFloatingWhatsApp,
  onOpenCookiePreferences,
}: FooterProps) {
  const quickChatUrl = buildWhatsAppUrl(
    PROFILE_CONFIG.whatsappNumber,
    `Hello ${PROFILE_CONFIG.brandName}, I'd like to chat with you about your products and car deals.`
  );

  return (
    <>
      <footer id="contact" className="border-t border-slate-200 bg-slate-900 text-slate-300">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2.5 text-white">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-500 text-xs font-extrabold text-slate-950">
                  DTM
                </span>
                <span className="text-base font-extrabold tracking-tight">
                  {PROFILE_CONFIG.brandName}
                </span>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-slate-400">
                {PROFILE_CONFIG.tagline}
              </p>
              <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-amber-400">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                <span>CAC Registered ({PROFILE_CONFIG.cacNumber})</span>
              </p>
            </div>

            <div className="min-w-0">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Quick Links
              </h3>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <a href="#catalog" className="transition-colors hover:text-white">
                    Skincare &amp; Auto Catalog
                  </a>
                </li>
                <li>
                  <a href="#reviews" className="transition-colors hover:text-white">
                    Verified Buyer Reviews
                  </a>
                </li>
                <li>
                  <a href="#custom-request" className="transition-colors hover:text-white">
                    Custom Request Form
                  </a>
                </li>
                <li>
                  <a href="#about" className="transition-colors hover:text-white">
                    About {PROFILE_CONFIG.brandName}
                  </a>
                </li>
              </ul>
            </div>

            <div className="min-w-0">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Business Hours &amp; Location
              </h3>
              <div className="mt-3 space-y-2 text-sm text-slate-300">
                <p className="flex items-center gap-2">
                  <Phone className="h-4 w-4 shrink-0 text-emerald-400" />
                  <a
                    href={quickChatUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-white transition-colors hover:text-emerald-400"
                  >
                    +234 813 934 7276
                  </a>
                </p>
                <p className="flex items-center gap-2">
                  <Clock className="h-4 w-4 shrink-0 text-amber-400" />
                  <span>{PROFILE_CONFIG.businessHours}</span>
                </p>
                <p className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 shrink-0 text-amber-400" />
                  <span>{PROFILE_CONFIG.officeLocation}</span>
                </p>
                <button
                  type="button"
                  onClick={onOpenCookiePreferences}
                  className="mt-1 inline-flex min-h-[38px] items-center gap-1.5 text-xs font-semibold text-slate-400 underline underline-offset-2 transition-colors hover:text-white"
                >
                  <Cookie className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Cookie Preferences</span>
                </button>
              </div>
            </div>
          </div>

          <div className="mt-8 border-t border-slate-800 pt-6 text-center text-xs text-slate-500">
            © {new Date().getFullYear()} {PROFILE_CONFIG.brandName}. All rights reserved.
          </div>
        </div>
      </footer>

      {/* Floating Bottom-Right WhatsApp Button */}
      {!hideFloatingWhatsApp && (
        <a
          href={quickChatUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with DR TEE MONEY on WhatsApp"
          className={`fixed right-4 z-40 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-emerald-600 px-4 py-3 text-sm font-bold text-white shadow-lg transition-all hover:scale-105 hover:bg-emerald-700 active:scale-95 ${
            hasFloatingBar ? 'bottom-20 sm:bottom-24' : 'bottom-5'
          }`}
        >
          <MessageCircle className="h-5 w-5" />
          <span className="hidden sm:inline">WhatsApp Chat</span>
        </a>
      )}
    </>
  );
}
