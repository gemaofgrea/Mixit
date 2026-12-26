# Admin Sidebar Integration Audit (Updated)

All **18** sidebar routes (including newly added **Promo Codes**) plus the Admin shell (`mobile nav`, `/settings` highlight, and `/login` OTP password reset) are wired end-to-end against MongoDB, Express, and the Next.js storefront.

- **✅ Fully Integrated:** 18 / 18
- **⏸️ Explicitly Deferred:** Live payment gateway provider keys/webhooks (Stripe/Razorpay).

---

## Summary Matrix

| # | Sidebar Item | Route | Backend API | Storefront Sync | Status |
|---|---|---|---|---|---|
| 1 | Dashboard | `/` | `GET /admin/dashboard?range=3m\|6m\|12m` | N/A | ✅ Full (range selector + CSV export) |
| 2 | Orders | `/orders` | `GET /order/admin/all`, `PATCH /order/status` | `/account/orders` | ✅ Full (status, courier, tracking #, invoice print, CSV export) |
| 3 | Products & Stock | `/products` | `/product`, `/product/category`, `/product/subcategory`, `/product/upload` | `/shop`, `/makeup`, `/product`, Home | ✅ Full |
| 4 | Promo Codes | `/promos` | `GET/POST/PUT/DELETE /content/admin/promos`, `GET /content/promos/validate` | `CartContext`, `CartDrawer`, `orderController` | ✅ Full (replaces hardcoded promos; run `npm --prefix backend run seed:promos` once) |
| 5 | Hero Banners | `/hero-banners` | `GET/POST/PUT/DELETE /banner` | `Hero.tsx` | ✅ Full |
| 6 | Services & Spa | `/services` | `/content/admin/cms/service` | `/services`, `/services/[slug]`, `/book` | ✅ Full (added `longDesc`, `highlights`, `color`) |
| 7 | Skin Analysis AI | `/skin-analysis` | `/content/admin/cms/skin-rule` | `/skin-analysis` | ✅ Full (renders `matchedRule.data.advice` on results) |
| 8 | Customers & Loyalty | `/customers` | `GET /admin/users`, `PUT /:id`, `PATCH /:id/loyalty`, `GET /:id/orders` | `/account`, checkout, login ban check | ✅ Full (search name/email, points adjust, order history modal) |
| 9 | Loyalty Club | `/loyalty` | `submissions?type=loyalty`, `/content/settings` | `/loyalty`, `CheckoutModal`, `orderController` | ✅ Full (signups + editable earn/redeem/bonus rates) |
| 10 | CMS / Blog | `/blog` | `/content/admin/cms/blog` | `Blog.tsx`, `/blog`, `/blog/[slug]` | ✅ Full (added `authorRole`, paragraph guidance) |
| 11 | FAQ Center | `/faq` | `/content/admin/cms/faq` | `/faq` | ✅ Full |
| 12 | Careers & Jobs | `/careers` | `submissions?type=career` (`PATCH`/`DELETE`), `cms/job` | `/careers` | ✅ Full (status, notes, mailto reply, CSV export) |
| 13 | Distributors | `/distributors` | `submissions?type=distributor` (`PATCH`/`DELETE`), `cms/store` | `/distributor`, `/where-to-buy` | ✅ Full (status, notes, mailto reply, CSV export) |
| 14 | Reviews & Ratings | `/reviews` | `GET /admin/reviews`, `PATCH /:id/reply`, `DELETE /:id` | `/product` | ✅ Full (search, star filter, public store reply) |
| 15 | Support Tickets | `/tickets` | `GET/PATCH /content/admin/support`, `POST .../reply` | `/account/requests` | ✅ Full |
| 16 | Spa Calendar | `/calendar` | `submissions?type=booking` (`PATCH`/`DELETE`) | `/book` | ✅ Full (date-grouped schedule & list toggle, status, mailto) |
| 17 | Messages Inbox | `/messages` | `submissions` (`contact`/`feedback`/`newsletter`) | `/contact`, `/feedback`, Footer | ✅ Full (status, notes, search, mailto, CSV export) |
| 18 | Store Settings | `/settings` | `GET /content/settings`, `PUT /content/admin/settings` | Header, Footer, Contact, Checkout, Shipping, Currency | ✅ Full (`storeName` & `supportEmail` now rendered on storefront; payment toggles control UI pending live gateway) |

---

## Shell Fixes Completed
- **Mobile Navigation Drawer:** Added hamburger menu + slide-over drawer in [Header.tsx](file:///c:/Users/praja/Documents/MySection/Ecom/admin/src/components/Header.tsx) for screens `< 1024px`.
- **`Store Settings` Active Highlight:** Fixed active lime state on footer link in [Sidebar.tsx](file:///c:/Users/praja/Documents/MySection/Ecom/admin/src/components/Sidebar.tsx).
- **Admin Forgot Password:** Wired real OTP reset flow (`/user/forgot-password` + `/user/reset-password`) in [login/page.tsx](file:///c:/Users/praja/Documents/MySection/Ecom/admin/src/app/login/page.tsx).
