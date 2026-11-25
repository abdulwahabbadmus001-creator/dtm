import type { BusinessCategory } from '../data/businessData';

export type CookieConsentChoice = 'all' | 'essential';

export interface PersistedBasketEntry {
  id: string;
  qty: number;
}

export interface PersistedCustomer {
  name: string;
  location: string;
}

export const COOKIE_CONSENT_KEY = 'drteemoney_cookie_consent';
export const COOKIE_BASKET_KEY = 'drteemoney_basket';
export const COOKIE_CUSTOMER_KEY = 'drteemoney_customer';
export const COOKIE_CATEGORY_KEY = 'drteemoney_preferred_category';

export function setCookie(name: string, value: string, days: number): void {
  const date = new Date();
  date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
  const expires = `expires=${date.toUTCString()}`;
  document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)}; ${expires}; SameSite=Lax; path=/`;
}

export function getCookie(name: string): string | null {
  const target = `${encodeURIComponent(name)}=`;
  const parts = document.cookie.split(';');
  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.startsWith(target)) {
      return decodeURIComponent(trimmed.substring(target.length));
    }
  }
  return null;
}

export function deleteCookie(name: string): void {
  document.cookie = `${encodeURIComponent(name)}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax; path=/`;
}

export function getCookieConsent(): CookieConsentChoice | null {
  const value = getCookie(COOKIE_CONSENT_KEY);
  if (value === 'all' || value === 'essential') {
    return value;
  }
  return null;
}

export function saveCookieConsent(choice: CookieConsentChoice): void {
  setCookie(COOKIE_CONSENT_KEY, choice, 180);
  if (choice === 'essential') {
    deleteCookie(COOKIE_CUSTOMER_KEY);
    deleteCookie(COOKIE_CATEGORY_KEY);
  }
}

export function loadPersistedBasket(): Record<string, number> {
  const parseEntries = (raw: string | null): Record<string, number> | null => {
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw) as unknown;
      if (!Array.isArray(parsed)) return null;
      const map: Record<string, number> = {};
      for (const entry of parsed) {
        if (
          entry &&
          typeof entry === 'object' &&
          typeof (entry as PersistedBasketEntry).id === 'string' &&
          typeof (entry as PersistedBasketEntry).qty === 'number' &&
          (entry as PersistedBasketEntry).qty > 0
        ) {
          map[(entry as PersistedBasketEntry).id] = (entry as PersistedBasketEntry).qty;
        }
      }
      return map;
    } catch {
      return null;
    }
  };

  const fromCookie = parseEntries(getCookie(COOKIE_BASKET_KEY));
  if (fromCookie) return fromCookie;

  try {
    const fromStorage = parseEntries(window.localStorage.getItem(COOKIE_BASKET_KEY));
    if (fromStorage) return fromStorage;
  } catch {
    // Ignore storage access errors
  }

  return {};
}

export function savePersistedBasket(quantities: Record<string, number>): void {
  const entries: PersistedBasketEntry[] = Object.entries(quantities)
    .filter(([, qty]) => qty > 0)
    .map(([id, qty]) => ({ id, qty }));

  const serialized = JSON.stringify(entries);

  if (entries.length === 0) {
    deleteCookie(COOKIE_BASKET_KEY);
  } else {
    setCookie(COOKIE_BASKET_KEY, serialized, 30);
  }

  try {
    if (entries.length === 0) {
      window.localStorage.removeItem(COOKIE_BASKET_KEY);
    } else {
      window.localStorage.setItem(COOKIE_BASKET_KEY, serialized);
    }
  } catch {
    // Ignore storage access errors
  }
}

export function loadPersistedCustomer(): PersistedCustomer {
  if (getCookieConsent() !== 'all') {
    return { name: '', location: '' };
  }
  const raw = getCookie(COOKIE_CUSTOMER_KEY);
  if (!raw) return { name: '', location: '' };
  try {
    const parsed = JSON.parse(raw) as Partial<PersistedCustomer>;
    return {
      name: typeof parsed.name === 'string' ? parsed.name : '',
      location: typeof parsed.location === 'string' ? parsed.location : '',
    };
  } catch {
    return { name: '', location: '' };
  }
}

export function savePersistedCustomer(customer: Partial<PersistedCustomer>): void {
  if (getCookieConsent() !== 'all') return;
  const existing = loadPersistedCustomer();
  const next: PersistedCustomer = {
    name: customer.name !== undefined ? customer.name : existing.name,
    location: customer.location !== undefined ? customer.location : existing.location,
  };
  setCookie(COOKIE_CUSTOMER_KEY, JSON.stringify(next), 90);
}

export function loadPreferredCategory(): 'All' | BusinessCategory | null {
  if (getCookieConsent() !== 'all') return null;
  const raw = getCookie(COOKIE_CATEGORY_KEY);
  if (
    raw === 'All' ||
    raw === 'Skincare & Relief' ||
    raw === 'Cars & Autos' ||
    raw === 'General Brands'
  ) {
    return raw;
  }
  return null;
}

export function savePreferredCategory(category: 'All' | BusinessCategory): void {
  if (getCookieConsent() !== 'all') return;
  setCookie(COOKIE_CATEGORY_KEY, category, 90);
}
