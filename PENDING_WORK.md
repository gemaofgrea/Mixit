# MIVRA E-Commerce — Pending Work Status (Admin, Frontend & Backend)

Updated after completing the critical security fixes, backend admin/analytics routes, admin dashboard & management page wiring, frontend live currency conversion, announcement bar sync, stub cleanup, and `.env.example` files.

---

## 1. Completed Critical Bugs & Security Fixes (`backend/`)

- [x] **Protected banner mutation routes** (`backend/routes/banner.js`) — added `authenticateUser` + `authorizeRoles("admin")` on `POST`, `PUT`, `DELETE`, plus `ObjectId` checks in `bannerController.js`.
- [x] **Fixed case-sensitive import** (`backend/routes/order.js`) — `../controllers/OrderController.js` → `../controllers/orderController.js` (safe on Linux/Docker).
- [x] **Fixed `createProduct` & `updateProduct` subcategory handling** (`backend/controllers/productController.js`, `admin/src/features/products/types/product.types.ts`) — resolves subcategory by ID/name or auto-assigns/creates `"General"` subcategory; fixed partial price check in `updateProduct`.
- [x] **Fixed `deleteProduct` crash bugs** (`backend/controllers/productController.js`) — fixed `res.stats` typo → `res.status`, and fixed `findByIdAndUpdate(productId, { isDelete: true }, { new: true })`.
- [x] **Fixed session TTL & secret guard** (`backend/config/session.js`) — `connect-mongo` `ttl` converted to seconds (14 days), throws in production if `SESSION_SECRET` missing.
- [x] **Banned user & OTP attempt lockout** (`backend/middleware/authMiddleware.js`, `backend/controllers/userController.js`) — rejects `user.isBan` on active sessions; locks out `resetPassword` after 5 failed OTP attempts.
- [x] **Server-side order total & stock updates** (`backend/controllers/orderController.js`) — recomputes subtotal, promo discounts (`MIVRA10`/`GLOW15`/`SAVE20`), shipping fees, validates stock, decrements `Product.stock` on create, and restores stock on cancel.
- [x] **Fixed Order default `deliveryDate`** (`backend/models/order.js`) — changed to function default `() => new Date(...)`.
- [x] **Allowlisted `sort` params** (`adminController.js`, `orderController.js`).
- [x] **Removed 7 empty 0-byte stub models** (`blog.js`, `cart.js`, `cms.js`, `contact.js`, `feedback.js`, `services.js`, `support.js`).
- [x] **Added `.env.example`** in `backend/`, `frontend/`, and `admin/`.

---

## 2. Completed Backend Routes & Admin Wiring (`backend/` + `admin/`)

- [x] Mounted `GET /api/v1/order/admin/all`, `GET /api/v1/order/admin/stats`, `GET /api/v1/product/stats`, `GET /api/v1/admin/dashboard`, `GET /api/v1/admin/reviews`, `DELETE /api/v1/admin/reviews/:reviewId`.
- [x] Added `/api/v1/content/admin/submissions`, `/api/v1/content/admin/support`, `/api/v1/content/settings` (`GET` public + `PUT` admin).
- [x] `addReview` now pushes review `_id` into `Product.reviews` (and admin delete pulls it & recalculates average).
- [x] Refactored `admin/src/context/authProvider.tsx` to use shared `apiClient`.
- [x] Added `admin/src/features/admin/api/adminApi.ts` and `admin/src/components/SubmissionsView.tsx`.
- [x] **Admin Dashboard (`/`)** wired live: `StatCards`, `RevenueChart` (`recharts`), `RecentOrders`, `TopSellingProducts`, `DashboardHeader` (CSV export).
- [x] **Admin Management Pages** wired live:
  - `/orders` (search, filter, status updates, detail modal, print invoice, pagination)
  - `/customers` (search, loyalty points, ban/unban)
  - `/tickets` (status filter & updates)
  - `/reviews` (moderation & delete)
  - `/settings` (persisted MongoDB `StoreSetting` for profile, payments, shipping, announcement bar)
  - `/distributors`, `/calendar`, `/careers`, `/loyalty`, `/messages` (`contact`/`feedback`/`newsletter`) via `SubmissionsView`
  - Added `/calendar` & `/messages` links to `admin/src/components/Sidebar.tsx`.

---

## 3. Completed Frontend Wiring (`frontend/`)

- [x] Added `CurrencyContext` (`USD`/`EUR`/`GBP` conversion persisted in `localStorage`) and wired into `layout.tsx`, `Footer.tsx`, `CartDrawer.tsx`, `Bestsellers.tsx`, `NewCollection.tsx`, `makeup/page.tsx`, `product/page.tsx`.
- [x] `Header.tsx` fetches live announcement bar text from `GET /api/v1/content/settings`.
- [x] `CheckoutModal.tsx` passes `promoCode` so server-side order pricing matches client discount.

---

## 4. Still Pending (Requires External Keys or Optional Polish)

- [x] **Shared DB-backed CMS** — added `CmsEntry` model + `/api/v1/content/cms/:kind` & `/admin/cms/:kind` CRUD; wired Admin `/blog`, `/services`, `/faq`, `/skin-analysis` (`CmsManager`) and Frontend `/faq`, `/blog`, `/skin-analysis` (with static fallbacks).
- [x] **Admin `Header.tsx` notifications & `Sidebar.tsx` collapse toggle** — wired live pending orders & out-of-stock alerts + working sidebar collapse.
- [x] **Made `dns.setServers` opt-in** (`USE_PUBLIC_DNS=true`) in `backend/server.js`.
- [ ] **Real payment gateway integration** (`backend/models/transaction.js`, `CheckoutModal.tsx`) — needs Stripe/Razorpay API keys, webhook verification, and refund flow.
- [ ] **Admin `/products` explicit subcategory dropdown & mock cleanup** — backend auto-resolves/creates a subcategory if omitted, so creation works, though adding a UI dropdown & deleting `initialCategories` fallback is nice polish.
- [ ] **Frontend remaining optional polish** — multi-address book, avatar upload, configurable Hero copy/links, and ESLint cleanup (`39` errors / `32` warnings).
- [ ] **End-to-end live testing & automated tests** — test against running MongoDB + `backend/` + `frontend/` + `admin/`; add backend API tests & Playwright E2E smoke tests.
