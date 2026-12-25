import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, "../.env") });

import dns from "node:dns";
dns.setServers(["8.8.8.8", "8.8.4.4"]);

import mongoose from "mongoose";
import connectDB from "../config/db.js";
import { Category, SubCategory } from "../models/category.js";
import Product from "../models/product.js";

const subcategoryMap = {
  makeup: ["FACE", "EYES", "LIPS", "BROWS"],
  "face-skincare": ["SERUMS & OILS", "MOISTURIZERS", "CLEANSERS & TONERS", "MASKS & PADS"],
  "body-bath": ["BODY OILS & LOTIONS", "SHOWER GELS & SOAPS", "BATH SOAKS & SCRUBS"],
  "hair-care": ["SHAMPOO & CONDITIONER", "HAIR MASKS", "SCALP RITUALS"],
  fragrance: ["EAU DE PARFUM", "MISTS & CANDLES"],
  "wellness-sets": ["LUXURY GIFT SETS", "TRAVEL ESSENTIALS"],
};

const productsSeed = [
  // MAKEUP
  {
    name: "Highlighter Jelly for Face",
    slug: "highlighter-jelly-for-face",
    categorySlug: "makeup",
    subcategoryName: "FACE",
    description: "A weightless water-gel illuminator that delivers a glass-skin sheen with micro-pearl reflex.",
    sellingPrice: 18,
    mrpPrice: 24,
    images: [
      "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?q=80&w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?q=80&w=800&auto=format&fit=crop",
    ],
    stock: 45,
    ratings: 4.9,
    numReviews: 68,
    colors: ["#F9E4D4", "#F3D2C1", "#E5B899"],
    sizes: ["30ml"],
  },
  {
    name: "Tinted Facial Fluid SPF 30",
    slug: "tinted-facial-fluid-spf-30",
    categorySlug: "makeup",
    subcategoryName: "FACE",
    description: "Breathable skin tint enriched with squalane and hyaluronic acid for an ultra-natural dewy finish.",
    sellingPrice: 28,
    mrpPrice: 35,
    images: [
      "https://images.unsplash.com/photo-1608248597359-3a322bb15f8a?q=80&w=800&auto=format&fit=crop",
    ],
    stock: 60,
    ratings: 4.8,
    numReviews: 92,
    colors: ["#F5DEC9", "#E3BE98", "#C6966D", "#91623E"],
    sizes: ["40ml"],
  },
  {
    name: "Celestial Eyeshadow Palette",
    slug: "celestial-eyeshadow-palette",
    categorySlug: "makeup",
    subcategoryName: "EYES",
    description: "Nine buttery mattes and molten metallics inspired by twilight earth pigments.",
    sellingPrice: 36,
    mrpPrice: 45,
    images: [
      "https://images.unsplash.com/photo-1583241800698-e8ab01c85b27?q=80&w=800&auto=format&fit=crop",
    ],
    stock: 30,
    ratings: 4.9,
    numReviews: 114,
    colors: ["#D4AF37", "#8A3324", "#4A2F25"],
    sizes: ["12g"],
  },
  {
    name: "Velvet Lip Cushion Tint",
    slug: "velvet-lip-cushion-tint",
    categorySlug: "makeup",
    subcategoryName: "LIPS",
    description: "Plumping whipped lip color that blurs lip lines while nourishing with camellia oil.",
    sellingPrice: 19,
    mrpPrice: 25,
    images: [
      "https://images.unsplash.com/photo-1586495777744-4413f21062fa?q=80&w=800&auto=format&fit=crop",
    ],
    stock: 80,
    ratings: 4.7,
    numReviews: 87,
    colors: ["#A83248", "#C75D6E", "#E28B99"],
    sizes: ["4.5ml"],
  },
  {
    name: "Sculpt & Feather Brow Wax",
    slug: "sculpt-feather-brow-wax",
    categorySlug: "makeup",
    subcategoryName: "BROWS",
    description: "Clear flexible pomade that shapes and laminates brows into all-day lifted perfection.",
    sellingPrice: 16,
    mrpPrice: 20,
    images: [
      "https://images.unsplash.com/photo-1596704017254-9b121068fb31?q=80&w=800&auto=format&fit=crop",
    ],
    stock: 55,
    ratings: 4.6,
    numReviews: 43,
    colors: ["#FFFFFF"],
    sizes: ["10g"],
  },

  // FACE & SKINCARE
  {
    name: "Niacinamide & Zinc Clarifying Serum",
    slug: "niacinamide-zinc-clarifying-serum",
    categorySlug: "face-skincare",
    subcategoryName: "SERUMS & OILS",
    description: "Concentrated 10% active serum targeting pore congestion and uneven texture.",
    sellingPrice: 22,
    mrpPrice: 28,
    images: [
      "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?q=80&w=800&auto=format&fit=crop",
    ],
    stock: 75,
    ratings: 4.9,
    numReviews: 142,
    sizes: ["30ml", "50ml"],
  },
  {
    name: "Rosehip Botanical Barrier Cream",
    slug: "rosehip-botanical-barrier-cream",
    categorySlug: "face-skincare",
    subcategoryName: "MOISTURIZERS",
    description: "Intensely moisturizing cloud cream restoring depleted skin lipid barriers.",
    sellingPrice: 32,
    mrpPrice: 40,
    images: [
      "https://images.unsplash.com/photo-1556228720-195a672e8a03?q=80&w=800&auto=format&fit=crop",
    ],
    stock: 40,
    ratings: 4.8,
    numReviews: 65,
    sizes: ["50ml"],
  },
  {
    name: "Lifting Peptide Toner Pads",
    slug: "lifting-peptide-toner-pads",
    categorySlug: "face-skincare",
    subcategoryName: "MASKS & PADS",
    description: "Dual-textured cotton pads drenched in fermented rice filtrate and marine peptides.",
    sellingPrice: 21,
    mrpPrice: 26,
    images: [
      "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?q=80&w=800&auto=format&fit=crop",
    ],
    stock: 65,
    ratings: 4.9,
    numReviews: 89,
    sizes: ["60 pads"],
  },

  // BODY & BATH
  {
    name: "Gilded Body Elixir Oil",
    slug: "gilded-body-elixir-oil",
    categorySlug: "body-bath",
    subcategoryName: "BODY OILS & LOTIONS",
    description: "Shimmering dry body oil infused with marula and golden jojoba for satin limbs.",
    sellingPrice: 34,
    mrpPrice: 42,
    images: [
      "https://images.unsplash.com/photo-1608248597359-3a322bb15f8a?q=80&w=800&auto=format&fit=crop",
    ],
    stock: 50,
    ratings: 5.0,
    numReviews: 76,
    sizes: ["100ml"],
  },
  {
    name: "Bergamot & Cedarwood Shower Gel",
    slug: "bergamot-cedarwood-shower-gel",
    categorySlug: "body-bath",
    subcategoryName: "SHOWER GELS & SOAPS",
    description: "Aromatic gentle foam wash balancing natural moisture while awakening the senses.",
    sellingPrice: 17,
    mrpPrice: 22,
    images: [
      "https://images.unsplash.com/photo-1540555700478-4be289fbecef?q=80&w=800&auto=format&fit=crop",
    ],
    stock: 90,
    ratings: 4.7,
    numReviews: 54,
    sizes: ["300ml"],
  },

  // HAIR CARE
  {
    name: "Silk Protein Hair Repair Mask",
    slug: "silk-protein-hair-repair-mask",
    categorySlug: "hair-care",
    subcategoryName: "HAIR MASKS",
    description: "Weekly restorative therapy sealing split ends and restoring bounce to heat-damaged tresses.",
    sellingPrice: 26,
    mrpPrice: 32,
    images: [
      "https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?q=80&w=800&auto=format&fit=crop",
    ],
    stock: 50,
    ratings: 4.8,
    numReviews: 103,
    sizes: ["200ml"],
  },

  // FRAGRANCE
  {
    name: "Santal Mirage Eau De Parfum",
    slug: "santal-mirage-eau-de-parfum",
    categorySlug: "fragrance",
    subcategoryName: "EAU DE PARFUM",
    description: "Captivating notes of Australian sandalwood, cardamom, violet leaf, and warm amber.",
    sellingPrice: 68,
    mrpPrice: 85,
    images: [
      "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?q=80&w=800&auto=format&fit=crop",
    ],
    stock: 25,
    ratings: 5.0,
    numReviews: 48,
    sizes: ["50ml", "100ml"],
  },

  // WELLNESS SETS
  {
    name: "Evening Vanity Ritual Set",
    slug: "evening-vanity-ritual-set",
    categorySlug: "wellness-sets",
    subcategoryName: "LUXURY GIFT SETS",
    description: "A bespoke collection featuring cleansing balm, peptide serum, silk sleep eye mask, and roller.",
    sellingPrice: 78,
    mrpPrice: 95,
    images: [
      "https://images.unsplash.com/photo-1512290900672-1f48641a27e7?q=80&w=800&auto=format&fit=crop",
    ],
    stock: 20,
    ratings: 5.0,
    numReviews: 31,
    sizes: ["Complete 4-Piece Set"],
  },
];

