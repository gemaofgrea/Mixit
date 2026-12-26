# Frontend ↔ Backend Integration Audit

Full audit of every route under `frontend/app/`, every shared component under `frontend/components/`, and every provider under `frontend/context/` against `backend/` APIs.

- **✅ Fully Integrated:** 26 routes + 11 components + 5 contexts
- **⚠️ Optional Enhancements Only:** Loyalty voucher-claim catalog (redeem works at checkout)
- **📄 Static Editorial / Legal Pages:** 8 (intentionally static content)
- **⏸️ Explicitly Deferred:** Live payment gateway (Stripe/Razorpay keys + webhooks + `Transaction` model)

---

## 1. Routes Matrix (`frontend/app/`)

| Route | File | Backend API(s) Used | Status | Notes |
|---|---|---|---|---|
| `/` | `app/page.tsx` | Via `Hero`, `Bestsellers`, `Categories`, `NewCollection`, `Blog`, `Header`, `Footer` | ✅ Full | All data sections hit MongoDB; hides empty sections honestly. |
| `/shop` | `app/shop/page.tsx` | `GET /product/category` | ✅ Full | Redirects `?category=` cleanly to `/makeup`. |
| `/makeup` | `app/makeup/page.tsx` | `GET /product`, `GET /product/category`, `GET /product/subcategory` | ✅ Full | Real subcategories only (`ALL` + DB entries). |
| `/product` | `app/product/page.tsx` | `GET /product/:id`, `GET /product/:id/reviews`, `POST /user/review/:id`, `POST /user/favorite/:id` | ✅ Full | Renders stock disable, Quill HTML cleanup, reviews list, verified badge, and `adminReply` store response. |
| `/login` | `app/login/page.tsx` | `POST /user/login`, `POST /user/forgot-password`, `POST /user/reset-password` | ✅ Full | Supports OTP password reset flow. |
| `/signup` | `app/signup/page.tsx` | `POST /user/register`, `POST /user/verify-otp`, `POST /user/send-otp` | ✅ Full | Full OTP verification flow. |
| `/register` | `app/register/page.tsx` | Server redirect | ✅ Full | Redirects to `/signup`. |
| `/account` | `app/account/page.tsx` | `GET /user/me`, `PUT /user/profile`, `POST /user/change-password`, `GET /order` | ✅ Full | Live stats (orders, wishlist, loyalty points) + profile & password forms. |
| `/account/orders` | `app/account/orders/page.tsx` | `GET /order`, `PATCH /order/:id/cancel` | ✅ Full | Timeline, variants (`shade`/`size`), `courier` + `trackingNumber`, invoice print, cancel. |
| `/account/wishlist` | `app/account/wishlist/page.tsx` | `GET /user/favorite`, `POST /user/favorite/:id` | ✅ Full | Guest `localStorage` wishlist now merges into MongoDB on login. |
| `/account/requests` | `app/account/requests/page.tsx` | `GET/POST /content/support`, `POST /content/support/:id/reply` | ✅ Full | Full 2-way ticket thread synced with Admin `/tickets`. |
| `/blog` | `app/blog/page.tsx` | `GET /content/cms/blog` | ✅ Full | Pure MongoDB data with loading & empty states. |
| `/blog/[slug]` | `app/blog/[slug]/page.tsx` | `GET /content/cms/blog` | ✅ Full | Server-fetched, `notFound()` if missing in DB. |
| `/services` | `app/services/page.tsx` | `GET /content/cms/service` | ✅ Full | Pure MongoDB data with loading & empty states. |
| `/services/[slug]` | `app/services/[slug]/page.tsx` | `GET /content/cms/service` | ✅ Full | Renders DB `longDesc`, `highlights`, `color`, `image`. |
| `/book` | `app/book/page.tsx` | `GET /content/cms/service`, `POST /content/booking` | ✅ Full | Dropdown synced with DB services; submits to Admin `/calendar`. |
| `/skin-analysis` | `app/skin-analysis/page.tsx` | `GET /content/cms/skin-rule`, `GET /product` | ✅ Full | Renders `matchedAdvice` and live products; awaits cached `loadRules()` promise to eliminate fetch race. |
| `/loyalty` | `app/loyalty/page.tsx` | `POST /content/loyalty/join`, `GET /content/settings`, `GET /user/me` | ⚠️ Partial | Earn/redeem/bonus rates come live from `StoreSetting`, **but** the 3 Rewards Catalog voucher cards & tier thresholds (`250`/`750`/`1500`) are static UI display (no separate voucher-claim API; points redeem directly at checkout). |
| `/contact` | `app/contact/page.tsx` | `POST /content/contact`, `GET /content/settings` | ✅ Full | Displays `settings.supportEmail` and submits to Admin `/messages`. |
| `/feedback` | `app/feedback/page.tsx` | `POST /content/feedback` | ✅ Full | Submits to Admin `/messages`. |
| `/distributor` | `app/distributor/page.tsx` | `POST /content/distributor` | ✅ Full | Submits to Admin `/distributors` Applications tab. |
| `/where-to-buy` | `app/where-to-buy/page.tsx` | `GET /content/cms/store` | ✅ Full | Pure MongoDB data; guards empty store list and missing `mapUrl`. |
| `/careers` | `app/careers/page.tsx` | `GET /content/cms/job`, `POST /content/careers/apply` | ✅ Full | Job list + application modal synced with Admin `/careers`. |
| `/faq` | `app/faq/page.tsx` | `GET /content/cms/faq` | ✅ Full | Pure MongoDB data with loading & empty states. |
| `/shipping` | `app/shipping/page.tsx` | `GET /content/settings` | ✅ Full | Live shipping fees, free threshold, and enabled payment labels. |
| `/brand` | `app/brand/page.tsx` | None | 📄 Static | Brand storytelling page (editorial imagery). |
| `/legal/*` (5 pages) | `app/legal/{cookie,loyalty-terms,offer,privacy,terms}/page.tsx` | None | 📄 Static | Legal policy documents. |
| `/not-found` | `app/not-found.tsx` | None | 📄 Static | Custom 404 page. |
| `/robots.txt` | `app/robots.ts` | None | ⚠️ Partial | Set `NEXT_PUBLIC_SITE_URL` in production Vercel env (currently defaults to `http://localhost:3000`). |
| `/sitemap.xml` | `app/sitemap.ts` | `GET /product?limit=100`, `GET /content/cms/blog`, `GET /content/cms/service` | ✅ Full | Dynamically includes products, blog posts, and services (set `NEXT_PUBLIC_SITE_URL` in prod Vercel env). |

