"use client";

import { useState, useEffect, Suspense, useMemo } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import {
  ShoppingBag,
  Star,
  Heart,
  ChevronLeft,
  ChevronRight,
  Check,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { productApi, authApi, ProductReview } from "@/lib/api";
import { Product, SubCategory } from "@/types/product";
import { Category } from "@/types/category";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useAuth } from "@/context/AuthContext";
import { useCurrency } from "@/context/CurrencyContext";

function StarRow({ rating }: { rating: number }) {
  const rounded = Math.round(rating);
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          className={`w-3.5 h-3.5 ${
            s <= rounded ? "fill-[#111111] text-[#111111]" : "text-gray-300"
          }`}
          strokeWidth={1}
        />
      ))}
    </div>
  );
}

function ProductDetailContent() {
  const searchParams = useSearchParams();
  const productId =
    searchParams.get("id") ||
    searchParams.get("productId") ||
    searchParams.get("product") ||
    searchParams.get("slug");

  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { isAuthenticated } = useAuth();
  const { formatPrice } = useCurrency();

  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [notFoundError, setNotFoundError] = useState<boolean>(false);

  const [activeImageIndex, setActiveImageIndex] = useState<number>(0);
  const [selectedColor, setSelectedColor] = useState<string>("");
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [quantity, setQuantity] = useState<number>(1);
  const [isAdded, setIsAdded] = useState<boolean>(false);

  // Review form state
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>("");
  const [reviewSubmitting, setReviewSubmitting] = useState<boolean>(false);
  const [reviewStatus, setReviewStatus] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    setNotFoundError(false);

    async function loadProduct() {
      try {
        let currentProd: Product | null = null;

        if (productId) {
          const res = await productApi.getProductById(productId);
          currentProd = res?.data || null;
        } else {
          const listRes = await productApi.getProducts({ limit: 1 });
          currentProd = listRes?.data?.[0] || null;
        }

        if (!currentProd) {
          if (isMounted) setNotFoundError(true);
          return;
        }

        if (isMounted) {
          setProduct(currentProd);
          setActiveImageIndex(0);
          setSelectedColor(currentProd.colors?.[0] || "");
          setSelectedSize(currentProd.sizes?.[0] || "");
          setQuantity(1);

          const catId =
            typeof currentProd.category === "object" && currentProd.category !== null
              ? (currentProd.category as Category)._id || (currentProd.category as Category).slug
              : currentProd.category;

          const [relatedRes, reviewRes] = await Promise.all([
            productApi.getProducts({ category: catId, limit: 5 }).catch(() => null),
            productApi.getProductReviews(currentProd._id, { limit: 20 }).catch(() => null),
          ]);

          if (isMounted && relatedRes?.data) {
            setRelatedProducts(
              relatedRes.data.filter((p) => p._id !== currentProd!._id).slice(0, 4)
            );
          }
          if (isMounted && reviewRes?.reviews) {
            setReviews(reviewRes.reviews);
          }
        }
      } catch {
        if (isMounted) setNotFoundError(true);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadProduct();
    return () => {
      isMounted = false;
    };
  }, [productId]);

  const images = useMemo(() => (product?.images?.length ? product.images : []), [product]);

  const categoryName = useMemo(() => {
    if (!product) return "";
    if (typeof product.category === "object" && product.category !== null) {
      return (product.category as Category).name.toUpperCase();
    }
    return String(product.category || "MAKEUP").toUpperCase();
  }, [product]);

  const subCategoryName = useMemo(() => {
    if (!product) return "";
    if (typeof product.subcategory === "object" && product.subcategory !== null) {
      return (product.subcategory as SubCategory).name.toUpperCase();
    }
    return String(product.subcategory || "").toUpperCase();
  }, [product]);

  const handleAddToCart = () => {
    if (!product || product.stock <= 0) return;
    addItem(
      {
        id: product._id,
        name: product.name,
        price: product.sellingPrice,
        mrpPrice: product.mrpPrice,
        image: images[0],
        shade: selectedColor || undefined,
        size: selectedSize || undefined,
        maxStock: product.stock,
      },
      quantity,
      true
    );
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1800);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    setReviewStatus(null);
    if (!reviewComment.trim()) {
      setReviewStatus({ type: "error", text: "Please write your review comment." });
      return;
    }
    setReviewSubmitting(true);
    try {
      const res = await authApi.addReview(product._id, {
        rating: reviewRating,
        comment: reviewComment.trim(),
      });
      setReviews((prev) => [res.review, ...prev]);
      setReviewComment("");
      setReviewRating(5);
      setReviewStatus({ type: "success", text: "Thank you! Your review has been posted." });
    } catch (err: any) {
      setReviewStatus({ type: "error", text: err.message || "Could not submit review." });
    } finally {
      setReviewSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white text-[#111111] flex flex-col">
        <Header />
        <main className="flex-grow max-w-7xl mx-auto w-full px-8 py-16 animate-pulse">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-7 aspect-square max-w-[520px] bg-gray-100 rounded-sm mx-auto w-full" />
            <div className="lg:col-span-5 space-y-5">
              <div className="h-4 bg-gray-100 w-1/3" />
              <div className="h-12 bg-gray-100 w-3/4" />
              <div className="h-8 bg-gray-100 w-1/4" />
              <div className="h-24 bg-gray-100 w-full" />
              <div className="h-12 bg-gray-100 w-full rounded-full" />
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (notFoundError || !product) {
    return (
      <div className="min-h-screen bg-white text-[#111111] flex flex-col">
        <Header />
        <main className="flex-grow flex flex-col items-center justify-center px-6 py-32 text-center">
          <h1 className="font-cormorant text-5xl mb-4">PRODUCT NOT FOUND</h1>
          <p className="text-sm text-gray-500 mb-8 max-w-md">
            We couldn&apos;t find the product you were looking for. It may have been moved or sold out.
          </p>
          <Link
            href="/shop"
            className="bg-[#1D1D1D] text-white px-8 py-3.5 rounded-full text-[10px] font-bold tracking-widest uppercase hover:bg-black transition-colors"
          >
            BACK TO SHOP
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const hasDiscount = product.mrpPrice > product.sellingPrice;
  const discountPercent = hasDiscount
    ? Math.round(((product.mrpPrice - product.sellingPrice) / product.mrpPrice) * 100)
    : 0;
  const liked = isWishlisted(product._id);

  return (
    <div className="min-h-screen bg-white text-[#111111] overflow-x-hidden">
      <div className="w-full bg-[#F6F6F6] relative">
        <Header />

        <main className="pt-8 pb-12 relative z-10 max-w-7xl mx-auto px-6 md:px-8">
          <div className="flex items-center gap-2 text-[10px] font-semibold tracking-widest text-gray-400 uppercase mb-8">
            <Link href="/shop" className="hover:text-black transition-colors">
              SHOP
            </Link>
            <span>/</span>
            <Link
              href={`/makeup?category=${encodeURIComponent(categoryName.toLowerCase())}`}
              className="hover:text-black transition-colors"
            >
              {categoryName}
            </Link>
            <span>/</span>
            <span className="text-black line-clamp-1">{product.name}</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 flex flex-col items-center">
              <div className="relative w-full max-w-[520px] aspect-square rounded-sm border border-gray-200/60 bg-white p-6 shadow-sm group overflow-hidden flex items-center justify-center">
                {hasDiscount && (
                  <span className="absolute top-4 left-4 z-20 bg-black text-white text-[9px] font-bold tracking-widest uppercase px-2.5 py-1 rounded-sm">
                    {discountPercent}% OFF
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => toggleWishlist(product)}
                  aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
                  className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-white/90 border border-gray-200 flex items-center justify-center hover:scale-110 transition-all shadow-sm cursor-pointer"
                >
                  <Heart
                    className={`w-4 h-4 ${liked ? "fill-red-500 text-red-500" : "text-gray-400"}`}
                    strokeWidth={1.5}
                  />
                </button>

                {images[activeImageIndex] ? (
                  <img
                    src={images[activeImageIndex]}
                    alt={product.name}
                    className="w-full h-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="font-serif text-gray-400 text-sm">{product.name}</div>
                )}

                {images.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1))
                      }
                      aria-label="Previous image"
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 border border-gray-200 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black hover:text-white cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1))
                      }
                      aria-label="Next image"
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 border border-gray-200 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black hover:text-white cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>

              {images.length > 1 && (
                <div className="flex items-center gap-3 mt-4">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveImageIndex(idx)}
                      className={`w-14 h-14 rounded-sm border p-1 bg-white overflow-hidden transition-all cursor-pointer ${
                        activeImageIndex === idx
                          ? "border-black scale-105"
                          : "border-gray-200 opacity-60 hover:opacity-100"
                      }`}
                    >
                      <img src={img} alt="Thumbnail" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-5 flex flex-col">
              <span className="text-[10px] font-bold tracking-widest uppercase text-gray-400 mb-2">
                {subCategoryName ? `${subCategoryName} • ` : ""}
                {categoryName}
              </span>

              <h1 className="font-cormorant font-normal text-4xl sm:text-5xl tracking-wide uppercase mb-3">
                {product.name}
              </h1>

              <div className="flex items-center gap-2 mb-6">
                <StarRow rating={product.ratings || 0} />
                <span className="text-xs font-semibold">{product.ratings ?? 0}</span>
                <a href="#reviews" className="text-xs text-gray-400 font-light hover:text-black underline">
                  ({reviews.length || product.numReviews || 0} reviews)
                </a>
              </div>

              <div className="flex items-baseline gap-3 mb-6 pb-6 border-b border-gray-200">
                <span className="text-3xl font-semibold text-gray-900 font-sans">
                  {formatPrice(product.sellingPrice)}
                </span>
                {hasDiscount && (
                  <span className="text-sm text-gray-400 line-through">{formatPrice(product.mrpPrice)}</span>
                )}
                <span
                  className={`text-[10px] font-bold tracking-widest uppercase px-2.5 py-1 rounded-sm ml-auto ${
                    product.stock > 5
                      ? "text-emerald-700 bg-emerald-50"
                      : product.stock > 0
                      ? "text-amber-700 bg-amber-50"
                      : "text-red-700 bg-red-50"
                  }`}
                >
                  {product.stock > 5
                    ? "IN STOCK"
                    : product.stock > 0
                    ? `ONLY ${product.stock} LEFT`
                    : "OUT OF STOCK"}
                </span>
              </div>

              {product.colors && product.colors.length > 0 && (
                <div className="mb-6">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[10px] font-bold tracking-widest uppercase text-gray-500">
                      SHADE / VARIANT
                    </span>
                    <span className="text-xs text-gray-400 font-mono">
                      {selectedColor || product.colors[0]}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    {product.colors.map((color, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedColor(color)}
                        aria-label={`Color ${color}`}
                        style={{ backgroundColor: color }}
                        className={`w-7 h-7 rounded-full border border-gray-300 transition-all cursor-pointer ${
                          selectedColor === color
                            ? "ring-2 ring-black ring-offset-2 scale-110"
                            : "hover:scale-105"
                        }`}
                      />
                    ))}
                  </div>
                </div>
              )}

              {product.sizes && product.sizes.length > 0 && (
                <div className="mb-6">
                  <span className="text-[10px] font-bold tracking-widest uppercase text-gray-500 block mb-2">
                    VOLUME / SIZE
                  </span>
                  <div className="flex items-center gap-2">
                    {product.sizes.map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`text-xs px-4 py-2 rounded-sm border uppercase tracking-wider transition-colors cursor-pointer ${
                          selectedSize === size
                            ? "bg-black text-white border-black font-semibold"
                            : "border-gray-200 text-gray-600 hover:border-black hover:text-black"
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-center gap-4 mb-6">
                <div className="flex items-center justify-between border border-gray-300 rounded-full px-4 py-3 w-full sm:w-36 bg-white">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="text-gray-500 hover:text-black font-semibold px-2 cursor-pointer"
                  >
                    -
                  </button>
                  <span className="text-xs font-semibold">{quantity}</span>
                  <button
                    type="button"
                    disabled={product.stock <= 0 || quantity >= product.stock}
                    onClick={() => setQuantity((q) => (product.stock > 0 ? Math.min(product.stock, q + 1) : q))}
                    className="text-gray-500 hover:text-black font-semibold px-2 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  disabled={product.stock <= 0}
                  onClick={handleAddToCart}
                  className="bg-[#1D1D1D] text-white px-8 py-3.5 rounded-full text-xs font-semibold tracking-widest hover:bg-black transition-colors uppercase w-full flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {product.stock <= 0 ? (
                    "OUT OF STOCK"
                  ) : isAdded ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      ADDED TO BAG
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" />
                      ADD TO BAG &bull; {formatPrice(product.sellingPrice * quantity)}
                    </>
                  )}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-6 border-t border-gray-200 text-xs text-gray-500">
                <div className="flex items-center gap-2">
                  <Truck className="w-4 h-4 text-black" strokeWidth={1.5} />
                  <span>Free shipping on orders over $50</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-black" strokeWidth={1.5} />
                  <span>Dermatologist tested &amp; verified</span>
                </div>
              </div>
            </div>
          </div>
        </main>

        <div className="w-full overflow-hidden leading-none block -mb-[1px]">
          <svg viewBox="0 0 1440 160" fill="none" preserveAspectRatio="none" className="w-full h-16 sm:h-24 md:h-28 text-white">
            <path d="M0,160 C380,10 1060,10 1440,160 L1440,160 L0,160 Z" fill="currentColor" />
          </svg>
        </div>
      </div>

      {/* About The Product */}
      <section className="w-full bg-white relative py-20 border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-8 grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          <div className="flex justify-center md:justify-end pr-0 md:pr-10">
            <div className="w-full max-w-sm aspect-square bg-[#F5F5F5] rounded-sm overflow-hidden shadow-sm">
              {images[images.length > 1 ? 1 : 0] && (
                <img
                  src={images[images.length > 1 ? 1 : 0]}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
          </div>
          <div>
            <span className="text-[10px] font-bold tracking-widest uppercase text-gray-400 block mb-2">
              FORMULA &amp; ETHOS
            </span>
            <h2 className="font-cormorant font-normal text-4xl md:text-5xl mb-6">
              ABOUT THE PRODUCT
            </h2>
            <p className="text-sm text-gray-700 leading-relaxed mb-6 font-normal max-w-md whitespace-pre-line">
              {String(product.description || "")
                .replace(/<\/(p|div|li|br)\s*\/?>/gi, "\n")
                .replace(/<[^>]+>/g, "")
                .replace(/&nbsp;/gi, " ")
                .replace(/&amp;/gi, "&")
                .replace(/&lt;/gi, "<")
                .replace(/&gt;/gi, ">")
                .trim()}
            </p>
            <div className="flex flex-col gap-3 text-xs font-medium text-gray-600 max-w-md">
              <div className="flex items-center gap-3">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>Formulated with cold-pressed botanical oils</span>
              </div>
              <div className="flex items-center gap-3">
                <Star className="w-4 h-4 text-amber-500" />
                <span>Weightless, buildable finish that lasts all day</span>
              </div>
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-4 h-4 text-amber-500" />
                <span>100% cruelty-free, vegan &amp; paraben-free</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Reviews Section */}
      <section id="reviews" className="max-w-5xl mx-auto px-8 py-20 border-b border-gray-100">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <span className="text-[10px] font-bold tracking-widest uppercase text-gray-400 block mb-2">
              VERIFIED FEEDBACK
            </span>
            <h2 className="font-cormorant font-normal text-4xl">CUSTOMER REVIEWS</h2>
          </div>
          <div className="flex items-center gap-3">
            <StarRow rating={product.ratings || 0} />
            <span className="text-xs font-semibold">
              {product.ratings ?? 0} / 5 ({reviews.length || product.numReviews || 0})
            </span>
          </div>
        </div>

        {/* Add Review Form */}
        <div className="bg-[#FAFAFA] border border-gray-100 rounded-sm p-6 md:p-8 mb-12">
          <h3 className="text-xs font-bold tracking-widest uppercase mb-4">Write a Review</h3>
          {isAuthenticated ? (
            <form onSubmit={handleSubmitReview} className="space-y-4">
              {reviewStatus && (
                <p
                  className={`text-xs px-3 py-2 rounded-sm border ${
                    reviewStatus.type === "success"
                      ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                      : "bg-red-50 text-red-700 border-red-200"
                  }`}
                >
                  {reviewStatus.text}
                </p>
              )}
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-semibold uppercase tracking-widest text-gray-500 mr-2">
                  Rating:
                </span>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    className="cursor-pointer p-0.5"
                    aria-label={`Rate ${star} stars`}
                  >
                    <Star
                      className={`w-5 h-5 ${
                        star <= reviewRating ? "fill-black text-black" : "text-gray-300"
                      }`}
                    />
                  </button>
                ))}
              </div>
              <textarea
                rows={3}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share your experience with this product..."
                className="w-full bg-white border border-gray-200 rounded-sm p-3 text-sm outline-none focus:border-black"
              />
              <button
                type="submit"
                disabled={reviewSubmitting}
                className="bg-[#1D1D1D] text-white px-8 py-3 rounded-full text-[10px] font-bold tracking-widest uppercase hover:bg-black transition-colors cursor-pointer disabled:opacity-50"
              >
                {reviewSubmitting ? "POSTING..." : "POST REVIEW"}
              </button>
            </form>
          ) : (
            <p className="text-xs text-gray-500">
              Please{" "}
              <Link href={`/login?redirect=${encodeURIComponent(`/product?id=${product._id}`)}`} className="underline text-black font-semibold">
                sign in
              </Link>{" "}
              to leave a review.
            </p>
          )}
        </div>

        {reviews.length === 0 ? (
          <p className="text-sm text-gray-400">No reviews yet. Be the first to review {product.name}.</p>
        ) : (
          <div className="divide-y divide-gray-100">
            {reviews.map((rev) => (
              <div key={rev._id} className="py-6">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold">{rev.name}</span>
                    {rev.isVerifiedPurchase && (
                      <span className="text-[9px] uppercase tracking-widest bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-sm font-bold">
                        Verified Purchase
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] text-gray-400">
                    {new Date(rev.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <StarRow rating={rev.rating} />
                <p className="text-sm text-gray-600 mt-3 leading-relaxed">{rev.comment}</p>
                {rev.adminReply && (
                  <div className="mt-3 ml-4 pl-4 border-l-2 border-black bg-[#FAFAFA] py-2.5 px-3 rounded-r-sm">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-black mb-1">
                      Store Response
                    </p>
                    <p className="text-xs text-gray-600 leading-relaxed">{rev.adminReply}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-8 py-24">
          <div className="flex items-end justify-between mb-12">
            <div>
              <span className="text-[10px] font-bold tracking-widest uppercase text-gray-400 block mb-2">
                COMPLETE YOUR ROUTINE
              </span>
              <h2 className="font-cormorant font-normal text-4xl md:text-5xl">
                YOU MIGHT ALSO LIKE
              </h2>
            </div>
            <Link
              href="/makeup"
              className="hidden md:block text-xs font-semibold tracking-widest border-b border-black pb-1 hover:text-gray-600 hover:border-gray-600 transition-colors uppercase"
            >
              SHOP ALL
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {relatedProducts.map((item) => (
              <div key={item._id} className="group flex flex-col">
                <Link
                  href={`/product?id=${item._id}`}
                  className="w-full aspect-square bg-[#F5F5F5] mb-4 rounded-sm relative overflow-hidden flex items-center justify-center"
                >
                  {item.images?.[0] ? (
                    <img
                      src={item.images[0]}
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                  ) : (
                    <div className="text-xs font-serif text-gray-400">{item.name}</div>
                  )}
                </Link>

                <div className="flex justify-between items-start mt-auto">
                  <div>
                    <Link
                      href={`/product?id=${item._id}`}
                      className="text-sm font-medium mb-1 line-clamp-1 group-hover:opacity-70 transition-opacity block"
                    >
                      {item.name}
                    </Link>
                    <div className="flex items-center gap-1 mb-2">
                      <Star className="w-3 h-3 fill-[#111111] text-[#111111]" />
                      <span className="text-[11px] font-semibold text-[#111111] leading-none">
                        {item.ratings ?? 0}
                      </span>
                      <span className="text-[10px] text-gray-400 ml-1 font-medium">
                        ({item.numReviews ?? 0})
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-gray-800">{formatPrice(item.sellingPrice)}</p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Add ${item.name} to bag`}
                    onClick={() =>
                      addItem(
                        {
                          id: item._id,
                          name: item.name,
                          price: item.sellingPrice,
                          mrpPrice: item.mrpPrice,
                          image: item.images?.[0],
                        },
                        1,
                        true
                      )
                    }
                    className="text-black hover:bg-black hover:text-white p-2 border border-gray-200 rounded-full hover:border-black transition-colors self-end mt-2 cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4" strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <Footer />
    </div>
  );
}

export default function ProductDetail() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <ProductDetailContent />
    </Suspense>
  );
}
