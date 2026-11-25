import { AlertCircle, CheckCircle2, Quote, ShieldCheck, Star, Truck } from 'lucide-react';

const TESTIMONIALS = [
  {
    name: 'Aisha M.',
    location: 'Abeokuta, Ogun State',
    tag: 'Anti-Sport Cream',
    quote:
      'Used the DR TEE MONEY Anti-Sport Cream for stubborn pimples and dark spots. Within two weeks my skin cleared up smoothly without any harsh reaction.',
  },
  {
    name: 'Oluwaseun A.',
    location: 'Ikeja, Lagos',
    tag: 'Fast Delivery',
    quote:
      'Ordered 6 jars for my family and received them the same day. Original product, sealed properly, and direct WhatsApp communication was effortless.',
  },
  {
    name: 'Chidi K.',
    location: 'Abuja, FCT',
    tag: 'Verified Auto Deal',
    quote:
      'Bought a Tokunbo Lexus RX 350 through DR TEE MONEY. My mechanic ran a full OBD scan before payment, papers were complete, and handover was 100% transparent.',
  },
];

export function TrustAndReviews() {
  return (
    <section id="reviews" className="border-t border-slate-200 bg-slate-50 py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Verified Buyer Feedback */}
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
            <ShieldCheck className="h-3.5 w-3.5 text-amber-700" />
            Verified Buyer Feedback
          </span>
          <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Trusted Across Nigeria for Quality &amp; Honesty
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600">
            Real feedback from skincare customers, pharmacy vendors, and automobile buyers.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          {TESTIMONIALS.map((review) => (
            <article
              key={review.name}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-0.5 text-amber-500">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                    {review.tag}
                  </span>
                </div>

                <div className="mt-3 flex items-start gap-2">
                  <Quote className="mt-0.5 h-4 w-4 shrink-0 text-slate-300" />
                  <p className="text-sm leading-relaxed text-slate-700">{review.quote}</p>
                </div>
              </div>

              <div className="mt-4 border-t border-slate-100 pt-3">
                <p className="text-xs font-bold text-slate-900">{review.name}</p>
                <p className="text-[11px] text-slate-500">{review.location}</p>
              </div>
            </article>
          ))}
        </div>

        {/* Delivery & Usage Policy Card */}
        <div className="mt-10 grid grid-cols-1 gap-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs md:grid-cols-2 md:p-8">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-slate-900 text-emerald-400">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                Delivery &amp; Dispatch Timelines
              </h3>
              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>
                    <strong>Ogun State &amp; Lagos:</strong> Same-day or next-day dispatch
                    to your doorstep or pickup point.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>
                    <strong>Nationwide Waybill:</strong> Reliable interstate bus/park &amp;
                    courier delivery within 24–72 hours across Nigeria.
                  </span>
                </li>
              </ul>
            </div>
          </div>

          <div className="flex items-start gap-3.5 border-t border-slate-100 pt-5 md:border-t-0 md:border-l md:pt-0 md:pl-8">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
              <AlertCircle className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                Skincare Usage &amp; Safety Notice
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                All DR TEE MONEY topical creams and herbal balms are strictly{' '}
                <strong>for external use only</strong>. Apply twice daily to clean, dry
                skin. For sensitive skin, perform a small patch test before full application
                and discontinue use if irritation occurs.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
