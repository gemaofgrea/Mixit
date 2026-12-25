export interface BlogArticle {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  date: string;
  readTime: string;
  author: { name: string; role: string };
  image: string;
  sections: Array<{ heading: string; body: string }>;
}

export const BLOG_ARTICLES: BlogArticle[] = [
  {
    slug: "the-science-of-hydration",
    title: "The Science of Hydration",
    excerpt: "How humectants, emollients, and occlusives work together to rebuild a resilient skin barrier.",
    category: "SKINCARE",
    date: "OCT 12, 2026",
    readTime: "5 MIN READ",
    author: { name: "Dr. Elena Vance", role: "Lead Cosmetic Chemist" },
    image: "https://images.unsplash.com/photo-1556228578-8c89e6adf883?auto=format&fit=crop&w=1000&q=80",
    sections: [
      {
        heading: "Why Barrier Health Comes First",
        body: "Healthy skin retains water through a tightly packed lipid matrix. When over-exfoliation or dry climates weaken that barrier, transepidermal water loss accelerates—leaving skin tight, flaky, and reactive.",
      },
      {
        heading: "Layering Humectants & Emollients",
        body: "Start on slightly damp skin with hyaluronic acid or glycerin to attract moisture into the epidermis. Follow immediately with ceramides and squalane to seal that hydration in place for lasting plumpness.",
      },
      {
        heading: "Daily Ritual Checklist",
        body: "Cleanse gently with lukewarm water, apply a hydrating serum morning and night, lock in with a lipid-rich moisturizer, and always finish your morning routine with broad-spectrum SPF 30 or higher.",
      },
    ],
  },
  {
    slug: "our-commitment-to-sustainability",
    title: "Our Commitment to Sustainability",
    excerpt: "Inside MIVRA's transition to refillable glass vessels, cold-pressed actives, and carbon-neutral fulfillment.",
    category: "COMPANY",
    date: "SEP 28, 2026",
    readTime: "4 MIN READ",
    author: { name: "Clara Lindholm", role: "Head of Sustainability" },
    image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1000&q=80",
    sections: [
      {
        heading: "Refillable Packaging by Design",
        body: "Over 78% of our core skincare line now ships in recyclable amber glass or mono-material tubes. By redesigning our serum droppers and cream jars around refill pods, we cut single-use plastic waste by 62%.",
      },
      {
        heading: "Ethically Traced Botanicals",
        body: "Every botanical extract is sourced directly from certified partner farms using regenerative irrigation and zero-solvent cold-press extraction methods that preserve active potency.",
      },
    ],
  },
  {
    slug: "mastering-the-no-makeup-look",
    title: "Mastering the 'No-Makeup' Look",
    excerpt: "Skin-first complexion techniques for luminous, undetectable everyday coverage.",
    category: "MAKEUP",
    date: "AUG 15, 2026",
    readTime: "4 MIN READ",
    author: { name: "Maya Patel", role: "Editorial Makeup Artist" },
    image: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1000&q=80",
    sections: [
      {
        heading: "Prep Like a Facialist",
        body: "Seamless makeup begins before pigment ever touches skin. Massage a lightweight illuminating moisturizer onto the high points of the face and let it absorb for two full minutes.",
      },
      {
        heading: "Spot Conceal, Don't Mask",
        body: "Use a sheer tint across the center of the face and tap a creamy concealer only where redness or shadows appear. Finish with a whipped mousse blush pressed along the cheekbones.",
      },
    ],
  },
  {
    slug: "ingredient-spotlight-niacinamide",
    title: "Ingredient Spotlight: Niacinamide",
    excerpt: "The multi-tasking vitamin B3 derivative that balances oil, softens pores, and brightens tone.",
    category: "EDUCATION",
    date: "JUL 04, 2026",
    readTime: "6 MIN READ",
    author: { name: "Dr. Elena Vance", role: "Lead Cosmetic Chemist" },
    image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=1000&q=80",
    sections: [
      {
        heading: "What Concentration Actually Works?",
        body: "Clinical studies show niacinamide delivers optimal barrier and tone benefits between 2% and 5%. Higher percentages rarely add efficacy and can occasionally trigger flushing in sensitive skin.",
      },
      {
        heading: "Smart Pairing Guide",
        body: "Niacinamide pairs effortlessly with hyaluronic acid, zinc PCA, peptides, and retinoids—helping buffer potential irritation while supporting collagen synthesis.",
      },
    ],
  },
  {
    slug: "a-guide-to-body-scrubs-life-hacks-and-techniques",
    title: "A Guide to Body Scrubs: Life Hacks and Techniques",
    excerpt: "Each of these scrubs will not only become an integral part of your beauty routine, but will also bring you true pleasure.",
    category: "SKINCARE",
    date: "JUN 19, 2026",
    readTime: "4 MIN READ",
    author: { name: "Sora Takahashi", role: "Spa Ritual Director" },
    image: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=1000&q=80",
    sections: [
      {
        heading: "Timing & Water Temperature",
        body: "Always exfoliate after 3–5 minutes in warm steam so dead skin cells soften naturally. Use gentle circular strokes moving upward toward the heart to encourage microcirculation.",
      },
      {
        heading: "Lock In Softness Immediately",
        body: "Pat dry with a soft towel—never rub—and apply a nourishing body oil or butter within 60 seconds while pores remain receptive to moisture.",
      },
    ],
  },
  {
    slug: "nourishing-hair-masks-a-review-of-the-best-products",
    title: "Nourishing Hair Masks—A Review of the Best Products",
    excerpt: "Intensive weekly treatments that restore silkiness, shine, and resilience to heat-styled hair.",
    category: "EDUCATION",
    date: "MAY 27, 2026",
    readTime: "5 MIN READ",
    author: { name: "Sora Takahashi", role: "Spa Ritual Director" },
    image: "https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&w=1000&q=80",
    sections: [
      {
        heading: "Match Your Mask to Your Strand",
        body: "Fine hair thrives on weightless amino-acid masks applied strictly mid-length to ends. Coarse or color-treated hair benefits from camellia oil and biomimetic keratin.",
      },
      {
        heading: "Pro Application Tip",
        body: "Squeeze out excess water before applying mask—saturated strands dilute active ingredients. Comb through gently with a wide-tooth comb for even distribution.",
      },
    ],
  },
  {
    slug: "hair-conditioner-how-to-use-it-properly-and-why-you-need-it",
    title: "Hair Conditioner: How to Use It Properly and Why You Need It",
    excerpt: "Let's take a closer look at all the nuances and details of this product and learn how to use it properly.",
    category: "EDUCATION",
    date: "MAY 03, 2026",
    readTime: "3 MIN READ",
    author: { name: "Maya Patel", role: "Editorial Makeup Artist" },
    image: "https://images.unsplash.com/photo-1608248597359-3a322bb15f8a?auto=format&fit=crop&w=1000&q=80",
    sections: [
      {
        heading: "Seal the Cuticle",
        body: "Shampoo lifts the hair cuticle to cleanse away buildup; conditioner restores the pH balance and lays the cuticle flat again, preventing frizz and split ends.",
      },
      {
        heading: "Cool Rinse Finish",
        body: "Allow conditioner to rest for two to three minutes, then finish with a brief cool rinse to maximize light reflection and natural shine.",
      },
    ],
  },
];

