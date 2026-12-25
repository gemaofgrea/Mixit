"use client";

import { useState, useRef, useEffect } from "react";
import dynamic from "next/dynamic";
import "react-quill-new/dist/quill.snow.css";
import apiClient from "@/api/client";
import {
  Plus,
  Search,
  Tag,
  Trash2,
  FolderPlus,
  X,
  Package,
  Layers,
  Image as ImageIcon,
  Palette,
  Ruler,
  Info,
  AlertCircle,
  DollarSign,
  Star,
  RefreshCw,
  SlidersHorizontal,
  UploadCloud,
  FileImage,
  CheckCircle2,
  ImagePlus,
  Loader2,
  Pencil
} from "lucide-react";

import { toast } from "sonner";
import { categorySchema } from "../../zod/validation";
import { createProductSchema } from "../../zod/validation";
import { Category } from "@/features/categories/types/category.types";
import { useCategories } from "@/features/categories/hooks/useCategories";
import { Product } from "@/features/products/types/product.types";
import { useProducts } from "@/features/products/hooks/useProducts";

export type { Category, Product };

// Dynamically import ReactQuill to prevent SSR hydration errors in Next.js App Router
const ReactQuill = dynamic(() => import("react-quill-new"), {
  ssr: false,
  loading: () => (
    <div className="h-44 w-full bg-zinc-50 border border-[#e4e7ec] rounded-xl flex items-center justify-center text-xs text-zinc-400 font-medium animate-pulse">
      Loading rich text editor...
    </div>
  ),
});

const quillModules = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ["bold", "italic", "underline", "strike"],
    [{ list: "ordered" }, { list: "bullet" }],
    [{ color: [] }, { background: [] }],
    ["blockquote", "code-block"],
    ["clean"],
  ],
};

interface UploadedProductImage {
  id: string;
  url: string;
  file?: File;
  name: string;
  size: string;
}

const initialCategories: Category[] = [];
const initialProducts: Product[] = [];

const PRESET_SIZES = ["15ml", "30ml", "50ml", "100ml", "200ml", "One Size", "Sample"];
const PRESET_COLORS = [
  { name: "Rose Nude", hex: "#d48f7a" },
  { name: "Crimson Velvet", hex: "#be123c" },
  { name: "Coral Glow", hex: "#fb7185" },
  { name: "Alabaster", hex: "#f0e6df" },
  { name: "Warm Honey", hex: "#e5bca8" },
  { name: "Deep Berry", hex: "#831843" },
];

function slugify(text: string) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "")
    .replace(/--+/g, "-");
}

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(0)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

function stripHtmlTags(html: string) {
  return html.replace(/<(.|\n)*?>/g, "").trim();
}

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
};