---

## 2. Components & Contexts Matrix

| File | Backend API(s) Used | Status | Notes |
|---|---|---|---|
| `components/Header.tsx` | Via `AuthContext`, `CartContext`, `StoreSettingsContext` | ✅ Full | Live `announcementText`, auth badge, cart badge. |
| `components/Hero.tsx` | `GET /banner` | ✅ Full | Live DB banners only; hides fan if empty. |
| `components/Bestsellers.tsx` | `GET /product?sort=rating` | ✅ Full | Paginated live products + wishlist + cart. |
| `components/NewCollection.tsx` | `GET /product?sort=newest` | ✅ Full | Paginated live products + wishlist + cart. |
| `components/Categories.tsx` | `GET /product/category` | ✅ Full | Live categories carousel. |
| `components/Blog.tsx` | `GET /content/cms/blog` | ✅ Full | Hides section cleanly when DB has 0 posts. |
| `components/Inspired.tsx` | None | 📄 Static | Editorial banner linking to `/brand`. |
| `components/MenuDrawer.tsx` | `GET /product/category`, `AuthContext` | ✅ Full | Live category chips + auth actions. |
| `components/SearchDrawer.tsx` | `GET /product?name=...`, `GET /product/category` | ✅ Full | Category pills load dynamically from MongoDB (hidden if empty). |
| `components/CartDrawer.tsx` | `CartContext` (`GET /content/promos/validate`), `StoreSettingsContext` | ✅ Full | Live DB promo validation & free-shipping threshold. |
| `components/CheckoutModal.tsx` | `POST /order`, `POST /user/login`, `StoreSettingsContext` | ⏸️ Partial | Authoritative server totals, live promo & loyalty redemption work. Card/UPI inputs are UI-only (**payment gateway deferred**). |
| `components/Footer.tsx` | `POST /content/newsletter`, `StoreSettingsContext`, `CurrencyContext` | ✅ Full | Renders `settings.storeName` and `settings.supportEmail`. |
| `context/AuthContext.tsx` | `/user/{login,register,verify-otp,send-otp,logout,me}` | ✅ Full | Uses `credentials: "include"` + `normalizeApiBase()`. |
| `context/CartContext.tsx` | `GET /content/promos/validate`, `StoreSettingsContext` | ✅ Full | Computes `remainingForFreeShipping` from live `settings.freeShippingThreshold`. |
| `context/StoreSettingsContext.tsx` | `GET /content/settings` | ✅ Full | Live shipping, currency, payment flags, announcement, `storeName`, `supportEmail`, loyalty rates. |
| `context/CurrencyContext.tsx` | `StoreSettingsContext` | ✅ Full | Static FX rates (`EUR: 0.92`, `GBP: 0.79`). |
| `context/WishlistContext.tsx` | `GET /user/favorite`, `POST /user/favorite/:id` | ✅ Full | Merges guest `localStorage` items into MongoDB once on login and clears local cache. |

---

## 3. Remaining Non-Code / Deferred Items

1. **Deferred — Live Payment Gateway:** Stripe/Razorpay charge + webhook verification + `Transaction` records in `CheckoutModal.tsx` and backend.
2. **Optional — Loyalty Rewards Catalog:** Current `/loyalty` voucher cards & tier thresholds (`250`/`750`/`1500`) are display-only; points are redeemed directly at checkout. Add DB-backed reward claims if needed.
3. **Production Ops — Env & DB Seeds:**
   - Set `NEXT_PUBLIC_SITE_URL=https://mixit-jade.vercel.app` on Frontend Vercel project (for `robots.txt` & `sitemap.xml`).
   - Run `npm --prefix backend run seed:cms` and `npm --prefix backend run seed:promos` once against production MongoDB if those collections are empty.

### Completed in Latest Pass
- ✅ Guest wishlist auto-merge on login (`WishlistContext.tsx`).
- ✅ `remainingForFreeShipping` driven by `StoreSettingsContext` (`CartContext.tsx`).
- ✅ Dynamic live category pills in `SearchDrawer.tsx`.
- ✅ Dynamic `/product`, `/blog/[slug]`, and `/services/[slug]` URLs in `sitemap.ts`.
- ✅ Eliminated `skin-rule` fetch race in `skin-analysis/page.tsx`.

