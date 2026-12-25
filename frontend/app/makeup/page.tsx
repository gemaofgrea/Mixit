"use client";

import { useState, useEffect, Suspense, useMemo } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { ShoppingBag, ChevronDown, Check, Heart, Star } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { productApi } from "@/lib/api";
import { Product, SubCategory } from "@/types/product";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useCurrency } from "@/context/CurrencyContext";

const DEFAULT_TABS = ["ALL", "FACE", "EYES", "LIPS", "BROWS"];
const FINISH_OPTIONS = ["Matte", "Dewy", "Satin", "Metallic"];

function MakeupCatalogContent() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category") || "";
  const searchParam = searchParams.get("search") || "";

  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { formatPrice } = useCurrency();

  const [products, setProducts] = useState<Product[]>([]);
  const [subcategories, setSubcategories] = useState<string[]>(DEFAULT_TABS);
  const [activeSubcategory, setActiveSubcategory] = useState<string>("ALL");
  const [activeSort, setActiveSort] = useState<string>("Recommended");
  const [selectedFinishes, setSelectedFinishes] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const sortOptions = [
    { label: "Recommended", value: "" },
    { label: "Newest", value: "newest" },
    { label: "Top Rated", value: "rating" },
    { label: "Price: Low to High", value: "price-low" },
    { label: "Price: High to Low", value: "price-high" },
  ];

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [categoryParam, searchParam, activeSubcategory, activeSort, maxPrice, inStockOnly]);

  // Fetch subcategories when category changes
  useEffect(() => {
    let isMounted = true;
    const catQuery = categoryParam || undefined;
    productApi
      .getSubCategories(catQuery)
      .then((subRes) => {
        if (isMounted && subRes?.data && subRes.data.length > 0) {
          const fetchedNames = Array.from(
            new Set(subRes.data.map((s: SubCategory) => s.name.toUpperCase()))
          );
          setSubcategories(["ALL", ...fetchedNames]);
        } else if (isMounted) {
          setSubcategories(DEFAULT_TABS);
        }
      })
      .catch(() => {
        if (isMounted) setSubcategories(DEFAULT_TABS);
      });
    return () => {
      isMounted = false;
    };
  }, [categoryParam]);

  // Fetch products from API
  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    setError(null);

    const sortParam = sortOptions.find((o) => o.label === activeSort)?.value || undefined;

    productApi
      .getProducts({
        category: categoryParam || undefined,
        subcategory: activeSubcategory !== "ALL" ? activeSubcategory : undefined,
        name: searchParam || undefined,
        maxPrice: maxPrice ?? undefined,
        inStock: inStockOnly || undefined,
        sort: sortParam,
        page,
        limit: 12,
      })
      .then((res) => {
        if (!isMounted) return;
        setProducts(res?.data || []);
        setTotalPages(Math.max(1, res?.pagination?.total_pages || 1));
      })
      .catch((err: any) => {
        if (!isMounted) return;
        setError(err.message || "Unable to load products.");
        setProducts([]);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [categoryParam, searchParam, activeSubcategory, activeSort, maxPrice, inStockOnly, page]);

  // Client-side finish keyword match when user selects finish filters
  const displayedProducts = useMemo(() => {
    if (selectedFinishes.length === 0) return products;
    return products.filter((p) => {
      const hay = `${p.name} ${p.description}`.toLowerCase();
      return selectedFinishes.some((f) => hay.includes(f.toLowerCase()));
    });
  }, [products, selectedFinishes]);

  const toggleFinish = (finish: string) => {
    setSelectedFinishes((prev) =>
      prev.includes(finish) ? prev.filter((f) => f !== finish) : [...prev, finish]
    );
  };

  const clearFilters = () => {
    setActiveSubcategory("ALL");
    setActiveSort("Recommended");
    setSelectedFinishes([]);
    setMaxPrice(null);
    setInStockOnly(false);
  };

  const pageTitle = searchParam
    ? `SEARCH: ${searchParam}`
    : categoryParam
    ? categoryParam.replace(/-/g, " ").toUpperCase()
    : "ALL PRODUCTS";

  const getCardSizeClass = (index: number) => {
    if (index % 8 === 0) return "col-span-1 md:col-span-2 aspect-[2/1] md:aspect-[4/3]";
    return "col-span-1 aspect-square md:aspect-[3/4]";
  };

  return (
    <div className="min-h-screen bg-white text-[#111111] flex flex-col">
      <Header />

      <main className="flex-grow max-w-7xl mx-auto w-full px-6 md:px-8 pt-10 pb-32">
        {/* Breadcrumbs */}
        <div className="flex items-center gap-2 text-[10px] font-semibold tracking-widest text-gray-400 uppercase mb-12">
          <Link href="/shop" className="hover:text-black transition-colors">
            CATEGORIES
          </Link>
          <span>/</span>
          <span className="text-black">{pageTitle}</span>
        </div>

        {/* Title */}
        <h1 className="font-cormorant font-normal text-5xl md:text-7xl mb-12 tracking-wide uppercase">
          {pageTitle}
        </h1>

        {/* Filters & Tabs */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-12 border-b border-gray-100 pb-4 relative">
          <div className="flex items-center gap-8 overflow-x-auto pb-4 md:pb-0 no-scrollbar">
            {subcategories.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveSubcategory(tab)}
                className={`text-xs font-semibold tracking-widest uppercase whitespace-nowrap transition-colors pb-1 cursor-pointer ${
                  activeSubcategory === tab
                    ? "text-black border-b border-black"
                    : "text-gray-400 hover:text-black"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="relative mt-4 md:mt-0">
            <button
              type="button"
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className="flex items-center gap-2 text-xs font-semibold tracking-widest uppercase hover:opacity-70 cursor-pointer"
            >
              FILTERS &amp; SORT
              {(selectedFinishes.length > 0 || maxPrice !== null || inStockOnly) && (
                <span className="w-1.5 h-1.5 rounded-full bg-black" />
              )}
              <ChevronDown
                className={`w-4 h-4 transition-transform ${isFilterOpen ? "rotate-180" : ""}`}
                strokeWidth={1.5}
              />
            </button>

            {isFilterOpen && (
              <div className="absolute right-0 top-full mt-4 w-72 bg-white border border-gray-100 shadow-xl rounded-sm z-50 p-6 flex flex-col gap-6">
                <div>
                  <h4 className="text-[10px] font-semibold tracking-widest text-gray-400 uppercase mb-3">
                    Sort By
                  </h4>
                  <div className="flex flex-col gap-2.5">
                    {sortOptions.map((option) => (
                      <button
                        key={option.label}
                        type="button"
                        onClick={() => {
                          setActiveSort(option.label);
                          setIsFilterOpen(false);
                        }}
                        className="flex items-center justify-between text-xs tracking-widest text-left hover:text-gray-500 transition-colors uppercase cursor-pointer"
                      >
                        <span>{option.label}</span>
                        <Check
                          className={`w-3 h-3 ${activeSort === option.label ? "text-black opacity-100" : "opacity-0"}`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border-t border-gray-100 pt-4">
                  <h4 className="text-[10px] font-semibold tracking-widest text-gray-400 uppercase mb-3">
                    Max Price
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {[15, 25, 50, 100].map((price) => (
                      <button
                        key={price}
                        type="button"
                        onClick={() => setMaxPrice(maxPrice === price ? null : price)}
                        className={`text-[10px] px-3 py-1.5 rounded-full border cursor-pointer transition-colors ${
                          maxPrice === price
                            ? "bg-black text-white border-black"
                            : "border-gray-200 text-gray-600 hover:border-black"
                        }`}
                      >
                        Under ${price}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border-t border-gray-100 pt-4">
                  <h4 className="text-[10px] font-semibold tracking-widest text-gray-400 uppercase mb-3">
                    Finish
                  </h4>
                  <div className="flex flex-col gap-2">
                    {FINISH_OPTIONS.map((finish) => (
                      <label
                        key={finish}
                        className="flex items-center gap-2.5 cursor-pointer text-xs uppercase tracking-wider text-gray-600 hover:text-black"
                      >
                        <input
                          type="checkbox"
                          checked={selectedFinishes.includes(finish)}
                          onChange={() => toggleFinish(finish)}
                          className="rounded-sm border-gray-300 accent-black cursor-pointer w-3.5 h-3.5"
                        />
                        <span>{finish}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <label className="border-t border-gray-100 pt-4 flex items-center gap-2.5 cursor-pointer text-xs uppercase tracking-wider text-gray-700">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                    className="accent-black w-3.5 h-3.5 cursor-pointer"
                  />
                  <span>In Stock Only</span>
                </label>

                <button
                  type="button"
                  onClick={() => {
                    clearFilters();
                    setIsFilterOpen(false);
                  }}
                  className="text-[10px] font-bold tracking-widest uppercase text-gray-500 hover:text-black border-t border-gray-100 pt-3 text-left cursor-pointer"
                >
                  Clear All Filters
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Loading / Error / Empty / Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 animate-pulse">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="flex flex-col">
                <div className="w-full aspect-square bg-gray-100 rounded-sm mb-4" />
                <div className="h-4 bg-gray-100 w-3/4 mb-2" />
                <div className="h-3 bg-gray-100 w-1/3" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="py-24 text-center">
            <h3 className="font-cormorant text-3xl mb-2">Unable to load products</h3>
            <p className="text-xs text-gray-400 uppercase tracking-widest mb-6">{error}</p>
            <button
              type="button"
              onClick={() => setPage(1)}
              className="border border-black px-6 py-2.5 rounded-full text-[10px] font-bold tracking-widest uppercase hover:bg-black hover:text-white transition-colors cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : displayedProducts.length === 0 ? (
          <div className="py-24 text-center">
            <h3 className="font-cormorant text-3xl mb-2">No products found</h3>
            <p className="text-xs text-gray-400 uppercase tracking-widest mb-6">
              Try adjusting your subcategory, search term, or filters.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="border border-black px-6 py-2.5 rounded-full text-[10px] font-bold tracking-widest uppercase hover:bg-black hover:text-white transition-colors cursor-pointer"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-x-8 gap-y-12">
            {displayedProducts.map((product, idx) => {
              const sizeClass = getCardSizeClass(idx);
              const liked = isWishlisted(product._id);
              const imageUrl = product.images?.[0];

              return (
                <div key={product._id} className={`group flex flex-col ${sizeClass}`}>
                  <Link
                    href={`/product?id=${product._id}`}
                    className="w-full h-full bg-[#F5F5F5] mb-4 rounded-sm relative overflow-hidden flex items-center justify-center"
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        toggleWishlist(product);
                      }}
                      aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
                      className="absolute top-4 right-4 z-20 text-gray-400 hover:text-red-500 hover:scale-110 transition-all bg-white/80 hover:bg-white rounded-full p-2 backdrop-blur-sm shadow-sm cursor-pointer"
                    >
                      <Heart
                        className={`w-4 h-4 ${liked ? "fill-red-500 text-red-500" : ""}`}
                        strokeWidth={1.5}
                      />
                    </button>

                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        loading="lazy"
                      />
                    ) : (
                      <div className="text-gray-400 font-sans text-[10px] uppercase tracking-widest opacity-40">
                        {product.name}
                      </div>
                    )}

                    {product.mrpPrice > product.sellingPrice && (
                      <span className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm text-[9px] font-bold tracking-widest px-2.5 py-1 rounded-sm uppercase">
                        SALE
                      </span>
                    )}
                  </Link>

                  <div className="flex justify-between items-start mt-auto">
                    <div>
                      <Link
                        href={`/product?id=${product._id}`}
                        className="text-sm font-medium mb-1 line-clamp-1 group-hover:opacity-70 transition-opacity block"
                      >
                        {product.name}
                      </Link>
                      <div className="flex items-center gap-1 mb-2 mt-1">
                        <Star className="w-3 h-3 fill-[#111111] text-[#111111]" />
                        <span className="text-[11px] font-semibold text-[#111111] leading-none">
                          {product.ratings ?? 0}
                        </span>
                        <span className="text-[10px] text-gray-400 font-medium leading-none ml-1">
                          ({product.numReviews ?? 0})
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-gray-900">
                          {formatPrice(product.sellingPrice)}
                        </p>
                        {product.mrpPrice > product.sellingPrice && (
                          <p className="text-xs text-gray-400 line-through">{formatPrice(product.mrpPrice)}</p>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        addItem(
                          {
                            id: product._id,
                            name: product.name,
                            price: product.sellingPrice,
                            mrpPrice: product.mrpPrice,
                            image: imageUrl,
                          },
                          1,
                          true
                        )
                      }
                      aria-label={`Add ${product.name} to cart`}
                      className="text-black hover:bg-black hover:text-white p-2 border border-gray-200 rounded-full hover:border-black transition-colors self-end mt-2 cursor-pointer"
                    >
                      <ShoppingBag className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Real Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-6 mt-24 text-xs font-semibold tracking-widest text-gray-400">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="hover:text-black disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed uppercase"
            >
              Prev
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pNum) => (
              <button
                key={pNum}
                type="button"
                onClick={() => setPage(pNum)}
                className={`cursor-pointer transition-colors ${
                  page === pNum ? "text-black border-b border-black pb-1" : "hover:text-black"
                }`}
              >
                {pNum}
              </button>
            ))}
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="hover:text-black disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed uppercase"
            >
              Next
            </button>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default function MakeupCategory() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <MakeupCatalogContent />
    </Suspense>
  );
}