export interface SpaService {
  slug: string;
  title: string;
  desc: string;
  longDesc: string;
  time: string;
  price: string;
  priceNumeric: number;
  color: string;
  image: string;
  highlights: string[];
}

export const SPA_SERVICES: SpaService[] = [
  {
    slug: "spa-rituals",
    title: "SPA RITUALS",
    desc: "Immerse yourself in deep relaxation with our signature body and facial treatments using premium oils.",
    longDesc:
      "A restorative full-sensory session pairing warm botanical oil compresses, lymphatic facial sculpting, and an enzymatic hydration mask tailored to your skin barrier.",
    time: "60 MIN",
    price: "$120",
    priceNumeric: 120,
    color: "bg-[#F3EFEA]",
    image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1000&q=80",
    highlights: ["Aromatherapy welcome ritual", "Lymphatic drainage massage", "Custom hydro-recovery mask"],
  },
  {
    slug: "skin-consultation",
    title: "SKIN CONSULTATION",
    desc: "A personalized deep-dive into your skin's needs, complete with a custom routine prescribed by our experts.",
    longDesc:
      "Sit down with a licensed MIVRA aesthetician for a diagnostic moisture, sensitivity, and texture review, followed by a tailored morning and evening regimen.",
    time: "30 MIN",
    price: "FREE",
    priceNumeric: 0,
    color: "bg-[#EAEFF3]",
    image: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=1000&q=80",
    highlights: ["1-on-1 diagnostic skin review", "Ingredient compatibility check", "Printed routine & sample kit"],
  },
  {
    slug: "makeup-masterclass",
    title: "MAKEUP MASTERCLASS",
    desc: "Learn the secrets of flawless, natural makeup application in a one-on-one session with our artists.",
    longDesc:
      "Master effortless, luminous techniques using your exact undertone and face structure. Leave with a personalized shade chart and pro brush-work confidence.",
    time: "90 MIN",
    price: "$150",
    priceNumeric: 150,
    color: "bg-[#F3EAEB]",
    image: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1000&q=80",
    highlights: ["Undertone & shade matching", "Hands-on guided application", "$50 redeemable product credit"],
  },
];

