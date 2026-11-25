import {
  ArrowRight,
  Award,
  Car,
  CheckCircle2,
  MapPin,
  MessageCircle,
  Sparkles,
} from 'lucide-react';
import { PROFILE_CONFIG } from '../data/businessData';
import { buildWhatsAppUrl } from '../utils/whatsapp';

export function Hero() {
  const directChatUrl = buildWhatsAppUrl(
    PROFILE_CONFIG.whatsappNumber,
    `Hello ${PROFILE_CONFIG.brandName}, I'd like to inquire about your products and car deals.`
  );

  const pillars = [
    {
      icon: Sparkles,
      badge: 'Flagship Skincare',
      title: 'DR TEE MONEY Anti-Sport Cream',
      desc: 'Advanced Honey & Milk Nutrient formula for pimples, black spots, rashes, eczema & full body smoothing.',
    },
    {
      icon: Car,
      badge: 'Verified Autos',
      title: 'Lexus, Toyota, Mercedes-Benz & Audi',
      desc: 'Clean-title Tokunbo & Nigerian-used cars with verified VINs, plus custom vehicle sourcing.',
    },
    {
      icon: Award,
      badge: 'Direct Sourcing',
      title: 'General Brands & Body Relief',
      desc: 'Herbal joint pain relief balms and authentic lifestyle merchandise delivered nationwide.',
    },
  ];

  return (
    <section
      id="about"
      className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-b from-white via-slate-50 to-slate-100/80"
    >
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Column */}
          <div className="min-w-0 lg:col-span-7">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-300/70 bg-amber-50 px-3.5 py-1 text-xs font-bold text-amber-900">
              <Award className="h-3.5 w-3.5 text-amber-600" />
              <span>{PROFILE_CONFIG.ownerTitle}</span>
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl lg:leading-[1.12]">
              <span className="text-amber-600">{PROFILE_CONFIG.brandName}:</span>{' '}
              {PROFILE_CONFIG.tagline}
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              {PROFILE_CONFIG.bio}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-slate-500 sm:text-sm">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 shrink-0 text-amber-600" />
                <span>{PROFILE_CONFIG.officeLocation}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-200/70 px-2 py-0.5 text-xs font-bold text-slate-700">
                CAC: {PROFILE_CONFIG.cacNumber}
              </span>
            </div>

            {/* CTAs */}
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <a
                href="#catalog"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white shadow-sm transition-all hover:bg-slate-800 active:scale-[0.99]"
              >
                <span>Browse Catalog &amp; Deals</span>
                <ArrowRight className="h-4 w-4 text-amber-400" />
              </a>

              <a
                href="#custom-request"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 shadow-xs transition-all hover:border-slate-400 hover:bg-slate-50 active:scale-[0.99]"
              >
                <span>Submit Custom Request</span>
              </a>

              <a
                href={directChatUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition-all hover:bg-emerald-700 active:scale-[0.99]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Chat on WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Right Column: Showcase Card */}
          <div className="min-w-0 lg:col-span-5">
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Core Specialties
                </p>
                <span className="rounded-full bg-slate-900 px-2.5 py-0.5 text-[11px] font-bold text-amber-400">
                  100% Direct
                </span>
              </div>

              <div className="mt-4 space-y-3.5">
                {pillars.map((pillar) => {
                  const Icon = pillar.icon;
                  return (
                    <div
                      key={pillar.title}
                      className="flex items-start gap-3.5 rounded-2xl border border-slate-100 bg-slate-50/80 p-3.5 transition-colors hover:bg-slate-100/80"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-amber-400">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600">
                          {pillar.badge}
                        </span>
                        <h2 className="text-sm font-bold text-slate-900">{pillar.title}</h2>
                        <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                          {pillar.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 space-y-2 border-t border-slate-100 pt-4">
                {PROFILE_CONFIG.trustHighlights.map((item) => (
                  <div key={item.title} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <p className="text-xs text-slate-600">
                      <span className="font-semibold text-slate-800">{item.title}: </span>
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