async function seed() {
  try {
    await connectDB();

    console.log("Seeding SubCategories...");
    const subCatCache = {};

    for (const [catSlug, subNames] of Object.entries(subcategoryMap)) {
      const categoryDoc = await Category.findOne({ slug: catSlug });
      if (!categoryDoc) continue;

      for (const subName of subNames) {
        let subDoc = await SubCategory.findOne({
          name: subName,
          categoryId: categoryDoc._id,
        });

        if (!subDoc) {
          subDoc = await SubCategory.create({
            name: subName,
            categoryId: categoryDoc._id,
            isDelete: false,
          });
          console.log(`Created SubCategory: [${categoryDoc.name}] -> ${subName}`);
        }
        subCatCache[`${catSlug}:${subName}`] = subDoc._id;
      }
    }

    console.log("\nSeeding Products...");
    for (const item of productsSeed) {
      const categoryDoc = await Category.findOne({ slug: item.categorySlug });
      if (!categoryDoc) {
        console.warn(`Category not found for slug: ${item.categorySlug}`);
        continue;
      }

      const subCategoryId = subCatCache[`${item.categorySlug}:${item.subcategoryName}`];
      if (!subCategoryId) {
        console.warn(`SubCategory not found: ${item.subcategoryName}`);
        continue;
      }

      let productDoc = await Product.findOne({ slug: item.slug });

      const productPayload = {
        name: item.name,
        slug: item.slug,
        description: item.description,
        sellingPrice: item.sellingPrice,
        mrpPrice: item.mrpPrice,
        images: item.images,
        category: categoryDoc._id,
        subcategory: subCategoryId,
        stock: item.stock,
        ratings: item.ratings,
        numReviews: item.numReviews,
        colors: item.colors || [],
        sizes: item.sizes || [],
        isDelete: false,
      };

      if (!productDoc) {
        await Product.create(productPayload);
        console.log(`Created Product: ${item.name}`);
      } else {
        await Product.updateOne({ _id: productDoc._id }, productPayload);
        console.log(`Updated Product: ${item.name}`);
      }
    }

    console.log("\nAll Products and SubCategories successfully seeded!");
    process.exit(0);
  } catch (err) {
    console.error("Seeding error:", err);
    process.exit(1);
  }
}

seed();

