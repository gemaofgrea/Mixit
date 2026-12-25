# MIVRA E-Commerce Storefront: Page, Component & Data Field Schema Map

This document outlines every page, component, section, and data field rendered across the MIVRA Storefront application (`frontend`), along with its corresponding management binding in the Admin Dashboard (`admin`).

---

## 1. Core Layout & Global Drawers

### 1.1 Header Component (`components/Header.tsx`)
* **Sections:** Top Announcement Bar, Navigation Menu, Brand Logo, Quick Action Icons (Search, Account, Cart).
* **Rendered Data Fields:**
  * `announcementText` (string) - e.g., "COMPLIMENTARY SHIPPING ON ORDERS OVER $50"
  * `navLinks` (Array<{ title: string, href: string }>) - e.g., Shop, Makeup, Skin Analysis, Services
  * `cartCount` (number) - Total items in cart state
  * `searchIsOpen` / `cartIsOpen` / `menuIsOpen` (boolean) - Drawer toggles

### 1.2 Footer Component (`components/Footer.tsx`)
* **Sections:** Newsletter Subscription Banner, Brand Ethos Column, Navigation Grid (Shop, Brand, Support, Legal), Social Media Links, Copyright & Currency Selector.
* **Rendered Data Fields:**
  * `newsletterEmail` (string) - Customer email input
  * `footerColumns` (Array<{ header: string, links: Array<{ name: string, href: string }> }>)
  * `socialLinks` (Array<{ platform: string, url: string, icon: string }>)
  * `copyrightText` (string)

### 1.3 Cart Drawer Component (`components/CartDrawer.tsx`)
* **Sections:** Cart Header with Item Count, Product Items List, Promo Code Input, Subtotal Summary, Checkout CTA Button.
* **Rendered Data Fields:**
  * `cartItems`:
    * `id` (string/number) - Product ID
    * `name` (string) - Item title
    * `price` (number) - Unit price ($)
    * `quantity` (number) - Item count
    * `image` (string) - Product thumbnail image URL
    * `shade` (string) - Color variant / shade name
  * `subtotal` (number) - Computed subtotal
  * `shippingThreshold` (number) - Amount left for free shipping

### 1.4 Checkout Modal Component (`components/CheckoutModal.tsx`)
* **Sections:** Step-by-Step Checkout Wizard (1. Shipping Address, 2. Shipping Method, 3. Payment Details, 4. Order Confirmation).
* **Rendered Data Fields:**
  * `customerInfo`: `firstName`, `lastName`, `email`, `phone`
  * `shippingAddress`: `addressLine1`, `addressLine2`, `city`, `state`, `postalCode`, `country`
  * `deliveryOption`: `id`, `title`, `price`, `estimatedDays`
  * `paymentInfo`: `cardName`, `cardNumber`, `expiry`, `cvv` / `paymentMethod` (Stripe, UPI, COD)
  * `orderSummary`: `subtotal`, `tax`, `shippingFee`, `discount`, `totalAmount`

### 1.5 Search Drawer Component (`components/SearchDrawer.tsx`)
* **Sections:** Live Search Input Bar, Trending Search Suggestions, Quick Results Grid.
* **Rendered Data Fields:**
  * `searchQuery` (string)
  * `trendingTags` (string[]) - e.g., ["Mousse Blush", "Hydrating Serum", "Lip Glow Oil"]
  * `searchResults` (Array<{ id: string, name: string, price: string, category: string, image: string }>)

---

## 2. Storefront Pages & Sections

