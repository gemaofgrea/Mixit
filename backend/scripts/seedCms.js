import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, "../.env") });

import dns from "node:dns";
if (process.env.USE_PUBLIC_DNS === "true") {
  dns.setServers(["8.8.8.8", "8.8.4.4"]);
}

import connectDB from "../config/db.js";
import { CmsEntry } from "../models/submission.js";

const cmsEntries = [
  // --- Blog Articles ---
  {
    kind: "blog",
    slug: "the-science-of-hydration",
    title: "The Science of Hydration",
    order: 1,
    data: {
      category: "SKINCARE",
      excerpt: "How humectants, emollients, and occlusives work together to rebuild a resilient skin barrier.",
      author: "Dr. Elena Vance",
      authorRole: "Lead Cosmetic Chemist",
      readTime: "5 MIN READ",
      image: "https://images.unsplash.com/photo-1556228578-8c89e6adf883?auto=format&fit=crop&w=1000&q=80",
      content:
        "Healthy skin retains water through a tightly packed lipid matrix. When over-exfoliation or dry climates weaken that barrier, transepidermal water loss accelerates—leaving skin tight, flaky, and reactive.\n\nStart on slightly damp skin with hyaluronic acid or glycerin to attract moisture into the epidermis. Follow immediately with ceramides and squalane to seal that hydration in place for lasting plumpness.\n\nCleanse gently with lukewarm water, apply a hydrating serum morning and night, lock in with a lipid-rich moisturizer, and always finish your morning routine with broad-spectrum SPF 30 or higher.",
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
  },
  {
    kind: "blog",
    slug: "our-commitment-to-sustainability",
    title: "Our Commitment to Sustainability",
    order: 2,
    data: {
      category: "COMPANY",
      excerpt: "Inside MIVRA's transition to refillable glass vessels, cold-pressed actives, and carbon-neutral fulfillment.",
      author: "Clara Lindholm",
      authorRole: "Head of Sustainability",
      readTime: "4 MIN READ",
      image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1000&q=80",
      content:
        "Over 78% of our core skincare line now ships in recyclable amber glass or mono-material tubes. By redesigning our serum droppers and cream jars around refill pods, we cut single-use plastic waste by 62%.\n\nEvery botanical extract is sourced directly from certified partner farms using regenerative irrigation and zero-solvent cold-press extraction methods that preserve active potency.",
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
  },
  {
    kind: "blog",
    slug: "mastering-the-no-makeup-look",
    title: "Mastering the 'No-Makeup' Look",
    order: 3,
    data: {
      category: "MAKEUP",
      excerpt: "Skin-first complexion techniques for luminous, undetectable everyday coverage.",
      author: "Maya Patel",
      authorRole: "Editorial Makeup Artist",
      readTime: "4 MIN READ",
      image: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1000&q=80",
      content:
        "Seamless makeup begins before pigment ever touches skin. Massage a lightweight illuminating moisturizer onto the high points of the face and let it absorb for two full minutes.\n\nUse a sheer tint across the center of the face and tap a creamy concealer only where redness or shadows appear. Finish with a whipped mousse blush pressed along the cheekbones.",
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
  },
  {
    kind: "blog",
    slug: "ingredient-spotlight-niacinamide",
    title: "Ingredient Spotlight: Niacinamide",
    order: 4,
    data: {
      category: "EDUCATION",
      excerpt: "The multi-tasking vitamin B3 derivative that balances oil, softens pores, and brightens tone.",
      author: "Dr. Elena Vance",
      authorRole: "Lead Cosmetic Chemist",
      readTime: "6 MIN READ",
      image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=1000&q=80",
      content:
        "Clinical studies show niacinamide delivers optimal barrier and tone benefits between 2% and 5%. Higher percentages rarely add efficacy and can occasionally trigger flushing in sensitive skin.\n\nNiacinamide pairs effortlessly with hyaluronic acid, zinc PCA, peptides, and retinoids—helping buffer potential irritation while supporting collagen synthesis.",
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
  },
  {
    kind: "blog",
    slug: "a-guide-to-body-scrubs-life-hacks-and-techniques",
    title: "A Guide to Body Scrubs: Life Hacks and Techniques",
    order: 5,
    data: {
      category: "SKINCARE",
      excerpt: "Each of these scrubs will not only become an integral part of your beauty routine, but will also bring you true pleasure.",
      author: "Sora Takahashi",
      authorRole: "Spa Ritual Director",
      readTime: "4 MIN READ",
      image: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=1000&q=80",
      content:
        "Always exfoliate after 3–5 minutes in warm steam so dead skin cells soften naturally. Use gentle circular strokes moving upward toward the heart to encourage microcirculation.\n\nPat dry with a soft towel—never rub—and apply a nourishing body oil or butter within 60 seconds while pores remain receptive to moisture.",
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
  },
  {
    kind: "blog",
    slug: "nourishing-hair-masks-a-review-of-the-best-products",
    title: "Nourishing Hair Masks—A Review of the Best Products",
    order: 6,
    data: {
      category: "EDUCATION",
      excerpt: "Intensive weekly treatments that restore silkiness, shine, and resilience to heat-styled hair.",
      author: "Sora Takahashi",
      authorRole: "Spa Ritual Director",
      readTime: "5 MIN READ",
      image: "https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&w=1000&q=80",
      content:
        "Fine hair thrives on weightless amino-acid masks applied strictly mid-length to ends. Coarse or color-treated hair benefits from camellia oil and biomimetic keratin.\n\nSqueeze out excess water before applying mask—saturated strands dilute active ingredients. Comb through gently with a wide-tooth comb for even distribution.",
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
  },
  {
    kind: "blog",
    slug: "hair-conditioner-how-to-use-it-properly-and-why-you-need-it",
    title: "Hair Conditioner: How to Use It Properly and Why You Need It",
    order: 7,
    data: {
      category: "EDUCATION",
      excerpt: "Let's take a closer look at all the nuances and details of this product and learn how to use it properly.",
      author: "Maya Patel",
      authorRole: "Editorial Makeup Artist",
      readTime: "3 MIN READ",
      image: "https://images.unsplash.com/photo-1608248597359-3a322bb15f8a?auto=format&fit=crop&w=1000&q=80",
      content:
        "Shampoo lifts the hair cuticle to cleanse away buildup; conditioner restores the pH balance and lays the cuticle flat again, preventing frizz and split ends.\n\nAllow conditioner to rest for two to three minutes, then finish with a brief cool rinse to maximize light reflection and natural shine.",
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
  },

  // --- Spa Services ---
  {
    kind: "service",
    slug: "spa-rituals",
    title: "SPA RITUALS",
    order: 1,
    data: {
      desc: "Immerse yourself in deep relaxation with our signature body and facial treatments using premium oils.",
      longDesc:
        "A restorative full-sensory session pairing warm botanical oil compresses, lymphatic facial sculpting, and an enzymatic hydration mask tailored to your skin barrier.",
      time: "60 MIN",
      price: "$120",
      color: "bg-[#F3EFEA]",
      image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1000&q=80",
      highlights: ["Aromatherapy welcome ritual", "Lymphatic drainage massage", "Custom hydro-recovery mask"],
    },
  },
  {
    kind: "service",
    slug: "skin-consultation",
    title: "SKIN CONSULTATION",
    order: 2,
    data: {
      desc: "A personalized deep-dive into your skin's needs, complete with a custom routine prescribed by our experts.",
      longDesc:
        "Sit down with a licensed MIVRA aesthetician for a diagnostic moisture, sensitivity, and texture review, followed by a tailored morning and evening regimen.",
      time: "30 MIN",
      price: "FREE",
      color: "bg-[#EAEFF3]",
      image: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=1000&q=80",
      highlights: ["1-on-1 diagnostic skin review", "Ingredient compatibility check", "Printed routine & sample kit"],
    },
  },
  {
    kind: "service",
    slug: "makeup-masterclass",
    title: "MAKEUP MASTERCLASS",
    order: 3,
    data: {
      desc: "Learn the secrets of flawless, natural makeup application in a one-on-one session with our artists.",
      longDesc:
        "Master effortless, luminous techniques using your exact undertone and face structure. Leave with a personalized shade chart and pro brush-work confidence.",
      time: "90 MIN",
      price: "$150",
      color: "bg-[#F3EAEB]",
      image: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1000&q=80",
      highlights: ["Undertone & shade matching", "Hands-on guided application", "$50 redeemable product credit"],
    },
  },

  // --- FAQs ---
  {
    kind: "faq",
    slug: "shipping-timeline",
    title: "How long does shipping take?",
    order: 1,
    data: {
      answer: "Standard domestic shipping takes 3–5 business days. Express options (1–2 business days) are available at checkout.",
    },
  },
  {
    kind: "faq",
    slug: "cruelty-free",
    title: "Are your products cruelty-free?",
    order: 2,
    data: {
      answer: "Yes, MIVRA is 100% cruelty-free and vegan. We never test on animals or source ingredients from suppliers who do.",
    },
  },
  {
    kind: "faq",
    slug: "international-shipping",
    title: "Do you ship internationally?",
    order: 3,
    data: {
      answer: "We currently ship to over 35 countries worldwide. Shipping rates and duties are calculated at checkout.",
    },
  },
  {
    kind: "faq",
    slug: "return-policy",
    title: "What is your return policy?",
    order: 4,
    data: {
      answer: "We accept returns of unused or gently used items within 30 days of delivery. Contact support to initiate a prepaid return label.",
    },
  },

  // --- Skin Analysis Rules ---
  {
    kind: "skin-rule",
    slug: "acne-blemishes",
    title: "Acne",
    order: 1,
    data: {
      keyword: "serum",
      advice: "Focus on lightweight, non-comedogenic balancing serums and gentle daily cleansing.",
    },
  },
  {
    kind: "skin-rule",
    slug: "dryness-flaking",
    title: "Dryness",
    order: 2,
    data: {
      keyword: "cream",
      advice: "Layer hydrating humectants on damp skin and seal with a lipid-rich barrier cream.",
    },
  },
  {
    kind: "skin-rule",
    slug: "fine-lines-aging",
    title: "Aging",
    order: 3,
    data: {
      keyword: "lifting",
      advice: "Support elasticity and firmness with peptide-rich lifting formulas and daily SPF.",
    },
  },
  {
    kind: "skin-rule",
    slug: "dullness-pigmentation",
    title: "Dullness",
    order: 4,
    data: {
      keyword: "glow",
      advice: "Restore radiance with brightening botanical actives and consistent barrier hydration.",
    },
  },

  // --- Store Locations ---
  {
    kind: "store",
    slug: "ny-soho",
    title: "MIVRA Flagship SoHo",
    order: 1,
    data: {
      city: "NEW YORK",
      country: "United States",
      address: "123 Spring Street, NY 10012",
      hours: "10:00 AM - 8:00 PM",
      phone: "+1 (212) 555-0148",
      mapUrl: "https://www.openstreetmap.org/export/embed.html?bbox=-74.006%2C40.719%2C-73.994%2C40.728&layer=mapnik&marker=40.7235%2C-74.0002",
    },
  },
  {
    kind: "store",
    slug: "la-melrose",
    title: "MIVRA Melrose",
    order: 2,
    data: {
      city: "LOS ANGELES",
      country: "United States",
      address: "8400 Melrose Ave, CA 90069",
      hours: "11:00 AM - 7:00 PM",
      phone: "+1 (310) 555-0192",
      mapUrl: "https://www.openstreetmap.org/export/embed.html?bbox=-118.381%2C34.079%2C-118.367%2C34.088&layer=mapnik&marker=34.0836%2C-118.374",
    },
  },
  {
    kind: "store",
    slug: "london-covent",
    title: "MIVRA Covent Garden",
    order: 3,
    data: {
      city: "LONDON",
      country: "United Kingdom",
      address: "15 King Street, WC2E 8HN",
      hours: "10:00 AM - 7:00 PM",
      phone: "+44 20 7946 0821",
      mapUrl: "https://www.openstreetmap.org/export/embed.html?bbox=-0.130%2C51.509%2C-0.118%2C51.515&layer=mapnik&marker=51.5117%2C-0.124",
    },
  },
  {
    kind: "store",
    slug: "paris-marais",
    title: "MIVRA Le Marais",
    order: 4,
    data: {
      city: "PARIS",
      country: "France",
      address: "42 Rue des Francs Bourgeois, 75003",
      hours: "10:30 AM - 7:30 PM",
      phone: "+33 1 42 68 55 12",
      mapUrl: "https://www.openstreetmap.org/export/embed.html?bbox=2.354%2C48.854%2C2.368%2C48.861&layer=mapnik&marker=48.8576%2C2.361",
    },
  },

  // --- Career Postings ---
  {
    kind: "job",
    slug: "senior-formulation-chemist",
    title: "Senior Formulation Chemist",
    order: 1,
    data: {
      dept: "LABORATORY",
      loc: "New York, NY",
      type: "Full-Time",
      summary: "Lead clean-beauty emulsion research and stability testing for next-generation skincare launches.",
      requirements: [
        "5+ years formulating skincare or color cosmetics",
        "Deep knowledge of botanical actives & preservation systems",
        "Experience scaling batches with GMP contract manufacturers",
      ].join("\n"),
    },
  },
  {
    kind: "job",
    slug: "art-director",
    title: "Art Director",
    order: 2,
    data: {
      dept: "DESIGN",
      loc: "Remote",
      type: "Full-Time",
      summary: "Shape MIVRA's editorial photography, campaign storytelling, and minimalist packaging systems.",
      requirements: [
        "Strong portfolio across luxury beauty, fashion, or editorial brands",
        "Proficiency with Figma, Adobe Creative Suite, and set direction",
        "Eye for calm typography, natural lighting, and digital craft",
      ].join("\n"),
    },
  },
  {
    kind: "job",
    slug: "retail-experience-manager",
    title: "Retail Experience Manager",
    order: 3,
    data: {
      dept: "SALES",
      loc: "Los Angeles, CA",
      type: "Full-Time",
      summary: "Oversee boutique hospitality, artist training, and private spa booking operations at Melrose.",
      requirements: [
        "3+ years managing luxury retail or beauty studio teams",
        "Track record growing client retention and loyalty enrollment",
        "Passion for consultative skincare education",
      ].join("\n"),
    },
  },
];

async function seedCms() {
  try {
    await connectDB();
    let created = 0;
    let skipped = 0;

    for (const entry of cmsEntries) {
      const exists = await CmsEntry.findOne({ kind: entry.kind, slug: entry.slug });
      if (!exists) {
        await CmsEntry.create({ ...entry, isPublished: true });
        created += 1;
        console.log(`Created [${entry.kind}] ${entry.title}`);
      } else {
        skipped += 1;
      }
    }

    console.log(`CMS seed complete: ${created} created, ${skipped} already existed.`);
    process.exit(0);
  } catch (err) {
    console.error("Seeding CMS failed:", err);
    process.exit(1);
  }
}

seedCms();