export interface StoreLocation {
  id: string;
  city: string;
  country: string;
  name: string;
  address: string;
  hours: string;
  phone: string;
  mapUrl: string;
}

export const STORE_LOCATIONS: StoreLocation[] = [
  {
    id: "ny-soho",
    city: "NEW YORK",
    country: "United States",
    name: "MIVRA Flagship SoHo",
    address: "123 Spring Street, NY 10012",
    hours: "10:00 AM - 8:00 PM",
    phone: "+1 (212) 555-0148",
    mapUrl: "https://www.openstreetmap.org/export/embed.html?bbox=-74.006%2C40.719%2C-73.994%2C40.728&layer=mapnik&marker=40.7235%2C-74.0002",
  },
  {
    id: "la-melrose",
    city: "LOS ANGELES",
    country: "United States",
    name: "MIVRA Melrose",
    address: "8400 Melrose Ave, CA 90069",
    hours: "11:00 AM - 7:00 PM",
    phone: "+1 (310) 555-0192",
    mapUrl: "https://www.openstreetmap.org/export/embed.html?bbox=-118.381%2C34.079%2C-118.367%2C34.088&layer=mapnik&marker=34.0836%2C-118.374",
  },
  {
    id: "london-covent",
    city: "LONDON",
    country: "United Kingdom",
    name: "MIVRA Covent Garden",
    address: "15 King Street, WC2E 8HN",
    hours: "10:00 AM - 7:00 PM",
    phone: "+44 20 7946 0821",
    mapUrl: "https://www.openstreetmap.org/export/embed.html?bbox=-0.130%2C51.509%2C-0.118%2C51.515&layer=mapnik&marker=51.5117%2C-0.124",
  },
  {
    id: "paris-marais",
    city: "PARIS",
    country: "France",
    name: "MIVRA Le Marais",
    address: "42 Rue des Francs Bourgeois, 75003",
    hours: "10:30 AM - 7:30 PM",
    phone: "+33 1 42 68 55 12",
    mapUrl: "https://www.openstreetmap.org/export/embed.html?bbox=2.354%2C48.854%2C2.368%2C48.861&layer=mapnik&marker=48.8576%2C2.361",
  },
];

export interface CareerJob {
  id: string;
  title: string;
  dept: string;
  loc: string;
  type: string;
  summary: string;
  requirements: string[];
}

export const CAREER_JOBS: CareerJob[] = [
  {
    id: "chemist",
    title: "Senior Formulation Chemist",
    dept: "LABORATORY",
    loc: "New York, NY",
    type: "Full-Time",
    summary: "Lead clean-beauty emulsion research and stability testing for next-generation skincare launches.",
    requirements: [
      "5+ years formulating skincare or color cosmetics",
      "Deep knowledge of botanical actives & preservation systems",
      "Experience scaling batches with GMP contract manufacturers",
    ],
  },
  {
    id: "art-director",
    title: "Art Director",
    dept: "DESIGN",
    loc: "Remote",
    type: "Full-Time",
    summary: "Shape MIVRA's editorial photography, campaign storytelling, and minimalist packaging systems.",
    requirements: [
      "Strong portfolio across luxury beauty, fashion, or editorial brands",
      "Proficiency with Figma, Adobe Creative Suite, and set direction",
      "Eye for calm typography, natural lighting, and digital craft",
    ],
  },
  {
    id: "retail-manager",
    title: "Retail Experience Manager",
    dept: "SALES",
    loc: "Los Angeles, CA",
    type: "Full-Time",
    summary: "Oversee boutique hospitality, artist training, and private spa booking operations at Melrose.",
    requirements: [
      "3+ years managing luxury retail or beauty studio teams",
      "Track record growing client retention and loyalty enrollment",
      "Passion for consultative skincare education",
    ],
  },
];

