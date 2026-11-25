# DR TEE MONEY — Multi-Sector Digital Storefront & WhatsApp Commerce Platform

A modern, mobile-first personal business showcase and catalog web application built for **DR TEE MONEY**, unifying skincare products, verified automobile deals, and custom sourcing into a single high-converting WhatsApp ordering experience.

## Core Highlights

- **Multi-Sector Catalog:** Interactive browsing across *Skincare & Body Relief* (featuring the flagship **DR TEE MONEY Anti-Sport Cream**), *Cars & Autos* (Lexus, Toyota, Mercedes-Benz, Audi), and *General Brands*.
- **Studio Product Presentation:** Background-removed studio product cutouts with multi-angle gallery switching and detailed specification modals.
- **Smart Inquiry Basket & Direct WhatsApp Checkout:** Visitors combine multiple products and vehicle inquiries into a persistent basket (backed by browser cookies and `localStorage`) and send formatted orders directly to WhatsApp (`+234 813 934 7276`) in one click.
- **Custom Request Engine:** Structured request form for bespoke skincare, specific car models/budgets, and merchandise sourcing.
- **Shareable Deep Links & Social Previews:** URL query synchronization (`?product=...` & `?category=...`), one-click WhatsApp item sharing, and static Open Graph metadata for rich link previews.
- **Cookie Consent & Returning-Visitor Autofill:** NDPA-conscious cookie banner with Essential/All preferences and automatic customer detail pre-fill.

## Tech Stack

- **React 19** & **TypeScript**
- **Vite**
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **Lucide React** icons

## Project Structure & Content Management

`src/data/businessData.ts` acts as the single source of truth for updating:
- Brand profile, CAC registration (`cacNumber`), office location, and WhatsApp contact (`whatsappNumber`).
- Product & vehicle listings (`PRODUCTS_AND_SERVICES`), including retail/wholesale pricing, vehicle brands (`brand`), inspection/swap specs (`autoSpecs`), highlights, and image paths in `public/images/`.

## Local Development & Deployment

```bash
# Install dependencies
npm install

# Start local development server
npm run dev

# Type-check and build for production
npm run build
```

### Static Deployment (Vercel / Netlify)

- **Build Command:** `npm run build`
- **Output Directory:** `dist`

---

*Full-Stack Architecture & Engineering crafted for DR TEE MONEY.*
