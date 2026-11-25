import { Menu, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';
import { PROFILE_CONFIG, type BusinessCategory } from '../data/businessData';

interface NavbarProps {
  totalCount: number;
  onOpenBasket: () => void;
  onSelectCategory: (category: 'All' | BusinessCategory) => void;
}

export function Navbar({
  totalCount,
  onOpenBasket,
  onSelectCategory,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleCategoryJump = (category: 'All' | BusinessCategory) => {
    onSelectCategory(category);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
        <a
          href="#"
          className="flex min-w-0 items-center gap-2 text-slate-900 transition-opacity hover:opacity-85 sm:gap-2.5"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-xs font-extrabold tracking-tight text-amber-400 shadow-sm ring-1 ring-amber-500/30">
            DTM
          </span>
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-sm font-extrabold leading-tight tracking-tight text-slate-900 sm:text-base">
              {PROFILE_CONFIG.brandName}
            </span>
            <span className="hidden truncate text-[11px] font-medium text-slate-500 sm:block">
              Skincare • Automobiles • Verified Deals
            </span>
          </div>
        </a>

        {/* Desktop Links (>= 768px) */}
        <nav className="hidden items-center gap-5 md:flex lg:gap-7">
          <a
            href="#catalog"
            onClick={() => handleCategoryJump('All')}
            className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
          >
            Catalog
          </a>
          <a
            href="#reviews"
            className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
          >
            Reviews
          </a>
          <a
            href="#custom-request"
            className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
          >
            Custom Request
          </a>
          <a
            href="#contact"
            className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
          >
            Contact
          </a>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenBasket}
            className="relative inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white shadow-sm transition-all hover:bg-slate-800 active:scale-[0.98] sm:px-3.5 sm:text-sm"
            aria-label={`Open Inquiry Basket (${totalCount} items)`}
          >
            <ShoppingBag className="h-4 w-4 text-amber-400" />
            <span className="hidden sm:inline">Inquiry Basket</span>
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald-600 px-1.5 text-xs font-bold text-white">
              {totalCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-slate-200 text-slate-700 transition-colors hover:bg-slate-100 md:hidden"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <nav className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            <a
              href="#catalog"
              onClick={() => handleCategoryJump('All')}
              className="flex min-h-[44px] items-center rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900"
            >
              Catalog
            </a>
            <a
              href="#custom-request"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-[44px] items-center rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900"
            >
              Custom Request
            </a>
            <a
              href="#reviews"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-[44px] items-center rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900"
            >
              Reviews
            </a>
            <a
              href="#contact"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-[44px] items-center rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900"
            >
              Contact
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