### 2.1 Home Page (`app/page.tsx`)
* **Sections:**
  1. **Hero Section (`components/Hero.tsx`):**
     * `heroBannerImage` (string URL)
     * `badge` (string) - e.g., "NEW COLLECTION 2026"
     * `headline` (string) - Main banner title
     * `subheading` (string)
     * `ctaButtonText` & `ctaHref` (string)
  2. **Categories Section (`components/Categories.tsx`):**
     * `categoriesList`: `id`, `name`, `image`, `itemCount`, `slug`
  3. **Bestsellers Showcase (`components/Bestsellers.tsx`):**
     * `products`: `id`, `name`, `category`, `price`, `rating`, `reviewCount`, `image`, `badge` ("BESTSELLER", "NEW")
  4. **New Collection Section (`components/NewCollection.tsx`):**
     * `collectionTitle`, `description`, `featuredProducts`
  5. **Skin Inspired Section (`components/Inspired.tsx`):**
     * `bannerTitle`, `benefitsList` (string[]), `ctaLink`
  6. **CMS Blog Feature (`components/Blog.tsx`):**
     * `articles`: `id`, `title`, `excerpt`, `date`, `author`, `readTime`, `image`, `category`

---

### 2.2 Product Catalog / Makeup Page (`app/makeup/page.tsx` & `app/shop/page.tsx`)
* **Sections:** Category Header, Active Filter Pills (Category, Price Range, Shade, Rating), Sort Dropdown (Price Low/High, Popularity, Newest), Product Grid, Quick View Drawer trigger.
* **Rendered Data Fields:**
  * `products`:
    * `id` (string)
    * `sku` / `fsn` (string) - Stock Keeping Unit ID
    * `name` (string) - Product title
    * `category` (string) - Skincare, Makeup, Lips, Eyes
    * `price` (number) - Current selling price ($)
    * `originalPrice` (number) - MRP ($)
    * `discountPercentage` (number) - Calculated discount
    * `rating` (number) - Average rating score (1-5)
    * `reviewCount` (number) - Total customer reviews
    * `images` (string[]) - Product gallery images
    * `shades` (Array<{ name: string, hexCode: string }>) - Color swatches
    * `inStock` (boolean) & `stockQuantity` (number)

---

### 2.3 Product Detail Page (`app/product/page.tsx`)
* **Sections:** Breadcrumbs, Product Showcase Gallery, Shade Swatch Selector, Add to Cart / Buy Now Bar, "About the Product" Benefit Grid, "How to Apply" Application Banner, Recommended Cross-Sell Products Grid.
* **Rendered Data Fields:**
  * `productDetail`:
    * `id`, `name`, `category`, `subCategory`
    * `price`, `mrp`, `discount`
    * `selectedShade` (object: `name`, `hexCode`)
    * `description` (string) - Main product copy
    * `ingredients` (string) - Key active ingredients
    * `howToUse` (string) - Step-by-step application instructions
    * `images` (string[])
    * `rating`, `reviews`
  * `recommendedProducts` (Array of Product summary objects)

---

### 2.4 AI Skin Analysis Quiz (`app/skin-analysis/page.tsx`)
* **Sections:** Quiz Intro Banner, Interactive Multi-Step Quiz Card (Skin Type, Concerns, Age Group, Routine), AI Analysis Loading State, Customized Product Recommendation Grid.
* **Rendered Data Fields:**
  * `quizQuestions`: `id`, `question`, `options` (Array<{ label: string, value: string, icon: string }>)
  * `userAnswers`: Record<questionId, selectedValue>
  * `analysisResult`:
    * `skinType` (string) - e.g., "Combination / Sensitive"
    * `primaryConcern` (string) - e.g., "Dehydration & Fine Lines"
    * `recommendedRoutine` (Array<{ step: string, product: ProductObject }>)

---

### 2.5 Loyalty Club Page (`app/loyalty/page.tsx`)
* **Sections:** "THE MIVRA CLUB" Hero Banner, Tier Status Progress Bar (Bronze, Silver, Gold, VIP), Rewards Catalog, How to Earn Points Grid, Tier Benefits Table.
* **Rendered Data Fields:**
  * `userTier`: `currentTier` ("Gold"), `pointsBalance` (1,250 pts), `pointsToNextTier` (750 pts)
  * `rewardsCatalog`:
    * `id` (string)
    * `title` (string) - e.g., "$15 Off Voucher"
    * `pointsRequired` (number) - e.g., 500 pts
    * `description` (string)
    * `isUnlocked` (boolean)
  * `tierBenefits`: `tierName`, `perks` (string[])

