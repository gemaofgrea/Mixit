# Frontend Missing & Incomplete Features (`frontend/`)

All items below have been completed and wired against `backend/` endpoints.

---

## 1. Critical E-Commerce Gaps

- [x] **Shopping Cart System (`context/CartContext.tsx`, `components/CartDrawer.tsx`)**
  - Persistent `localStorage` cart, quantity `+/-`, item remove, header badge count, promo code support (`MIVRA10`, `GLOW15`, `SAVE20`), and free-shipping threshold bar ($50).
- [x] **Add-to-Bag Buttons Across Storefront**
  - Wired on `app/product/page.tsx` (main & related), `app/makeup/page.tsx`, `components/Bestsellers.tsx`, `components/NewCollection.tsx`, `components/SearchDrawer.tsx`, `app/account/wishlist/page.tsx`, and `app/skin-analysis/page.tsx`.
- [x] **Checkout Flow (`components/CheckoutModal.tsx`)**
  - Real `useAuth().login` sign-in, autofill from `user`, step validation, country/address/delivery options, payment method selector (`Card`, `UPI`, `COD`), `POST /api/v1/order` integration, confirmation screen with order ID, and cart clearing.
- [x] **Search (`components/SearchDrawer.tsx`)**
  - Debounced live search calling `GET /api/v1/product?name=...`, results grid with quick add-to-bag, Enter navigation, and trending search chips that trigger search.

---

## 2. Backend Endpoints Connected in Frontend

| Feature | Backend Route | Frontend Status |
| :--- | :--- | :--- |
| Create Order | `POST /api/v1/order` | Connected via `orderApi.createOrder` and `CheckoutModal.tsx`. |
| Cancel User Order | `PATCH /api/v1/order/:orderId/cancel` | Connected via `orderApi.cancelOrder` on `app/account/orders/page.tsx`. |
| Add/Toggle Wishlist | `POST /api/v1/user/favorite/:productId` | Connected via `WishlistContext` & `authApi.toggleFavorite`. |
| Get Wishlist | `GET /api/v1/user/favorite` | Connected on `app/account/wishlist/page.tsx`. |
| Product Reviews | `GET /api/v1/product/:id/reviews`, `POST /api/v1/user/review/:id` | Connected on `app/product/page.tsx` (list + submit form). |
| Password Reset / Change | `POST /user/forgot-password`, `/reset-password`, `/change-password` | Connected on `app/login/page.tsx` & `app/account/page.tsx`. |
| Forms & Support Tickets | `/api/v1/content/*` | Connected across Footer, Contact, Feedback, Distributor, Booking, Careers, Loyalty, and Account Requests. |

---

## 3. Storefront & Auth Features

- [x] **Catalog & Filters (`app/makeup/page.tsx`)** — API sorting, subcategory, search query, max price, in-stock filter, finish keyword filter, real pagination, cart & wishlist actions, clean empty/error states.
- [x] **Shop Category Query Handling (`app/shop/page.tsx`)** — handles `?category=...` by routing to `/makeup?category=...`.
- [x] **Product Detail (`app/product/page.tsx`)** — loading skeleton, not-found view, dynamic star rating, reviews list + form, real cart & wishlist.
- [x] **Wishlist (`app/account/wishlist/page.tsx`)** — backed by `WishlistContext` (API for logged-in users, `localStorage` for guests).
- [x] **Orders (`app/account/orders/page.tsx`)** — removed mock order fallback, added cancel action and printable invoice button.
- [x] **Auth & Account (`app/login/page.tsx`, `app/account/page.tsx`, `components/MenuDrawer.tsx`)** — forgot/reset password OTP flow, remember email, quick stats (orders/wishlist/loyalty points), change password form, auth-aware `MenuDrawer`.
- [x] **Home Sections (`components/Bestsellers.tsx`, `components/NewCollection.tsx`, `components/Hero.tsx`)** — carousel pagination buttons, real ratings, cart/wishlist wiring, `MIVRA` fallback branding.

---

## 4. Content & Form Pages

- [x] **Newsletter & Social Links (`components/Footer.tsx`)** — persisted newsletter form, external social links, currency selector.
- [x] **Blog (`lib/data.ts`, `components/Blog.tsx`, `app/blog/*`)** — real articles, category filter tabs, featured card, real cover images (Lorem Ipsum removed).
- [x] **Services & Booking (`app/services/*`, `app/book/page.tsx`)** — slug-specific details/images/pricing, controlled booking form persisting via `POST /api/v1/content/booking`.
- [x] **Skin Analysis Quiz (`app/skin-analysis/page.tsx`)** — answers drive diagnosis & product recommendations, real images, working add-to-bag & `ADD ALL TO CART`.
- [x] **Loyalty Club (`app/loyalty/page.tsx`)** — backend join endpoint awarding +50 points, tier progress bar, rewards catalog.
- [x] **Support Requests (`app/account/requests/page.tsx`)** — real tickets API, working `NEW REQUEST` modal, filter tabs, expandable detail view.
- [x] **Contact, Feedback, Distributor, Careers (`app/contact`, `feedback`, `distributor`, `careers`)** — controlled validated forms persisting to MongoDB.
- [x] **Where to Buy (`app/where-to-buy/page.tsx`)** — search filter, store switcher, embedded OpenStreetMap map.
- [x] **FAQ (`app/faq/page.tsx`)** — accessible click-based accordion.
- [x] **Brand (`app/brand/page.tsx`)** — real photography replacing placeholder cards.
- [x] **Legal Pages (`app/legal/*`)** — real MIVRA policies replacing all Lorem Ipsum.

---

## 5. Branding, UI & Code Quality

- [x] **Brand Name Consistency** — fixed `Header.tsx` (`MI[V]RA` mark) and `Hero.tsx` (`MIVRA` SVG fallback).
- [x] **Announcement Bar & Currency Selector** — added in `Header.tsx` & `Footer.tsx`.
- [x] **Typos & React warnings** — fixed `Standart`, `PLACE YOUR ORDER`, `font-regularf`, `<option selected>`, unused imports/state.
- [x] **`next.config.ts`** — configured `images.unoptimized` and `remotePatterns`.
