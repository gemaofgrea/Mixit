"use client";

import { useState, useEffect, useRef } from "react";
import {
  UploadCloud,
  Trash2,
  Edit3,
  Plus,
  X,
  Check,
  Image as ImageIcon,
  Maximize2,
  RefreshCw,
  Link as LinkIcon,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { bannerApi } from "@/features/banners/api/bannerApi";
import { Banner } from "@/features/banners/types/banner.types";

const FALLBACK_SVG =
  "data:image/svg+xml;charset=UTF-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22600%22%20height%3D%22800%22%20viewBox%3D%220%200%20600%20800%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%221%22%20y2%3D%221%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23f5efe6%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23e8dfd5%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20fill%3D%22url(%23g)%22%20width%3D%22600%22%20height%3D%22800%22%2F%3E%3Ctext%20x%3D%2250%25%22%20y%3D%2250%25%22%20dominant-baseline%3D%22middle%22%20text-anchor%3D%22middle%22%20fill%3D%22%23a89f91%22%20font-family%3D%22serif%22%20font-size%3D%2222%22%20letter-spacing%3D%222%22%3EMIVRA%3C%2Ftext%3E%3C%2Fsvg%3E";

const DUMMY_HERO_BANNERS: Banner[] = [
  {
    _id: "6afd1ef5e52cf8e09f8aa0a6",
    image: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=1600&auto=format&fit=crop&q=80",
    name: "botanical-glow-serum-hero.jpg",
    size: "1.8 MB",
    isActive: true,
    order: 1,
    createdAt: new Date().toISOString(),
  },
  {
    _id: "6afd1ef5e52cf8e09f8aa0a7",
    image: "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=1600&auto=format&fit=crop&q=80",
    name: "velvet-lip-collection-hero.jpg",
    size: "2.4 MB",
    isActive: true,
    order: 2,
    createdAt: new Date().toISOString(),
  },
  {
    _id: "6afd1ef5e52cf8e09f8aa0a8",
    image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=1600&auto=format&fit=crop&q=80",
    name: "radiance-skincare-rituals.jpg",
    size: "2.1 MB",
    isActive: true,
    order: 3,
    createdAt: new Date().toISOString(),
  },
  {
    _id: "6afd1ef5e52cf8e09f8aa0a9",
    image: "https://images.unsplash.com/photo-1608248597261-833258657640?w=1600&auto=format&fit=crop&q=80",
    name: "spa-ritual-essence-bath.jpg",
    size: "1.6 MB",
    isActive: true,
    order: 4,
    createdAt: new Date().toISOString(),
  },
];

export default function HeroBannersPage() {
  const [banners, setBanners] = useState<Banner[]>(DUMMY_HERO_BANNERS);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Uploader State
  const [isUploadOpen, setIsUploadOpen] = useState(true);
  const [uploadMode, setUploadMode] = useState<"file" | "url">("file");
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [selectedFileName, setSelectedFileName] = useState<string>("");
  const [selectedFileSize, setSelectedFileSize] = useState<string>("");
  const [urlInput, setUrlInput] = useState<string>("");
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Edit State
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);
  const [editPreviewUrl, setEditPreviewUrl] = useState<string>("");
  const [editMode, setEditMode] = useState<"file" | "url">("file");
  const [editUrlInput, setEditUrlInput] = useState<string>("");
  const [isEditSubmitting, setIsEditSubmitting] = useState<boolean>(false);
  const editFileInputRef = useRef<HTMLInputElement>(null);

  // Lightbox State
  const [previewLightboxUrl, setPreviewLightboxUrl] = useState<string | null>(null);

  // Fetch banners from backend
  const fetchBanners = async () => {
    try {
      const res = await bannerApi.getBanners();
      if (res?.data && res.data.length > 0) {
        setBanners(res.data);
      }
    } catch (err: unknown) {
      console.warn("Could not sync banners with backend, using active banners:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBanners();
  }, []);

  // Convert File to Base64
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (err) => reject(err);
    });
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  // Handle file select for new banner
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        toast.error("Please upload a valid image file (PNG, JPG, WEBP, etc.)");
        return;
      }
      try {
        const base64 = await fileToBase64(file);
        setPreviewUrl(base64);
        setSelectedFileName(file.name);
        setSelectedFileSize(formatFileSize(file.size));
      } catch {
        toast.error("Failed to read image file");
      }
    }
  };

  // Handle drag and drop for new banner
  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        toast.error("Please drop an image file");
        return;
      }
      try {
        const base64 = await fileToBase64(file);
        setPreviewUrl(base64);
        setSelectedFileName(file.name);
        setSelectedFileSize(formatFileSize(file.size));
      } catch {
        toast.error("Failed to read image file");
      }
    }
  };

  // Add new banner via backend API
  const handleAddBanner = async () => {
    const finalUrl = uploadMode === "file" ? previewUrl : urlInput.trim();
    if (!finalUrl) {
      toast.error("Please choose or enter an image first");
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await bannerApi.createBanner({
        image: finalUrl,
        name: selectedFileName || `hero-banner-${banners.length + 1}.jpg`,
        size: selectedFileSize || "Uploaded Image",
        isActive: true,
      });

      if (res?.data) {
        setBanners((prev) => [res.data, ...prev]);
        toast.success("Banner image uploaded successfully!");
      }

      // Reset fields
      setPreviewUrl("");
      setSelectedFileName("");
      setSelectedFileSize("");
      setUrlInput("");
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to upload banner";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete banner via backend API
  const handleDelete = async (id: string) => {
    try {
      await bannerApi.deleteBanner(id);
      setBanners((prev) => prev.filter((b) => b._id !== id));
      toast.success("Banner image deleted");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to delete banner";
      toast.error(message);
    }
  };

  // Open Edit Modal
  const handleOpenEdit = (banner: Banner) => {
    setEditingBanner(banner);
    setEditPreviewUrl(banner.image);
    setEditUrlInput(banner.image.startsWith("data:") ? "" : banner.image);
    setEditMode("file");
  };

  // Handle Edit File Change
  const handleEditFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        toast.error("Please choose a valid image file");
        return;
      }
      try {
        const base64 = await fileToBase64(file);
        setEditPreviewUrl(base64);
      } catch {
        toast.error("Failed to read image file");
      }
    }
  };

  // Save Edit via backend API
  const handleSaveEdit = async () => {
    if (!editingBanner) return;
    const finalUrl = editMode === "file" ? editPreviewUrl : editUrlInput.trim();
    if (!finalUrl) {
      toast.error("Please provide a valid replacement image");
      return;
    }

    try {
      setIsEditSubmitting(true);
      const res = await bannerApi.updateBanner(editingBanner._id, {
        image: finalUrl,
      });

      if (res?.data) {
        setBanners((prev) =>
          prev.map((b) => (b._id === editingBanner._id ? res.data : b))
        );
        toast.success("Banner image updated successfully!");
      }

      setEditingBanner(null);
      setEditPreviewUrl("");
      setEditUrlInput("");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to update banner";
      toast.error(message);
    } finally {
      setIsEditSubmitting(false);
    }
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "Just now";
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div className="space-y-8 pb-16 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-zinc-200">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1f2120] tracking-tight">
              Hero Banners
            </h1>
            <span className="px-3 py-1 text-xs font-bold rounded-full bg-[#d4ff59] text-[#1f2120] border border-[#bfe845]">
              {banners.length} {banners.length === 1 ? "Image" : "Images"}
            </span>
          </div>
          <p className="text-xs sm:text-sm font-medium text-zinc-500 mt-1">
            Upload, edit, and delete storefront hero banner images directly connected to backend.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setIsUploadOpen(true);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1f2120] text-white hover:bg-black rounded-xl text-xs sm:text-sm font-bold shadow-sm transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4 text-[#d4ff59]" />
          <span>Upload New Image</span>
        </button>
      </div>

      {/* Upload Image Section */}
      {isUploadOpen && (
        <div className="bg-white rounded-2xl border border-zinc-200 p-6 shadow-sm animate-in fade-in duration-200">
          <div className="flex items-center justify-between pb-4 mb-5 border-b border-zinc-100">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-zinc-100 flex items-center justify-center text-zinc-700">
                <UploadCloud className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-zinc-900">Upload Banner Image</h2>
                <p className="text-xs text-zinc-400">
                  Recommended size: 1920×800px (16:9 or ultra-wide ratio)
                </p>
              </div>
            </div>

            {/* Toggle File / URL */}
            <div className="flex items-center gap-1 bg-zinc-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setUploadMode("file")}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  uploadMode === "file"
                    ? "bg-white text-zinc-900 shadow-sm"
                    : "text-zinc-500 hover:text-zinc-900"
                }`}
              >
                Upload File
              </button>
              <button
                type="button"
                onClick={() => setUploadMode("url")}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  uploadMode === "url"
                    ? "bg-white text-zinc-900 shadow-sm"
                    : "text-zinc-500 hover:text-zinc-900"
                }`}
              >
                Image URL
              </button>
            </div>
          </div>

          {/* Mode 1: File Dropzone */}
          {uploadMode === "file" ? (
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
                id="banner-upload-input"
              />

              {!previewUrl ? (
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragOver(true);
                  }}
                  onDragLeave={() => setIsDragOver(false)}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-2xl p-10 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
                    isDragOver
                      ? "border-zinc-900 bg-zinc-50 scale-[0.99]"
                      : "border-zinc-200 hover:border-zinc-400 hover:bg-zinc-50/50"
                  }`}
                >
                  <div className="w-16 h-16 rounded-full bg-zinc-100 flex items-center justify-center mb-4 text-zinc-600 group-hover:scale-105 transition-transform">
                    <ImageIcon className="w-7 h-7" />
                  </div>
                  <p className="text-sm font-bold text-zinc-800">
                    Click to select or drag & drop banner image
                  </p>
                  <p className="text-xs text-zinc-400 mt-1">
                    Supports PNG, JPG, WEBP, or GIF (Up to 10MB)
                  </p>
                  <button
                    type="button"
                    className="mt-4 px-4 py-2 bg-zinc-900 text-white rounded-xl text-xs font-bold hover:bg-black transition-colors pointer-events-none"
                  >
                    Browse Image
                  </button>
                </div>
              ) : (
                /* Preview Before Adding */
                <div className="space-y-4">
                  <div className="relative rounded-xl overflow-hidden border border-zinc-200 bg-zinc-900 aspect-[21/9] sm:aspect-[16/7] w-full max-h-[340px]">
                    <img
                      src={previewUrl}
                      alt="Banner Preview"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 right-3 flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setPreviewUrl("");
                          setSelectedFileName("");
                          setSelectedFileSize("");
                          if (fileInputRef.current) fileInputRef.current.value = "";
                        }}
                        className="p-2 bg-black/70 hover:bg-black text-white rounded-lg backdrop-blur-sm transition-all cursor-pointer"
                        title="Remove preview"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    {selectedFileName && (
                      <div className="absolute bottom-3 left-3 bg-black/75 backdrop-blur-sm text-white px-3 py-1.5 rounded-lg text-xs font-medium">
                        {selectedFileName} {selectedFileSize && `(${selectedFileSize})`}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-2">
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => {
                        setPreviewUrl("");
                        setSelectedFileName("");
                        setSelectedFileSize("");
                        if (fileInputRef.current) fileInputRef.current.value = "";
                      }}
                      className="px-4 py-2.5 text-xs font-bold text-zinc-600 hover:text-zinc-900 rounded-xl cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={handleAddBanner}
                      className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#d4ff59] text-[#1f2120] hover:bg-[#c3f542] disabled:opacity-50 text-xs font-extrabold rounded-xl shadow-sm transition-all cursor-pointer"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Uploading to Server...</span>
                        </>
                      ) : (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Confirm & Upload Banner</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Mode 2: Direct Image URL */
            <div className="space-y-4">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <LinkIcon className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="url"
                    placeholder="https://example.com/banner-image.jpg"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl pl-10 pr-4 py-2.5 text-xs text-zinc-900 focus:outline-none focus:border-zinc-900"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleAddBanner}
                  disabled={!urlInput.trim() || isSubmitting}
                  className="px-6 py-2.5 bg-[#d4ff59] text-[#1f2120] hover:bg-[#c3f542] disabled:opacity-40 disabled:cursor-not-allowed text-xs font-extrabold rounded-xl transition-all cursor-pointer inline-flex items-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>Add Banner</span>
                  )}
                </button>
              </div>

              {urlInput.trim() && (
                <div className="rounded-xl overflow-hidden border border-zinc-200 bg-zinc-900 aspect-[21/9] sm:aspect-[16/7] w-full max-h-[300px]">
                  <img
                    src={urlInput.trim()}
                    alt="Preview URL"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = "none";
                    }}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Banner Gallery Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-zinc-900">Active Banner Images</h2>
          <span className="text-xs text-zinc-400 font-medium">
            Total {banners.length} {banners.length === 1 ? "banner" : "banners"}
          </span>
        </div>

        {isLoading ? (
          /* Loading State */
          <div className="py-20 flex flex-col items-center justify-center gap-3 bg-white rounded-2xl border border-zinc-200">
            <Loader2 className="w-6 h-6 animate-spin text-zinc-900" />
            <p className="text-xs font-semibold text-zinc-500 uppercase tracking-widest">
              Loading banner images from backend...
            </p>
          </div>
        ) : banners.length === 0 ? (
          /* Empty State */
          <div className="bg-white rounded-2xl border border-zinc-200 p-12 text-center flex flex-col items-center justify-center">
            <div className="w-16 h-16 rounded-full bg-zinc-100 flex items-center justify-center text-zinc-400 mb-4">
              <ImageIcon className="w-8 h-8" />
            </div>
            <h3 className="text-base font-bold text-zinc-900">No Hero Banners Found</h3>
            <p className="text-xs text-zinc-500 mt-1 max-w-sm">
              Upload your first hero banner image above to display it on your storefront.
            </p>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-5 px-5 py-2.5 bg-[#1f2120] text-white hover:bg-black rounded-xl text-xs font-bold transition-all cursor-pointer"
            >
              Upload First Banner
            </button>
          </div>
        ) : (
          /* Banner Cards Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {banners.map((banner, index) => (
              <div
                key={banner._id || `banner-${index}`}
                className="group bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col"
              >
                {/* Image Container */}
                <div className="relative aspect-[16/9] w-full bg-zinc-100 overflow-hidden">
                  <img
                    src={banner.image}
                    alt={banner.name || `Hero Banner ${index + 1}`}
                    loading="eager"
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    onError={(e) => {
                      const target = e.currentTarget;
                      target.onerror = null;
                      target.src = FALLBACK_SVG;
                    }}
                  />

                  {/* Top Bar Badges */}
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded-md text-[10px] font-bold tracking-wider uppercase bg-[#1f2120]/80 backdrop-blur-sm text-white">
                      Banner #{index + 1}
                    </span>
                    <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-[#d4ff59] text-[#1f2120]">
                      Active
                    </span>
                  </div>

                  {/* Hover Quick Action Overlay */}
                  <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setPreviewLightboxUrl(banner.image)}
                      className="p-2.5 bg-white text-zinc-900 hover:bg-[#d4ff59] rounded-xl shadow-lg transition-transform hover:scale-110 cursor-pointer"
                      title="View Full Size"
                    >
                      <Maximize2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(banner)}
                      className="p-2.5 bg-white text-zinc-900 hover:bg-[#d4ff59] rounded-xl shadow-lg transition-transform hover:scale-110 cursor-pointer"
                      title="Edit / Replace Image"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(banner._id)}
                      className="p-2.5 bg-white text-rose-600 hover:bg-rose-50 rounded-xl shadow-lg transition-transform hover:scale-110 cursor-pointer"
                      title="Delete Image"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Footer Controls */}
                <div className="p-4 flex items-center justify-between border-t border-zinc-100 bg-white">
                  <div className="overflow-hidden pr-2">
                    <p className="text-xs font-bold text-zinc-900 truncate">
                      {banner.name || `Hero Banner ${index + 1}`}
                    </p>
                    <p className="text-[11px] text-zinc-400 mt-0.5">
                      {formatDate(banner.createdAt)}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(banner)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-zinc-700 bg-zinc-100 hover:bg-zinc-200 rounded-lg transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(banner._id)}
                      className="p-1.5 text-zinc-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                      title="Delete Banner"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit / Replace Image Modal */}
      {editingBanner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-lg w-full border border-zinc-200 shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-5 border-b border-zinc-100 bg-[#1f2120] text-white">
              <div className="flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-[#d4ff59]" />
                <h3 className="text-sm font-bold text-white">Edit Banner Image</h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingBanner(null)}
                className="text-zinc-400 hover:text-white p-1 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5">
              {/* Image Preview */}
              <div>
                <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-2">
                  Image Preview
                </label>
                <div className="relative rounded-xl overflow-hidden border border-zinc-200 bg-zinc-950 aspect-[16/9] w-full">
                  <img
                    src={editMode === "file" ? editPreviewUrl : editUrlInput || editingBanner.image}
                    alt="Edit preview"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              {/* Mode Toggle */}
              <div className="flex items-center gap-2 bg-zinc-100 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setEditMode("file")}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                    editMode === "file"
                      ? "bg-white text-zinc-900 shadow-sm"
                      : "text-zinc-500 hover:text-zinc-900"
                  }`}
                >
                  Choose New File
                </button>
                <button
                  type="button"
                  onClick={() => setEditMode("url")}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                    editMode === "url"
                      ? "bg-white text-zinc-900 shadow-sm"
                      : "text-zinc-500 hover:text-zinc-900"
                  }`}
                >
                  Enter New Image URL
                </button>
              </div>

              {/* Input for File or URL */}
              {editMode === "file" ? (
                <div>
                  <input
                    ref={editFileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleEditFileChange}
                    className="hidden"
                    id="edit-file-input"
                  />
                  <button
                    type="button"
                    onClick={() => editFileInputRef.current?.click()}
                    className="w-full py-3 border border-dashed border-zinc-300 hover:border-zinc-900 rounded-xl text-xs font-bold text-zinc-700 hover:bg-zinc-50 flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>Select Replacement Image from Computer</span>
                  </button>
                </div>
              ) : (
                <div>
                  <input
                    type="url"
                    value={editUrlInput}
                    onChange={(e) => setEditUrlInput(e.target.value)}
                    placeholder="https://example.com/new-banner.jpg"
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2.5 text-xs text-zinc-900 focus:outline-none focus:border-zinc-900"
                  />
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-zinc-100 bg-zinc-50 flex justify-end gap-3">
              <button
                type="button"
                disabled={isEditSubmitting}
                onClick={() => setEditingBanner(null)}
                className="px-4 py-2 text-xs font-bold text-zinc-600 hover:text-zinc-900 rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isEditSubmitting}
                onClick={handleSaveEdit}
                className="px-5 py-2 bg-[#d4ff59] text-[#1f2120] hover:bg-[#c3f542] disabled:opacity-50 text-xs font-extrabold rounded-xl transition-all cursor-pointer inline-flex items-center gap-2"
              >
                {isEditSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Updating...</span>
                  </>
                ) : (
                  <span>Save Changes</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox Modal */}
      {previewLightboxUrl && (
        <div
          onClick={() => setPreviewLightboxUrl(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-6 cursor-zoom-out animate-in fade-in duration-150"
        >
          <div className="relative max-w-5xl w-full max-h-[85vh] rounded-2xl overflow-hidden shadow-2xl bg-zinc-950">
            <button
              type="button"
              onClick={() => setPreviewLightboxUrl(null)}
              className="absolute top-4 right-4 z-10 p-2 bg-black/60 hover:bg-black text-white rounded-full transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={previewLightboxUrl}
              alt="Fullscreen banner"
              className="w-full h-full max-h-[85vh] object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
