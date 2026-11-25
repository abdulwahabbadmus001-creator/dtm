import { MessageCircle, Send } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { PROFILE_CONFIG } from '../data/businessData';
import { buildWhatsAppUrl, formatCustomRequestMessage } from '../utils/whatsapp';

const REQUEST_CATEGORIES = [
  'Skincare / Anti-Sport Cream',
  'Car / Automobile (Lexus, Toyota, Benz, Audi)',
  'General Brand / Merchandise',
  'Other',
];

interface CustomRequestFormProps {
  defaultName?: string;
  defaultLocation?: string;
  onSaveCustomer?: (customer: { name?: string; location?: string }) => void;
}

export function CustomRequestForm({
  defaultName = '',
  defaultLocation = '',
  onSaveCustomer,
}: CustomRequestFormProps) {
  const [fullName, setFullName] = useState(defaultName);
  const [category, setCategory] = useState(REQUEST_CATEGORIES[0]);
  const [details, setDetails] = useState('');
  const [budget, setBudget] = useState('');
  const [location, setLocation] = useState(defaultLocation);
  const [error, setError] = useState('');

  useEffect(() => {
    if (defaultName && !fullName) {
      setFullName(defaultName);
    }
  }, [defaultName, fullName]);

  useEffect(() => {
    if (defaultLocation && !location) {
      setLocation(defaultLocation);
    }
  }, [defaultLocation, location]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    if (!fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }

    if (!details.trim()) {
      setError('Please describe the cream, car model, or brand item you need.');
      return;
    }

    setError('');

    onSaveCustomer?.({
      name: fullName.trim(),
      location: location.trim(),
    });

    const message = formatCustomRequestMessage(PROFILE_CONFIG.brandName, {
      fullName,
      category,
      details,
      budget,
      location,
    });

    const url = buildWhatsAppUrl(PROFILE_CONFIG.whatsappNumber, message);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <section
      id="custom-request"
      className="border-t border-slate-200 bg-white py-12 sm:py-16"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="rounded-3xl border border-slate-200 bg-slate-50/70 p-6 shadow-xs sm:p-10">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
              <Send className="h-3 w-3 text-amber-700" />
              Direct Sourcing &amp; Custom Orders
            </span>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Looking for Something Specific? Submit a Custom Request
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Need a specific car model/year, wholesale Anti-Sport Cream cartons, or a
              curated brand item not listed above? Send your request straight to DR TEE
              MONEY on WhatsApp.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4" noValidate>
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
              >
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="custom-full-name"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  id="custom-full-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-base text-slate-900 shadow-xs placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 focus:outline-none sm:text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="custom-category"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Category <span className="text-red-500">*</span>
                </label>
                <select
                  id="custom-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-base text-slate-900 shadow-xs focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 focus:outline-none sm:text-sm"
                >
                  {REQUEST_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="custom-details"
                className="block text-xs font-semibold text-slate-700"
              >
                What You Need <span className="text-red-500">*</span>
              </label>
              <textarea
                id="custom-details"
                required
                rows={4}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="e.g., 2019 Lexus RX 350 F-Sport (Tokunbo), or 1 dozen DR TEE MONEY Anti-Sport Cream..."
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-base text-slate-900 shadow-xs placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 focus:outline-none sm:text-sm"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="custom-budget"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Preferred Budget (optional)
                </label>
                <input
                  id="custom-budget"
                  type="text"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  placeholder="e.g., ₦15,000 or ₦20M – ₦28M"
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-base text-slate-900 shadow-xs placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 focus:outline-none sm:text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="custom-location"
                  className="block text-xs font-semibold text-slate-700"
                >
                  City / Location (optional)
                </label>
                <input
                  id="custom-location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g., Lagos, Abuja, Port Harcourt"
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-base text-slate-900 shadow-xs placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 focus:outline-none sm:text-sm"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition-all hover:bg-emerald-700 active:scale-[0.99] sm:w-auto"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Send Custom Request via WhatsApp</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
