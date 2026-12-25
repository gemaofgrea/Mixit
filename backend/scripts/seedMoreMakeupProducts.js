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

const makeupProducts = [
  {
    name: "Perfumed Set & Ritual Pouch",
    slug: "perfumed-set-ritual-pouch",
    subcategoryName: "FACE",
    description: "Limited edition vanity set featuring travel essence, mist, and botanical balm.",
    sellingPrice: 13,
    mrpPrice: 18,
    images: [
      "https://images.unsplash.com/photo-1512290900672-1f48641a27e7?q=80&w=800&auto=format&fit=crop",
    ],
    stock: 35,
    ratings: 4.8,
    numReviews: 120,
  },
  {
    name: "Perfumed Shower Gel",
    slug: "perfumed-shower-gel",
    subcategoryName: "BODY",
    description: "Rich foaming nectar infused with white tea and sparkling neroli.",
    sellingPrice: 9,
    mrpPrice: 14,
    images: [
      "https://images.unsplash.com/photo-1540555700478-4be289fbecef?q=80&w=800&auto=format&fit=crop",
    ],
    stock: 60,
    ratings: 4.8,
    numReviews: 120,
  },
  {
    name: "Hair-Repairing Silk Mask",
    slug: "hair-repairing-silk-mask",
    subcategoryName: "HAIR",
    description: "Intense cuticle smoothing cream with camellia seed oil and biomimetic keratin.",
    sellingPrice: 6,
    mrpPrice: 10,
    images: [
      "https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?q=80&w=800&auto=format&fit=crop",
    ],
    stock: 50,
    ratings: 4.8,
    numReviews: 120,
  },
  {
    name: "Lifting Peptide Toner Pads",
    slug: "lifting-toner-pads",
    subcategoryName: "FACE",
    description: "Dual textured toning disks saturated in fermented galactomyces and copper peptides.",
    sellingPrice: 7,
    mrpPrice: 12,
    images: [
      "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?q=80&w=800&auto=format&fit=crop",
    ],
    stock: 70,
    ratings: 4.8,
    numReviews: 120,
  },
  {
    name: "Hand Cream with a Keyring",
    slug: "hand-cream-with-keyring",
    subcategoryName: "BODY",
    description: "Nourishing shea butter balm with custom solid brass vanity keyring clip.",
    sellingPrice: 5,
    mrpPrice: 8,
    images: [
      "https://images.unsplash.com/photo-1556228720-195a672e8a03?q=80&w=800&auto=format&fit=crop",
    ],
    stock: 120,
    ratings: 4.8,
    numReviews: 120,
  },
  {
    name: "Luminous Eyeshadow Palette",
    slug: "luminous-eyeshadow-palette",
    subcategoryName: "EYES",
    description: "Curated nine-shade mineral eyeshadow palette in satin, velvet, and metallic formulas.",
    sellingPrice: 12,
    mrpPrice: 18,
    images: [
      "https://images.unsplash.com/photo-1583241800698-e8ab01c85b27?q=80&w=800&auto=format&fit=crop",
    ],
    stock: 45,
    ratings: 4.8,
    numReviews: 120,
  },
  {
    name: "Serum with Niacinamide and Zinc",
    slug: "serum-niacinamide-zinc",
    subcategoryName: "FACE",
    description: "Clinical purity blemish and pore refining elixir for balanced radiant skin.",
    sellingPrice: 7,
    mrpPrice: 11,
    images: [
      "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?q=80&w=800&auto=format&fit=crop",
    ],
    stock: 85,
    ratings: 4.8,
    numReviews: 120,
  },
  {
    name: "Hydrophilic Gel-Oil Cleanser",
    slug: "hydrophilic-gel-oil-cleanser",
    subcategoryName: "FACE",
    description: "Transformative oil-to-milk cleanser dissolving waterproof makeup effortlessly.",
    sellingPrice: 8,
    mrpPrice: 12,
    images: [
      "https://images.unsplash.com/photo-1608248597359-3a322bb15f8a?q=80&w=800&auto=format&fit=crop",
    ],
    stock: 65,
    ratings: 4.8,
    numReviews: 120,
  },
  {
    name: "Hydrating Glass Lip Gloss",
    slug: "hydrating-glass-lip-gloss",
    subcategoryName: "LIPS",
    description: "High-shine non-sticky lip glaze packed with hyaluronic spheres and jojoba oil.",
    sellingPrice: 13,
    mrpPrice: 17,
    images: [
      "https://images.unsplash.com/photo-1586495777744-4413f21062fa?q=80&w=800&auto=format&fit=crop",
    ],
    stock: 90,
    ratings: 4.8,
    numReviews: 120,
  },
];

async function seedMakeup() {
  try {
    await connectDB();
    const makeupCategory = await Category.findOne({ slug: "makeup" });
    if (!makeupCategory) {
      console.error("Makeup category not found");
      process.exit(1);
    }

    for (const item of makeupProducts) {
      let subDoc = await SubCategory.findOne({
        name: item.subcategoryName,
        categoryId: makeupCategory._id,
      });

      if (!subDoc) {
        subDoc = await SubCategory.create({
          name: item.subcategoryName,
          categoryId: makeupCategory._id,
          isDelete: false,
        });
      }

      const productPayload = {
        name: item.name,
        slug: item.slug,
        description: item.description,
        sellingPrice: item.sellingPrice,
        mrpPrice: item.mrpPrice,
        images: item.images,
        category: makeupCategory._id,
        subcategory: subDoc._id,
        stock: item.stock,
        ratings: item.ratings,
        numReviews: item.numReviews,
        isDelete: false,
      };

      const existing = await Product.findOne({ slug: item.slug });
      if (existing) {
        await Product.updateOne({ _id: existing._id }, productPayload);
        console.log(`Updated: ${item.name}`);
      } else {
        await Product.create(productPayload);
        console.log(`Created: ${item.name}`);
      }
    }

    console.log("Makeup products seeded successfully!");
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

seedMakeup();