export default function ProductsPage() {
  const {
    categories,
    createCategory: createCategoryApi,
    updateCategory: updateCategoryApi,
    deleteCategory: deleteCategoryApi,
    isLoading: isCategoriesLoading,
  } = useCategories({ initialCategories });

  const {
    products,
    createProduct: createProductApi,
    updateProduct: updateProductApi,
    deleteProduct: deleteProductApi,
    isLoading: isProductsLoading,
  } = useProducts({ initialProducts });

  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");

  // Modals state
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [isAddCategoryOpen, setIsAddCategoryOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);

  // Active form tab in Product Modal
  const [activeProductTab, setActiveProductTab] = useState<"general" | "pricing" | "media" | "variants">("general");

  // ==========================================
  // Category Form State (Schema: name, slug, description, img_url)
  // ==========================================
  const [newCatName, setNewCatName] = useState("");
  const [newCatSlug, setNewCatSlug] = useState("");
  const [newCatDesc, setNewCatDesc] = useState("");
  const [newCatImgUrl, setNewCatImgUrl] = useState("");
  const [catImageFile, setCatImageFile] = useState<File | null>(null);
  const [catImageFileName, setCatImageFileName] = useState("");
  const [catImageFileSize, setCatImageFileSize] = useState("");
  const [isCatSlugManual, setIsCatSlugManual] = useState(false);
  const [isCatDragOver, setIsCatDragOver] = useState(false);
  const [isCatSubmitting, setIsCatSubmitting] = useState(false);
  const catFileInputRef = useRef<HTMLInputElement | null>(null);

  // ==========================================
  // Product Form State (Schema: name, slug, category, description, price, stock, images[], colors[], sizes[])
  // ==========================================
  const [newProdName, setNewProdName] = useState("");
  const [newProdSlug, setNewProdSlug] = useState("");
  const [isProdSlugManual, setIsProdSlugManual] = useState(false);
  const [newProdCat, setNewProdCat] = useState("");
  const [newProdSubCat, setNewProdSubCat] = useState("");
  const [subCategories, setSubCategories] = useState<Array<{ _id: string; name: string }>>([]);
  const [newSubCatName, setNewSubCatName] = useState("");
  const [newProdDesc, setNewProdDesc] = useState("<p>Formulated with cold-pressed botanicals and clean actives for high-performance daily care.</p>");
  const [newProdPrice, setNewProdPrice] = useState("");
  const [newProdMrp, setNewProdMrp] = useState("");
  const [newProdStock, setNewProdStock] = useState("");
  const [newProdFsn, setNewProdFsn] = useState("");

  // Sync default category when live categories arrive
  useEffect(() => {
    if (!newProdCat && categories.length > 0) {
      setNewProdCat(categories[0].name);
    }
  }, [categories, newProdCat]);

  // Load subcategories when selected product category changes
  useEffect(() => {
    const matchedCat = categories.find((c) => c.name === newProdCat || c.id === newProdCat || c._id === newProdCat);
    const catId = matchedCat?._id || matchedCat?.id;
    if (!catId) {
      setSubCategories([]);
      return;
    }
    let active = true;
    apiClient
      .get<{ data?: Array<{ _id: string; name: string }> }>(`/product/subcategory/${catId}`)
      .then((res) => {
        if (!active) return;
        const list = res.data?.data || [];
        setSubCategories(list);
        if (list.length > 0 && !list.some((s) => s._id === newProdSubCat)) {
          setNewProdSubCat(list[0]._id);
        }
      })
      .catch(() => {
        if (active) setSubCategories([]);
      });
    return () => {
      active = false;
    };
  }, [newProdCat, categories]);

  const handleAddSubCategory = async () => {
    const name = newSubCatName.trim();
    const matchedCat = categories.find((c) => c.name === newProdCat || c.id === newProdCat || c._id === newProdCat);
    const catId = matchedCat?._id || matchedCat?.id;
    if (!name || !catId) return;
    try {
      const res = await apiClient.post<{ data?: { _id: string; name: string } }>("/product/subcategory", {
        name,
        categoryId: catId,
      });
      if (res.data?.data) {
        setSubCategories((prev) => [...prev, res.data.data!]);
        setNewProdSubCat(res.data.data._id);
        setNewSubCatName("");
        toast.success(`Subcategory "${name}" added`);
      }
    } catch (err: any) {
      toast.error(err.message || "Could not create subcategory");
    }
  };

  const handleDeleteCategory = async (cat: Category) => {
    const targetId = cat._id || cat.id;
    if (!targetId) return;
    try {
      await deleteCategoryApi(targetId);
      if (selectedCategory === cat.name) setSelectedCategory("All");
      toast.success(`Deleted category "${cat.name}"`);
    } catch (err: any) {
      toast.error(err.message || "Failed to delete category");
    }
  };

  // Media (images: [String] - uploaded from computer, at least 1 required)
  const [prodUploadedImages, setProdUploadedImages] = useState<UploadedProductImage[]>([]);
  const [isProdDragOver, setIsProdDragOver] = useState(false);
  const prodFileInputRef = useRef<HTMLInputElement | null>(null);

  // Variants (colors: [String], sizes: [String])
  const [newProdColors, setNewProdColors] = useState<string[]>(["#d48f7a", "#f0e6df"]);
  const [colorInputName, setColorInputName] = useState("");
  const [colorPickerHex, setColorPickerHex] = useState("#d48f7a");

  const [newProdSizes, setNewProdSizes] = useState<string[]>(["30ml", "50ml"]);
  const [sizeInputText, setSizeInputText] = useState("");

  const [validationError, setValidationError] = useState<string | null>(null);

  // Handle Category Name Change with auto-slug
  const handleCatNameChange = (val: string) => {
    setNewCatName(val);
    if (!isCatSlugManual) {
      setNewCatSlug(slugify(val));
    }
  };

  // Handle Category Image File Selection from Computer
  const handleCatFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processCatFile(file);
    }
  };

  const processCatFile = async (file: File) => {
    setCatImageFile(file);
    setCatImageFileName(file.name);
    setCatImageFileSize(formatFileSize(file.size));
    try {
      const base64 = await fileToBase64(file);
      setNewCatImgUrl(base64);
    } catch {
      toast.error("Failed to read image file");
    }
  };

  const handleCatDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsCatDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) {
      processCatFile(file);
    }
  };

  const handleRemoveCatImage = () => {
    setCatImageFile(null);
    setCatImageFileName("");
    setCatImageFileSize("");
    setNewCatImgUrl("");
    if (catFileInputRef.current) {
      catFileInputRef.current.value = "";
    }
  };

  // Handle Product Name Change with auto-slug
  const handleProdNameChange = (val: string) => {
    setNewProdName(val);
    if (!isProdSlugManual) {
      setNewProdSlug(slugify(val));
    }
  };

  // Handle Product Images Selection from Computer (Multiple files)
  const handleProdFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processProdFiles(Array.from(files));
    }
  };

  const processProdFiles = async (files: File[]) => {
    const validFiles = files.filter((file) => file.type.startsWith("image/"));
    try {
      const newItems: UploadedProductImage[] = await Promise.all(
        validFiles.map(async (file, i) => {
          const base64 = await fileToBase64(file);
          return {
            id: `img-${Date.now()}-${i}-${Math.random().toString(36).substr(2, 4)}`,
            url: base64,
            file,
            name: file.name,
            size: formatFileSize(file.size),
          };
        })
      );
      setProdUploadedImages((prev) => [...prev, ...newItems]);
    } catch {
      toast.error("Failed to read one or more product images");
    }
  };

  const handleProdDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsProdDragOver(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      processProdFiles(files);
    }
  };

  const handleRemoveProdImage = (index: number) => {
    setProdUploadedImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSetCoverImage = (index: number) => {
    if (index === 0) return;
    setProdUploadedImages((prev) => {
      const selected = prev[index];
      const others = prev.filter((_, i) => i !== index);
      return [selected, ...others];
    });
  };

  // Add Color to Product
  const handleAddColor = (hexOrName?: string) => {
    const val = (hexOrName || colorInputName || colorPickerHex).trim();
    if (!val) return;
    if (!newProdColors.includes(val)) {
      setNewProdColors([...newProdColors, val]);
    }
    setColorInputName("");
  };

  const handleRemoveColor = (colorToRemove: string) => {
    setNewProdColors(newProdColors.filter((c) => c !== colorToRemove));
  };

  // Add Size to Product
  const handleAddSize = (sizeToAdd?: string) => {
    const val = (sizeToAdd || sizeInputText).trim();
    if (!val) return;
    if (!newProdSizes.includes(val)) {
      setNewProdSizes([...newProdSizes, val]);
    }
    setSizeInputText("");
  };

  const handleRemoveSize = (sizeToRemove: string) => {
    setNewProdSizes(newProdSizes.filter((s) => s !== sizeToRemove));
  };

  const handleOpenAddCategory = () => {
    setEditingCategoryId(null);
    setNewCatName("");
    setNewCatSlug("");
    setNewCatDesc("");
    handleRemoveCatImage();
    setIsCatSlugManual(false);
    setValidationError(null);
    setIsAddCategoryOpen(true);
  };

  const handleOpenEditCategory = (cat: Category) => {
    setEditingCategoryId(cat.id || (cat as any)._id);
    setNewCatName(cat.name || "");
    setNewCatSlug(cat.slug || "");
    setIsCatSlugManual(true);
    setNewCatDesc(cat.description || "");
    setNewCatImgUrl(cat.img_url || "");
    setCatImageFile(null);
    setCatImageFileName(cat.name ? `${cat.name}-banner` : "");
    setCatImageFileSize("Current image");
    setValidationError(null);
    setIsAddCategoryOpen(true);
  };

  const handleOpenAddProduct = () => {
    setEditingProductId(null);
    setNewProdName("");
    setNewProdSlug("");
    setIsProdSlugManual(false);
    setNewProdPrice("");
    setNewProdMrp("");
    setNewProdCat(categories[0]?.name || "Skincare");
    setNewProdStock("");
    setNewProdDesc("<p>Formulated with cold-pressed botanicals and clean actives for high-performance daily care.</p>");
    setNewProdFsn("");
    setProdUploadedImages([]);
    setNewProdColors(["#d48f7a"]);
    setNewProdSizes(["30ml", "50ml"]);
    setValidationError(null);
    setActiveProductTab("general");
    setIsAddProductOpen(true);
  };

  const handleOpenEditProduct = (prod: Product) => {
    setEditingProductId(prod.id || (prod as any)._id);
    setNewProdName(prod.name || "");
    setNewProdSlug(prod.slug || "");
    setIsProdSlugManual(true);
    setNewProdPrice(prod.price != null ? prod.price.toString() : "");
    setNewProdMrp(prod.mrp != null ? prod.mrp.toString() : "");
    setNewProdCat(prod.category || categories[0]?.name || "");
    const existingSub = (prod as any).subcategory;
    setNewProdSubCat(typeof existingSub === "object" && existingSub ? existingSub._id : existingSub || "");
    setNewProdStock(prod.stock != null ? prod.stock.toString() : "0");
    setNewProdDesc(prod.description || "");
    setNewProdFsn(prod.fsn || "");
    setNewProdColors(prod.colors && prod.colors.length > 0 ? prod.colors : ["#d48f7a"]);
    setNewProdSizes(prod.sizes && prod.sizes.length > 0 ? prod.sizes : ["30ml"]);

    const existingImages: UploadedProductImage[] = (prod.images || []).map((url, i) => ({
      id: `existing-img-${i}-${Date.now()}`,
      url,
      name: `Photo ${i + 1}`,
      size: "Cloudinary",
    }));
    setProdUploadedImages(existingImages);
    setValidationError(null);
    setActiveProductTab("general");
    setIsAddProductOpen(true);
  };

  // Handle Category Creation with Zod Validation & Feature Hook
  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();

    let uploadedImgPayload = newCatImgUrl.trim();
    if (catImageFile) {
      try {
        uploadedImgPayload = await fileToBase64(catImageFile);
      } catch (err) {
        toast.error("Failed to read image file");
        return;
      }
    }

    if (uploadedImgPayload.startsWith("blob:")) {
      toast.error("Browser blob URL detected. Please re-select the image from your computer.");
      return;
    }

    const createdSlug = newCatSlug.trim() || slugify(newCatName);
    const candidateData = {
      name: newCatName.trim(),
      slug: createdSlug,
      description: newCatDesc.trim() || `${newCatName.trim()} collection items`,
      img_url: uploadedImgPayload,
    };

    // 1. Client-side Zod validation
    const validationResult = categorySchema.safeParse(candidateData);
    if (!validationResult.success) {
      const errorMsg = validationResult.error.issues[0]?.message || "Validation failed";
      setValidationError(errorMsg);
      toast.error(errorMsg);
      return;
    }

    try {
      setIsCatSubmitting(true);
      setValidationError(null);

      if (editingCategoryId) {
        await updateCategoryApi(editingCategoryId, validationResult.data);
        toast.success("Category updated successfully!");
      } else {
        await createCategoryApi(validationResult.data);
        toast.success("Category created successfully!");
      }

      setIsAddCategoryOpen(false);
      setEditingCategoryId(null);

      // Reset Form State
      setNewCatName("");
      setNewCatSlug("");
      setNewCatDesc("");
      handleRemoveCatImage();
      setIsCatSlugManual(false);
      setValidationError(null);
    } catch (err: any) {
      const message = err.message || "Failed to save category";
      setValidationError(message);
      toast.error(message);
    } finally {
      setIsCatSubmitting(false);
    }
  };

  const [isProdSubmitting, setIsProdSubmitting] = useState(false);

  // Handle Product Creation with Zod Validation & Feature Hook
  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();

    let imageUrls: string[] = [];
    try {
      imageUrls = await Promise.all(
        prodUploadedImages.map(async (img) => {
          if (img.file) {
            return await fileToBase64(img.file);
          }
          if (img.url.startsWith("blob:")) {
            throw new Error("A temporary blob URL was found. Please re-select product images.");
          }
          return img.url;
        })
      );
    } catch (err: any) {
      toast.error(err.message || "Failed to read product image files");
      return;
    }

    const validationResult = createProductSchema.safeParse({
      name: newProdName.trim(),
      slug: newProdSlug.trim() || slugify(newProdName),
      description: newProdDesc.trim(),
      sellingPrice: newProdPrice,
      mrpPrice: newProdMrp,
      category: newProdCat,
      stock: newProdStock,
      images: imageUrls,
      colors: newProdColors,
      sizes: newProdSizes,
    });

    if (!validationResult.success) {
      const errorMsg = validationResult.error.issues[0]?.message || "Validation Failed";
      setValidationError(errorMsg);
      toast.error(errorMsg);
      return;
    }

    try {
      setIsProdSubmitting(true);
      setValidationError(null);

      const productPayload = {
        name: validationResult.data.name,
        slug: validationResult.data.slug || slugify(validationResult.data.name),
        description: validationResult.data.description,
        sellingPrice: validationResult.data.sellingPrice,
        mrpPrice: validationResult.data.mrpPrice,
        category: validationResult.data.category,
        subcategory: newProdSubCat || undefined,
        stock: validationResult.data.stock,
        images: validationResult.data.images,
        colors: validationResult.data.colors,
        sizes: validationResult.data.sizes,
        fsn: newProdFsn.trim() || undefined,
      };

      if (editingProductId) {
        await updateProductApi(editingProductId, productPayload);
        toast.success("Product Updated Successfully");
      } else {
        await createProductApi(productPayload);
        toast.success("Product Created Successfully");
      }

      setIsAddProductOpen(false);
      setEditingProductId(null);

      // Reset Form State
      setNewProdName("");
      setNewProdSlug("");
      setIsProdSlugManual(false);
      setNewProdPrice("");
      setNewProdMrp("");
      setNewProdCat(categories[0]?.name || "Skincare");
      setNewProdStock("");
      setNewProdDesc("<p>Formulated with cold-pressed botanicals and clean actives for high-performance daily care.</p>");
      setNewProdFsn("");
      setProdUploadedImages([]);
      setNewProdColors(["#d48f7a"]);
      setNewProdSizes(["30ml", "50ml"]);
      setValidationError(null);
      setActiveProductTab("general");
    } catch (error: any) {
      const message = error.message || (editingProductId ? "Product Update Failed" : "Product Creation Failed");
      toast.error(message);
      setValidationError(message);
    } finally {
      setIsProdSubmitting(false);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    try {
      await deleteProductApi(productId);
      toast.success("Product deleted successfully");
    } catch (err: any) {
      toast.error(err.message || "Failed to delete product");
    }
  };

  const filteredProducts = products.filter((prod) => {
    const matchesCat = selectedCategory === "All" || prod.category === selectedCategory;
    const matchesSearch =
      prod.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prod.slug.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prod.id.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="space-y-8 pb-16 font-sans">
      {/* Custom Styles for ReactQuill */}
      <style jsx global>{`
        .quill-wrapper .ql-toolbar.ql-snow {
          border: none !important;
          border-bottom: 1px solid #e4e7ec !important;
          background-color: #fafafa;
          border-top-left-radius: 0.75rem;
          border-top-right-radius: 0.75rem;
          padding: 8px 12px;
        }
        .quill-wrapper .ql-container.ql-snow {
          border: none !important;
          font-family: inherit;
          font-size: 0.875rem;
          min-height: 140px;
          border-bottom-left-radius: 0.75rem;
          border-bottom-right-radius: 0.75rem;
        }
        .quill-wrapper .ql-editor {
          min-height: 140px;
          color: #1f2120;
          line-height: 1.6;
        }
        .quill-wrapper .ql-editor.ql-blank::before {
          color: #a1a1aa;
          font-style: normal;
          font-size: 0.8125rem;
        }
      `}</style>

      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-3xl font-black text-[#1f2120] tracking-tight">Catalog & Inventory</h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-[#d4ff59]/60 text-[#1f2120] border border-[#bceb3b]">
              Rich-Text Enabled
            </span>
          </div>
          <p className="text-sm font-medium text-zinc-500 mt-1">
            Upload images from your computer, compose rich descriptions with ReactQuill, and manage variants and stock.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Add Category Trigger */}
          <button
            onClick={handleOpenAddCategory}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-[#e4e7ec] text-[#1f2120] rounded-xl text-sm font-bold shadow-xs hover:bg-zinc-50 hover:border-zinc-300 transition-all cursor-pointer"
          >
            <FolderPlus className="w-4 h-4 text-zinc-600" />
            <span>Add Category</span>
          </button>

          {/* Add Product Trigger */}
          <button
            onClick={handleOpenAddProduct}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#d4ff59] text-[#1f2120] rounded-xl text-sm font-black shadow-sm hover:bg-[#c3f542] hover:shadow-md transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      {/* Category Pills & Visual Shelf */}
      <div className="bg-white rounded-2xl p-6 border border-[#e4e7ec] shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#1f2120]" />
            <h3 className="text-sm font-extrabold text-[#1f2120] uppercase tracking-wider">Storefront Categories</h3>
          </div>
          <span className="text-xs font-semibold text-zinc-400 bg-zinc-100 px-2.5 py-1 rounded-full">
            {categories.length} Categories Active
          </span>
        </div>

        <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-1">
          <button
            onClick={() => setSelectedCategory("All")}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2.5 cursor-pointer ${selectedCategory === "All"
              ? "bg-[#1f2120] text-[#d4ff59] shadow-sm ring-2 ring-[#1f2120]"
              : "bg-zinc-50 text-zinc-700 hover:bg-zinc-100 border border-[#e4e7ec]"
              }`}
          >
            <Package className="w-4 h-4" />
            <span>All Products ({products.length})</span>
          </button>

          {categories.map((cat) => (
            <div
              key={cat.id}
              className={`group px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2.5 ${selectedCategory === cat.name
                ? "bg-[#d4ff59] text-[#1f2120] shadow-sm ring-2 ring-[#1f2120]/10"
                : "bg-white text-zinc-700 hover:bg-zinc-50 border border-[#e4e7ec]"
                }`}
            >
              {/* Category Thumbnail Avatar */}
              <div
                onClick={() => setSelectedCategory(cat.name)}
                className="w-5 h-5 rounded-md bg-cover bg-center border border-black/10 shrink-0 cursor-pointer"
                style={{ backgroundImage: `url('${cat.img_url}')` }}
              />
              <span
                onClick={() => setSelectedCategory(cat.name)}
                className="cursor-pointer"
              >
                {cat.name}
              </span>
              <span
                className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${selectedCategory === cat.name ? "bg-[#1f2120] text-[#d4ff59]" : "bg-zinc-100 text-zinc-500"
                  }`}
              >
                /{cat.slug}
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpenEditCategory(cat);
                }}
                className="opacity-0 group-hover:opacity-100 p-1 hover:bg-black/10 rounded transition-opacity cursor-pointer text-zinc-600"
                title="Edit Category"
              >
                <Pencil className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDeleteCategory(cat);
                }}
                className="opacity-0 group-hover:opacity-100 p-1 hover:bg-rose-100 rounded transition-opacity cursor-pointer text-rose-600"
                title="Delete Category"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Main Products Table Container */}
      <div className="bg-white rounded-2xl border border-[#e4e7ec] shadow-xs overflow-hidden">
        {/* Search & Filter Bar */}
        <div className="border-b border-[#e4e7ec] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-zinc-50/50">
          <div className="relative w-full sm:w-96">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 w-4 h-4" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, slug, or ID..."
              className="w-full bg-white border border-[#e4e7ec] rounded-xl pl-10 pr-4 py-2.5 text-sm text-[#1f2120] placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#1f2120]/20 focus:border-[#1f2120] transition-all"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-zinc-500">
              Showing <span className="text-[#1f2120]">{filteredProducts.length}</span> of {products.length} products
            </span>
          </div>
        </div>

        {/* Products Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-50 text-zinc-500 text-[11px] font-black uppercase tracking-wider border-b border-[#e4e7ec]">
                <th className="px-6 py-4">Product & Slug</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Price & MRP</th>
                <th className="px-6 py-4">Variants (Colors & Sizes)</th>
                <th className="px-6 py-4">Stock & Status</th>
                <th className="px-6 py-4">Ratings</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e4e7ec] text-sm">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-zinc-400 font-medium">
                    <Package className="w-8 h-8 mx-auto mb-2 text-zinc-300" />
                    No products found matching your search.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((prod) => {
                  const discountPct = Math.round(((prod.mrp - prod.price) / prod.mrp) * 100);
                  const coverImage = prod.images[0] || "";
                  return (
                    <tr key={prod.id} className="hover:bg-zinc-50/70 transition-colors group">
                      {/* Product & Slug */}
                      <td className="px-6 py-4.5">
                        <div className="flex items-center gap-3.5">
                          <div className="relative w-13 h-13 rounded-xl bg-zinc-100 overflow-hidden border border-[#e4e7ec] shrink-0">
                            {coverImage ? (
                              <img src={coverImage} alt={prod.name} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-zinc-300">
                                <FileImage className="w-6 h-6" />
                              </div>
                            )}
                            {prod.images.length > 1 && (
                              <span className="absolute bottom-1 right-1 bg-black/70 text-white text-[9px] font-black px-1 rounded backdrop-blur-xs">
                                +{prod.images.length - 1}
                              </span>
                            )}
                          </div>
                          <div>
                            <span className="text-[10px] font-mono text-zinc-400">/{prod.slug}</span>
                            <p className="font-bold text-[#1f2120] text-sm mt-0.5 leading-snug">{prod.name}</p>
                            <span className="text-[10px] font-mono text-zinc-400">{prod.fsn || prod.id}</span>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="px-6 py-4.5">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-zinc-100 text-zinc-700">
                          <Tag className="w-3 h-3 text-zinc-400" />
                          {prod.category}
                        </span>
                      </td>

                      {/* Price & MRP */}
                      <td className="px-6 py-4.5">
                        <div className="flex items-baseline gap-2">
                          <span className="font-black text-[#1f2120] text-base">${prod.price.toFixed(2)}</span>
                          {prod.mrp > prod.price && (
                            <span className="text-xs text-zinc-400 line-through">${prod.mrp.toFixed(2)}</span>
                          )}
                        </div>
                        {discountPct > 0 && (
                          <span className="text-[10px] font-extrabold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded mt-0.5 inline-block">
                            {discountPct}% OFF
                          </span>
                        )}
                      </td>

                      {/* Variants: Colors & Sizes */}
                      <td className="px-6 py-4.5">
                        <div className="space-y-1.5">
                          {/* Colors Swatches */}
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {prod.colors && prod.colors.length > 0 ? (
                              prod.colors.map((c, i) => (
                                <span
                                  key={i}
                                  title={c}
                                  className="w-4 h-4 rounded-full border border-black/20 shadow-xs shrink-0"
                                  style={{ backgroundColor: c.startsWith("#") ? c : "#d48f7a" }}
                                />
                              ))
                            ) : (
                              <span className="text-[11px] text-zinc-400 italic">None</span>
                            )}
                          </div>
                          {/* Sizes Badges */}
                          <div className="flex items-center gap-1 flex-wrap">
                            {prod.sizes && prod.sizes.length > 0 ? (
                              prod.sizes.map((s, i) => (
                                <span
                                  key={i}
                                  className="text-[10px] font-mono font-bold bg-zinc-100 text-zinc-600 px-1.5 py-0.2 rounded"
                                >
                                  {s}
                                </span>
                              ))
                            ) : (
                              <span className="text-[11px] text-zinc-400 italic">Standard</span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Stock & Status */}
                      <td className="px-6 py-4.5">
                        <div className="space-y-1">
                          <p className="font-bold text-zinc-700 text-xs">{prod.stock} in stock</p>
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-black ${prod.status === "In Stock"
                              ? "bg-emerald-50 text-emerald-700"
                              : prod.status === "Low Stock"
                                ? "bg-amber-50 text-amber-700"
                                : "bg-rose-50 text-rose-700"
                              }`}
                          >
                            {prod.status}
                          </span>
                        </div>
                      </td>

                      {/* Ratings */}
                      <td className="px-6 py-4.5">
                        <div className="flex items-center gap-1">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          <span className="font-bold text-xs text-zinc-800">{prod.ratings || 5.0}</span>
                          <span className="text-[10px] text-zinc-400 font-medium">({prod.numReviews || 0})</span>
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenEditProduct(prod)}
                            className="p-2 rounded-lg text-zinc-400 hover:text-[#1f2120] hover:bg-zinc-100 transition-colors cursor-pointer"
                            title="Edit Product"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(prod.id)}
                            className="p-2 rounded-lg text-zinc-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                            title="Delete Product"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* ADD CATEGORY MODAL - Computer File Selection Upload                       */}
      {/* ========================================================================= */}
      {isAddCategoryOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-xl w-full border border-[#e4e7ec] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-5 border-b border-[#e4e7ec] bg-[#1f2120] text-white">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#d4ff59]/20 flex items-center justify-center text-[#d4ff59]">
                  <FolderPlus className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-black text-white">
                      {editingCategoryId ? "Edit Category" : "Add New Category"}
                    </h3>
                    <span className="text-[10px] font-mono bg-[#d4ff59] text-[#1f2120] font-black px-1.5 py-0.2 rounded">
                      CategorySchema
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    {editingCategoryId ? "Update category image from your computer & configure slug" : "Upload category image from your computer & configure slug"}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsAddCategoryOpen(false)}
                className="text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Validation Alert */}
            {validationError && (
              <div className="mx-6 mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{validationError}</span>
              </div>
            )}

            <form onSubmit={handleCreateCategory} className="p-6 space-y-4">
              {/* Category Name & Slug */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-black text-[#1f2120] uppercase tracking-wider mb-1.5">
                    Category Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={newCatName}
                    onChange={(e) => handleCatNameChange(e.target.value)}
                    placeholder="e.g. Hair Treatments"
                    className="w-full bg-zinc-50 border border-[#e4e7ec] rounded-xl px-3.5 py-2.5 text-sm text-[#1f2120] placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#1f2120]/20 focus:border-[#1f2120]"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-black text-[#1f2120] uppercase tracking-wider">
                      URL Slug <span className="text-rose-500">*</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setIsCatSlugManual(false);
                        setNewCatSlug(slugify(newCatName));
                      }}
                      className="text-[10px] text-zinc-500 hover:text-[#1f2120] font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className="w-2.5 h-2.5" /> Auto-sync
                    </button>
                  </div>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-mono text-zinc-400">/</span>
                    <input
                      type="text"
                      required
                      value={newCatSlug}
                      onChange={(e) => {
                        setIsCatSlugManual(true);
                        setNewCatSlug(e.target.value);
                      }}
                      placeholder="hair-treatments"
                      className="w-full bg-zinc-50 border border-[#e4e7ec] rounded-xl pl-6 pr-3.5 py-2.5 text-sm font-mono text-[#1f2120] placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#1f2120]/20 focus:border-[#1f2120]"
                    />
                  </div>
                </div>
              </div>

              {/* Category Image: Select From Computer */}
              <div>
                <label className="block text-xs font-black text-[#1f2120] uppercase tracking-wider mb-1.5">
                  Category Image (<code className="lowercase font-mono">img_url</code> file upload) <span className="text-rose-500">*</span>
                </label>

                {/* Hidden Native File Input */}
                <input
                  type="file"
                  ref={catFileInputRef}
                  accept="image/png, image/jpeg, image/webp, image/svg+xml"
                  onChange={handleCatFileChange}
                  className="hidden"
                />

                {!newCatImgUrl ? (
                  /* Drag & Drop Upload Zone */
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsCatDragOver(true);
                    }}
                    onDragLeave={() => setIsCatDragOver(false)}
                    onDrop={handleCatDrop}
                    onClick={() => catFileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${isCatDragOver
                      ? "border-[#1f2120] bg-[#d4ff59]/10 scale-[1.01]"
                      : "border-zinc-300 hover:border-[#1f2120] bg-zinc-50/70 hover:bg-zinc-100/70"
                      }`}
                  >
                    <div className="w-12 h-12 rounded-2xl bg-white shadow-xs border border-zinc-200 flex items-center justify-center mx-auto mb-3 text-[#1f2120]">
                      <UploadCloud className="w-6 h-6 stroke-[2.2]" />
                    </div>
                    <p className="text-sm font-bold text-[#1f2120]">
                      Click to choose image from computer
                    </p>
                    <p className="text-xs text-zinc-500 mt-1">or drag & drop your image file here</p>
                    <span className="inline-block mt-3 px-3 py-1 bg-white border border-zinc-200 rounded-lg text-[10px] font-black uppercase tracking-wider text-zinc-500">
                      PNG, JPG, WEBP up to 10MB
                    </span>
                  </div>
                ) : (
                  /* Uploaded File Selected State */
                  <div className="p-3.5 bg-zinc-50 rounded-2xl border border-zinc-200 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-14 h-14 rounded-xl bg-cover bg-center shrink-0 border border-zinc-300 shadow-xs"
                        style={{ backgroundImage: `url('${newCatImgUrl}')` }}
                      />
                      <div>
                        <div className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <p className="text-xs font-bold text-[#1f2120] truncate max-w-xs">
                            {catImageFileName || "Uploaded Category Banner"}
                          </p>
                        </div>
                        <span className="text-[11px] font-mono text-zinc-400">
                          {catImageFileSize || "Local file selected"}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => catFileInputRef.current?.click()}
                        className="px-3 py-1.5 bg-white border border-zinc-200 hover:border-zinc-300 text-xs font-bold text-[#1f2120] rounded-xl transition-colors cursor-pointer"
                      >
                        Change Image
                      </button>
                      <button
                        type="button"
                        onClick={handleRemoveCatImage}
                        className="p-1.5 text-zinc-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                        title="Remove image"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Description (CategorySchema: description) */}
              <div>
                <label className="block text-xs font-black text-[#1f2120] uppercase tracking-wider mb-1.5">
                  Category Description
                </label>
                <textarea
                  rows={2}
                  value={newCatDesc}
                  onChange={(e) => setNewCatDesc(e.target.value)}
                  placeholder="Targeted formulations for restorative scalp health and silky lengths..."
                  className="w-full bg-zinc-50 border border-[#e4e7ec] rounded-xl px-3.5 py-2 text-xs text-[#1f2120] placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#1f2120]/20 focus:border-[#1f2120]"
                ></textarea>
              </div>

              {/* Live Preview Card */}
              <div className="p-3.5 rounded-xl border border-zinc-200 bg-zinc-50 space-y-2">
                <span className="text-[10px] font-black uppercase text-zinc-400 tracking-wider">
                  Live Storefront Category Card Preview
                </span>
                <div className="flex items-center gap-3.5 p-2 bg-white rounded-lg border border-zinc-200 shadow-xs">
                  <div
                    className="w-12 h-12 rounded-lg bg-zinc-100 bg-cover bg-center shrink-0 border border-zinc-200"
                    style={{
                      backgroundImage: newCatImgUrl ? `url('${newCatImgUrl}')` : undefined,
                    }}
                  >
                    {!newCatImgUrl && (
                      <div className="w-full h-full flex items-center justify-center text-zinc-300">
                        <ImageIcon className="w-5 h-5" />
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="font-black text-sm text-[#1f2120]">{newCatName || "Category Title"}</p>
                    <p className="text-[11px] font-mono text-zinc-400">/{newCatSlug || "category-slug"}</p>
                    <p className="text-[10px] text-zinc-500 line-clamp-1">{newCatDesc || "No description provided"}</p>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="pt-3 flex items-center justify-end gap-3 border-t border-[#e4e7ec]">
                <button
                  type="button"
                  onClick={() => setIsAddCategoryOpen(false)}
                  className="px-4 py-2.5 bg-zinc-100 text-zinc-700 text-xs font-bold rounded-xl hover:bg-zinc-200 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCatSubmitting}
                  className="px-5 py-2.5 bg-[#d4ff59] text-[#1f2120] text-xs font-black rounded-xl hover:bg-[#c3f542] shadow-xs transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {isCatSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{isCatSubmitting ? "Saving Category..." : (editingCategoryId ? "Update Category" : "Save Category")}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ADD PRODUCT MODAL (ReactQuill Integrated)                                 */}
      {/* ========================================================================= */}
      {isAddProductOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-4xl w-full border border-[#e4e7ec] shadow-2xl overflow-hidden my-6 animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-5 border-b border-[#e4e7ec] bg-[#1f2120] text-white">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#d4ff59]/20 flex items-center justify-center text-[#d4ff59]">
                  <Package className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-black text-white">
                      {editingProductId ? "Edit Product Listing" : "Create New Product Listing"}
                    </h3>
                    <span className="text-[10px] font-mono bg-[#d4ff59] text-[#1f2120] font-black px-1.5 py-0.2 rounded">
                      ProductSchema
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Select product photos from your computer, compose rich descriptions with ReactQuill, and configure variants
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsAddProductOpen(false)}
                className="text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Validation Banner */}
            {validationError && (
              <div className="mx-6 mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{validationError}</span>
              </div>
            )}

            {/* Step Navigation Tabs */}
            <div className="flex items-center border-b border-[#e4e7ec] px-6 bg-zinc-50/70 overflow-x-auto">
              <button
                type="button"
                onClick={() => setActiveProductTab("general")}
                className={`py-3 px-4 text-xs font-extrabold border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 ${activeProductTab === "general"
                  ? "border-[#1f2120] text-[#1f2120]"
                  : "border-transparent text-zinc-500 hover:text-zinc-800"
                  }`}
              >
                <Info className="w-3.5 h-3.5" />
                <span>1. General Information</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveProductTab("pricing")}
                className={`py-3 px-4 text-xs font-extrabold border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 ${activeProductTab === "pricing"
                  ? "border-[#1f2120] text-[#1f2120]"
                  : "border-transparent text-zinc-500 hover:text-zinc-800"
                  }`}
              >
                <DollarSign className="w-3.5 h-3.5" />
                <span>2. Pricing & Stock</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveProductTab("media")}
                className={`py-3 px-4 text-xs font-extrabold border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 ${activeProductTab === "media"
                  ? "border-[#1f2120] text-[#1f2120]"
                  : "border-transparent text-zinc-500 hover:text-zinc-800"
                  }`}
              >
                <UploadCloud className="w-3.5 h-3.5" />
                <span>3. Upload Photos ({prodUploadedImages.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveProductTab("variants")}
                className={`py-3 px-4 text-xs font-extrabold border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 ${activeProductTab === "variants"
                  ? "border-[#1f2120] text-[#1f2120]"
                  : "border-transparent text-zinc-500 hover:text-zinc-800"
                  }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>4. Variants ({newProdColors.length + newProdSizes.length})</span>
              </button>
            </div>

            <form onSubmit={handleCreateProduct} className="p-6 max-h-[70vh] overflow-y-auto space-y-6">
              {/* TAB 1: GENERAL INFORMATION */}
              {activeProductTab === "general" && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Product Name (required, trim) */}
                    <div>
                      <label className="block text-xs font-black text-[#1f2120] uppercase tracking-wider mb-1.5">
                        Product Name (<code className="lowercase font-mono">name</code>) <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={newProdName}
                        onChange={(e) => handleProdNameChange(e.target.value)}
                        placeholder="e.g. Luminous Peptide Glaze Cream"
                        className="w-full bg-zinc-50 border border-[#e4e7ec] rounded-xl px-3.5 py-2.5 text-sm text-[#1f2120] placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#1f2120]/20 focus:border-[#1f2120]"
                      />
                    </div>

                    {/* Slug (required, unique, trim) */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-xs font-black text-[#1f2120] uppercase tracking-wider">
                          URL Slug (<code className="lowercase font-mono">slug</code>) <span className="text-rose-500">*</span>
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setIsProdSlugManual(false);
                            setNewProdSlug(slugify(newProdName));
                          }}
                          className="text-[10px] text-zinc-500 hover:text-[#1f2120] font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <RefreshCw className="w-2.5 h-2.5" /> Auto-sync
                        </button>
                      </div>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-mono text-zinc-400">/</span>
                        <input
                          type="text"
                          required
                          value={newProdSlug}
                          onChange={(e) => {
                            setIsProdSlugManual(true);
                            setNewProdSlug(e.target.value);
                          }}
                          placeholder="luminous-peptide-glaze-cream"
                          className="w-full bg-zinc-50 border border-[#e4e7ec] rounded-xl pl-6 pr-3.5 py-2.5 text-sm font-mono text-[#1f2120] placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#1f2120]/20 focus:border-[#1f2120]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Category & Subcategory Selection */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-black text-[#1f2120] uppercase tracking-wider mb-1.5">
                        Category (<code className="lowercase font-mono">category</code>) <span className="text-rose-500">*</span>
                      </label>
                      <select
                        value={newProdCat}
                        onChange={(e) => setNewProdCat(e.target.value)}
                        className="w-full bg-zinc-50 border border-[#e4e7ec] rounded-xl px-3.5 py-2.5 text-sm text-[#1f2120] focus:outline-none focus:ring-2 focus:ring-[#1f2120]/20 focus:border-[#1f2120]"
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.name}>
                            {c.name} ({c.slug})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-black text-[#1f2120] uppercase tracking-wider mb-1.5">
                        Subcategory (<code className="lowercase font-mono">subcategory</code>)
                      </label>
                      <select
                        value={newProdSubCat}
                        onChange={(e) => setNewProdSubCat(e.target.value)}
                        className="w-full bg-zinc-50 border border-[#e4e7ec] rounded-xl px-3.5 py-2.5 text-sm text-[#1f2120] focus:outline-none focus:ring-2 focus:ring-[#1f2120]/20 focus:border-[#1f2120]"
                      >
                        <option value="">Auto / General</option>
                        {subCategories.map((sub) => (
                          <option key={sub._id} value={sub._id}>
                            {sub.name}
                          </option>
                        ))}
                      </select>
                      <div className="flex gap-1.5 mt-2">
                        <input
                          type="text"
                          value={newSubCatName}
                          onChange={(e) => setNewSubCatName(e.target.value)}
                          placeholder="New subcategory..."
                          className="flex-1 bg-zinc-50 border border-[#e4e7ec] rounded-lg px-2.5 py-1.5 text-xs text-[#1f2120]"
                        />
                        <button
                          type="button"
                          onClick={handleAddSubCategory}
                          className="px-3 py-1.5 rounded-lg bg-[#1f2120] text-[#d4ff59] text-[10px] font-bold uppercase cursor-pointer"
                        >
                          Add
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Description powered by ReactQuill */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-black text-[#1f2120] uppercase tracking-wider">
                        Product Description (<code className="lowercase font-mono">description</code>) <span className="text-rose-500">*</span>
                      </label>
                      <span className="text-[10px] font-bold text-zinc-400 bg-zinc-100 px-2 py-0.5 rounded">
                        React Quill Rich Editor
                      </span>
                    </div>

                    <div className="quill-wrapper rounded-xl overflow-hidden border border-[#e4e7ec] bg-white shadow-xs focus-within:ring-2 focus-within:ring-[#1f2120]/20 focus-within:border-[#1f2120] transition-all">
                      <ReactQuill
                        theme="snow"
                        value={newProdDesc}
                        onChange={setNewProdDesc}
                        placeholder="Highlight key ingredients, application benefits, texture, clinical results, and instructions..."
                        modules={quillModules}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: PRICING & INVENTORY */}
              {activeProductTab === "pricing" && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {/* Selling Price (required, min 0) */}
                    <div>
                      <label className="block text-xs font-black text-[#1f2120] uppercase tracking-wider mb-1.5">
                        Selling Price ($) (<code className="lowercase font-mono">price</code>) <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-zinc-400">$</span>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          required
                          value={newProdPrice}
                          onChange={(e) => setNewProdPrice(e.target.value)}
                          placeholder="38.00"
                          className="w-full bg-zinc-50 border border-[#e4e7ec] rounded-xl pl-7 pr-3.5 py-2.5 text-sm font-bold text-[#1f2120] focus:outline-none focus:ring-2 focus:ring-[#1f2120]/20 focus:border-[#1f2120]"
                        />
                      </div>
                    </div>

                    {/* MRP / Original Price */}
                    <div>
                      <label className="block text-xs font-black text-[#1f2120] uppercase tracking-wider mb-1.5">
                        MRP / List Price ($)
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-zinc-400">$</span>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={newProdMrp}
                          onChange={(e) => setNewProdMrp(e.target.value)}
                          placeholder="52.00"
                          className="w-full bg-zinc-50 border border-[#e4e7ec] rounded-xl pl-7 pr-3.5 py-2.5 text-sm text-[#1f2120] focus:outline-none focus:ring-2 focus:ring-[#1f2120]/20 focus:border-[#1f2120]"
                        />
                      </div>
                    </div>

                    {/* Stock (required, min 0, default 0) */}
                    <div>
                      <label className="block text-xs font-black text-[#1f2120] uppercase tracking-wider mb-1.5">
                        Stock Quantity (<code className="lowercase font-mono">stock</code>) <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="number"
                        min="0"
                        required
                        value={newProdStock}
                        onChange={(e) => setNewProdStock(e.target.value)}
                        placeholder="50"
                        className="w-full bg-zinc-50 border border-[#e4e7ec] rounded-xl px-3.5 py-2.5 text-sm font-bold text-[#1f2120] focus:outline-none focus:ring-2 focus:ring-[#1f2120]/20 focus:border-[#1f2120]"
                      />
                    </div>
                  </div>

                  {/* SKU / FSN Code */}
                  <div>
                    <label className="block text-xs font-black text-[#1f2120] uppercase tracking-wider mb-1.5">
                      FSN / SKU Identifier
                    </label>
                    <input
                      type="text"
                      value={newProdFsn}
                      onChange={(e) => setNewProdFsn(e.target.value)}
                      placeholder="FSN-GLAZE-9012"
                      className="w-full bg-zinc-50 border border-[#e4e7ec] rounded-xl px-3.5 py-2.5 text-sm font-mono text-[#1f2120] focus:outline-none focus:ring-2 focus:ring-[#1f2120]/20 focus:border-[#1f2120]"
                    />
                  </div>
                </div>
              )}

              {/* TAB 3: MEDIA (Select & Upload Images from Computer) */}
              {activeProductTab === "media" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="block text-xs font-black text-[#1f2120] uppercase tracking-wider">
                        Upload Product Photos (<code className="lowercase font-mono">images: [String]</code>) <span className="text-rose-500">*</span>
                      </label>
                      <p className="text-[11px] text-zinc-500">
                        Select files from your computer. At least 1 image is required.
                      </p>
                    </div>
                    <span className="text-xs font-mono font-bold bg-zinc-100 px-2 py-0.5 rounded text-zinc-600">
                      {prodUploadedImages.length} Image{prodUploadedImages.length === 1 ? "" : "s"} Selected
                    </span>
                  </div>

                  {/* Hidden Native Multi-File Input */}
                  <input
                    type="file"
                    ref={prodFileInputRef}
                    accept="image/png, image/jpeg, image/webp, image/svg+xml"
                    multiple
                    onChange={handleProdFilesChange}
                    className="hidden"
                  />

                  {/* Drag & Drop File Selector Dropzone */}
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsProdDragOver(true);
                    }}
                    onDragLeave={() => setIsProdDragOver(false)}
                    onDrop={handleProdDrop}
                    onClick={() => prodFileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-2xl p-7 text-center cursor-pointer transition-all ${isProdDragOver
                      ? "border-[#1f2120] bg-[#d4ff59]/10 scale-[1.01]"
                      : "border-zinc-300 hover:border-[#1f2120] bg-zinc-50/70 hover:bg-zinc-100/70"
                      }`}
                  >
                    <div className="w-14 h-14 rounded-2xl bg-white shadow-xs border border-zinc-200 flex items-center justify-center mx-auto mb-3 text-[#1f2120]">
                      <UploadCloud className="w-7 h-7 stroke-[2.2]" />
                    </div>
                    <p className="text-sm font-black text-[#1f2120]">
                      Click to choose images from computer
                    </p>
                    <p className="text-xs text-zinc-500 mt-1">
                      or drag & drop one or multiple product photo files here
                    </p>
                    <div className="flex items-center justify-center gap-2 mt-4">
                      <span className="px-3 py-1 bg-white border border-zinc-200 rounded-lg text-[10px] font-black uppercase tracking-wider text-zinc-500">
                        PNG, JPG, WEBP, SVG
                      </span>
                      <span className="px-3 py-1 bg-[#1f2120] text-[#d4ff59] rounded-lg text-[10px] font-black uppercase tracking-wider">
                        + Select Multiple Files
                      </span>
                    </div>
                  </div>

                  {/* Uploaded Photos Gallery Grid */}
                  {prodUploadedImages.length > 0 && (
                    <div className="space-y-2 pt-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-black uppercase tracking-wider text-zinc-400">
                          Uploaded Photos ({prodUploadedImages.length})
                        </span>
                        <button
                          type="button"
                          onClick={() => prodFileInputRef.current?.click()}
                          className="text-xs font-bold text-[#1f2120] hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <ImagePlus className="w-3.5 h-3.5" /> + Add More From Computer
                        </button>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {prodUploadedImages.map((img, idx) => (
                          <div
                            key={img.id}
                            className={`relative group rounded-xl overflow-hidden border bg-zinc-100 aspect-square transition-all ${idx === 0 ? "border-[#1f2120] ring-2 ring-[#1f2120]/10" : "border-zinc-200"
                              }`}
                          >
                            <img src={img.url} alt={img.name} className="w-full h-full object-cover" />

                            {/* Cover Badge */}
                            {idx === 0 ? (
                              <span className="absolute top-2 left-2 bg-[#1f2120] text-[#d4ff59] text-[9px] font-black px-1.5 py-0.5 rounded shadow-xs">
                                Cover Image
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleSetCoverImage(idx)}
                                className="absolute top-2 left-2 bg-black/60 hover:bg-[#1f2120] text-white text-[9px] font-bold px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                              >
                                Set as Cover
                              </button>
                            )}

                            {/* Remove Button */}
                            <button
                              type="button"
                              onClick={() => handleRemoveProdImage(idx)}
                              className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/70 hover:bg-rose-600 text-white transition-colors cursor-pointer"
                              title="Delete photo"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>

                            {/* File Name & Size Pill */}
                            <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/80 via-black/40 to-transparent">
                              <p className="text-[10px] font-bold text-white truncate">{img.name}</p>
                              <p className="text-[9px] font-mono text-zinc-300">{img.size}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: VARIANTS (colors: [String], sizes: [String]) */}
              {activeProductTab === "variants" && (
                <div className="space-y-6">
                  {/* Colors Swatches Manager (colors: [String]) */}
                  <div className="p-4 rounded-xl border border-zinc-200 bg-zinc-50/70 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Palette className="w-4 h-4 text-[#1f2120]" />
                        <label className="text-xs font-black text-[#1f2120] uppercase tracking-wider">
                          Product Colors (<code className="lowercase font-mono">colors: [String]</code>)
                        </label>
                      </div>
                      <span className="text-[11px] font-mono font-bold text-zinc-500">
                        {newProdColors.length} color{newProdColors.length === 1 ? "" : "s"}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={colorPickerHex}
                        onChange={(e) => setColorPickerHex(e.target.value)}
                        className="w-10 h-10 rounded-lg cursor-pointer border border-[#e4e7ec] p-0.5 bg-white shrink-0"
                      />
                      <input
                        type="text"
                        value={colorInputName}
                        onChange={(e) => setColorInputName(e.target.value)}
                        placeholder="e.g. Velvet Rose (#d48f7a)"
                        className="flex-1 bg-white border border-[#e4e7ec] rounded-xl px-3.5 py-2 text-xs text-[#1f2120] placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#1f2120]/20 focus:border-[#1f2120]"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddColor()}
                        className="px-3.5 py-2 bg-[#1f2120] text-white text-xs font-bold rounded-xl hover:bg-black transition-colors cursor-pointer"
                      >
                        Add Color
                      </button>
                    </div>

                    {/* Presets */}
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] font-bold text-zinc-400">Presets:</span>
                      {PRESET_COLORS.map((c, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => handleAddColor(c.hex)}
                          className="inline-flex items-center gap-1.5 text-[10px] font-bold px-2 py-1 rounded-md bg-white border border-zinc-200 hover:border-zinc-400 text-zinc-700 transition-colors cursor-pointer"
                        >
                          <span className="w-2.5 h-2.5 rounded-full border border-black/20" style={{ backgroundColor: c.hex }} />
                          <span>{c.name}</span>
                        </button>
                      ))}
                    </div>

                    {/* Active Colors */}
                    <div className="flex items-center gap-2 flex-wrap pt-1">
                      {newProdColors.map((color, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1.5 pl-2 pr-1.5 py-1 rounded-lg bg-white border border-zinc-200 text-xs font-bold text-zinc-700 shadow-xs"
                        >
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-black/20"
                            style={{ backgroundColor: color.startsWith("#") ? color : "#d48f7a" }}
                          />
                          <span>{color}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveColor(color)}
                            className="text-zinc-400 hover:text-rose-600 p-0.5 rounded cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Sizes Tag Manager (sizes: [String]) */}
                  <div className="p-4 rounded-xl border border-zinc-200 bg-zinc-50/70 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Ruler className="w-4 h-4 text-[#1f2120]" />
                        <label className="text-xs font-black text-[#1f2120] uppercase tracking-wider">
                          Product Sizes (<code className="lowercase font-mono">sizes: [String]</code>)
                        </label>
                      </div>
                      <span className="text-[11px] font-mono font-bold text-zinc-500">
                        {newProdSizes.length} size{newProdSizes.length === 1 ? "" : "s"}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={sizeInputText}
                        onChange={(e) => setSizeInputText(e.target.value)}
                        placeholder="e.g. 50ml, 100ml, Standard..."
                        className="flex-1 bg-white border border-[#e4e7ec] rounded-xl px-3.5 py-2 text-xs text-[#1f2120] placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#1f2120]/20 focus:border-[#1f2120]"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddSize()}
                        className="px-3.5 py-2 bg-[#1f2120] text-white text-xs font-bold rounded-xl hover:bg-black transition-colors cursor-pointer"
                      >
                        Add Size
                      </button>
                    </div>

                    {/* Presets */}
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] font-bold text-zinc-400">Presets:</span>
                      {PRESET_SIZES.map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => handleAddSize(sz)}
                          className="text-[10px] font-bold px-2 py-1 rounded-md bg-white border border-zinc-200 hover:border-zinc-400 text-zinc-700 transition-colors cursor-pointer"
                        >
                          {sz}
                        </button>
                      ))}
                    </div>

                    {/* Active Sizes */}
                    <div className="flex items-center gap-2 flex-wrap pt-1">
                      {newProdSizes.map((sz, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-lg bg-white border border-zinc-200 text-xs font-mono font-bold text-zinc-700 shadow-xs"
                        >
                          <span>{sz}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveSize(sz)}
                            className="text-zinc-400 hover:text-rose-600 p-0.5 rounded cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Real-time Storefront Card Preview Drawer */}
              <div className="p-4 rounded-xl border border-zinc-200 bg-zinc-50 space-y-2">
                <span className="text-[10px] font-black uppercase text-zinc-400 tracking-wider">
                  Live Storefront Product Preview
                </span>
                <div className="flex items-center gap-4 p-3 bg-white rounded-xl border border-zinc-200 shadow-xs">
                  <div
                    className="w-16 h-16 rounded-xl bg-zinc-100 bg-cover bg-center shrink-0 border border-zinc-200"
                    style={{
                      backgroundImage: prodUploadedImages[0]?.url ? `url('${prodUploadedImages[0].url}')` : undefined,
                    }}
                  >
                    {prodUploadedImages.length === 0 && (
                      <div className="w-full h-full flex items-center justify-center text-zinc-300">
                        <FileImage className="w-6 h-6" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] font-mono text-zinc-400">/{newProdSlug || "slug"}</span>
                    <p className="font-black text-sm text-[#1f2120] truncate mt-0.5">
                      {newProdName || "Product Listing Title"}
                    </p>
                    <p className="text-[11px] text-zinc-500 line-clamp-1 mt-0.5">
                      {stripHtmlTags(newProdDesc) || "No description provided"}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="font-black text-xs text-[#1f2120]">
                        ${parseFloat(newProdPrice || "0").toFixed(2)}
                      </span>
                      <span className="text-[11px] text-zinc-500 font-bold">
                        Category: <span className="text-[#1f2120]">{newProdCat}</span>
                      </span>
                      <span className="text-[11px] text-zinc-500 font-bold">
                        Stock: <span className="text-[#1f2120]">{newProdStock || 0}</span>
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Actions Footer */}
              <div className="pt-3 flex items-center justify-between border-t border-[#e4e7ec]">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-zinc-400">
                    {prodUploadedImages.length} photo{prodUploadedImages.length === 1 ? "" : "s"} &bull; {newProdColors.length} colors &bull; {newProdSizes.length} sizes
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setIsAddProductOpen(false)}
                    className="px-4 py-2.5 bg-zinc-100 text-zinc-700 text-xs font-bold rounded-xl hover:bg-zinc-200 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isProdSubmitting}
                    className="px-5 py-2.5 bg-[#d4ff59] text-[#1f2120] text-xs font-black rounded-xl hover:bg-[#c3f542] shadow-sm transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    {isProdSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>{isProdSubmitting ? (editingProductId ? "Saving Changes..." : "Publishing Listing...") : (editingProductId ? "Save Changes" : "Publish Product Listing")}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