---

### 2.6 Services & Spa Booking Page (`app/services/page.tsx` & `app/book/page.tsx`)
* **Sections:** Service Categories, Service Cards (Duration, Price, Details), Date & Time Slot Picker Modal, Customer Contact Form, Booking Summary.
* **Rendered Data Fields:**
  * `servicesList`:
    * `id` (string)
    * `name` (string) - e.g., "Hydra-Glow Facial Treatment"
    * `duration` (string) - e.g., "60 Mins"
    * `price` (number) - $120
    * `description` (string)
    * `image` (string)
  * `bookingFormData`: `serviceId`, `date`, `timeSlot`, `customerName`, `customerEmail`, `customerPhone`, `notes`

---

### 2.7 CMS Blog & Article Page (`app/blog/page.tsx`)
* **Sections:** Blog Header, Category Tabs, Featured Article Card, Blog Articles Grid, Newsletter Opt-in.
* **Rendered Data Fields:**
  * `articles`:
    * `id` (string)
    * `slug` (string)
    * `title` (string)
    * `category` (string) - Skincare Advice, Makeup Trends
    * `excerpt` (string)
    * `content` (string / markdown)
    * `publishedDate` (string)
    * `author` (object: `name`, `avatar`, `role`)
    * `featuredImage` (string)

---

### 2.8 Customer Portal & Account Pages (`app/account/*`)
* **Sections:**
  * **Dashboard (`app/account/page.tsx`):** Profile Card, Quick Stats (Orders, Wishlist, Rewards), Recent Orders.
  * **Order History (`app/account/orders/page.tsx`):** Order List Table with Tracking Link & Invoice Download.
  * **Support Requests (`app/account/requests/page.tsx`):** Active Support Tickets, New Ticket Submission Form.
  * **Wishlist (`app/account/wishlist/page.tsx`):** Saved Favorite Products Grid.
* **Rendered Data Fields:**
  * `profile`: `name`, `email`, `phone`, `addresses`, `memberSince`
  * `orders`: `orderId`, `date`, `totalAmount`, `status` ("Delivered", "In Transit"), `items`
  * `tickets`: `ticketId`, `subject`, `status` ("Open", "Resolved"), `createdAt`

---

## 3. Data Flow Binding Matrix (Frontend to Admin Dashboard)

| Storefront Page / Component | Key Data Rendered | Admin Dashboard Management Route |
| :--- | :--- | :--- |
| `Hero.tsx` & Banners | Banners, Headlines, Subheadings | `/hero-banners` (Banner CMS) |
| `Categories.tsx` & Product Grid | Categories, FSN, SKUs, Stock, Price | `/products` (Inventory & Categories) |
| `CartDrawer` & Checkout | Orders, Shipping Address, Payment Status | `/orders` & `/payments` |
| `skin-analysis/page.tsx` | Quiz Questions, Diagnostic Rules | `/skin-analysis` (AI Diagnostic Manager) |
| `loyalty/page.tsx` | Reward Vouchers, Points Config | `/loyalty` (Mivra Club Rewards) |
| `services/page.tsx` & `book/page.tsx` | Spa Treatments, Time Slots | `/services` & `/calendar` |
| `blog/page.tsx` | Articles, Authors, Content | `/blog` (Article CMS) |
| Account Requests & Tickets | Support Inquiries, Status | `/tickets` (Support Helpdesk) |
| `distributor/page.tsx` | Partner Stores, Locations | `/distributors` (Store Locator) |
| Customer Reviews | Product Ratings & Testimonials | `/reviews` (Review Moderation) |

---
