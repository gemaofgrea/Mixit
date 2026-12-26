"use client";

import { useEffect, useState, useMemo, useRef, useCallback } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { ArrowLeft, ArrowRight, Sparkles, Check, ShoppingBag, Heart, Star } from "lucide-react";
import Link from "next/link";
import { API_BASE_URL, productApi } from "@/lib/api";
import { Product } from "@/types/product";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useCurrency } from "@/context/CurrencyContext";

export default function SkinAnalysisPage() {
  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { formatPrice } = useCurrency();

  const [step, setStep] = useState(0);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [recommendations, setRecommendations] = useState<Product[]>([]);
  const [matchedAdvice, setMatchedAdvice] = useState<string>("");

  const [cmsRules, setCmsRules] = useState<Array<{ title: string; data?: { keyword?: string; advice?: string } }>>([]);
  const rulesPromiseRef = useRef<Promise<Array<{ title: string; data?: { keyword?: string; advice?: string } }>> | null>(null);

  const loadRules = useCallback(() => {
    if (!rulesPromiseRef.current) {
      rulesPromiseRef.current = fetch(`${API_BASE_URL}/content/cms/skin-rule`)
        .then((r) => (r.ok ? r.json() : null))
        .then((json) => {
          const list = Array.isArray(json?.data) ? json.data : [];
          setCmsRules(list);
          return list;
        })
        .catch(() => []);
    }
    return rulesPromiseRef.current;
  }, []);

  useEffect(() => {
    loadRules();
  }, [loadRules]);

  const fetchRecommendations = async (finalAnswers: Record<number, string>) => {
    try {
      const rules = cmsRules.length > 0 ? cmsRules : await loadRules();
      const concern = (finalAnswers[1] || "").toLowerCase();
      const matchedRule = rules.find((r) => concern.includes(r.title.toLowerCase()));
      setMatchedAdvice(matchedRule?.data?.advice || "");
      const keyword =
        matchedRule?.data?.keyword ||
        (concern.includes("acne")
          ? "serum"
          : concern.includes("dry")
          ? "cream"
          : concern.includes("aging")
          ? "lifting"
          : "");
      const res = await productApi.getProducts({
        name: keyword || undefined,
        limit: 3,
        sort: "rating",
      });
      if (res?.data && res.data.length >= 3) {
        setRecommendations(res.data.slice(0, 3));
      } else {
        const allRes = await productApi.getProducts({ limit: 3, sort: "rating" });
        setRecommendations((allRes?.data || []).slice(0, 3));
      }
    } catch {
      setRecommendations([]);
    }
  };

  const handleNext = (answer: string) => {
    const updated = { ...answers, [step]: answer };
    setAnswers(updated);
    if (step < 3) {
      setStep(step + 1);
    } else {
      setStep(4);
      setIsAnalyzing(true);
      fetchRecommendations(updated);
      setTimeout(() => {
        setIsAnalyzing(false);
        setStep(5);
      }, 1800);
    }
  };

  const diagnosis = useMemo(() => {
    const feel = answers[2] || "";
    const sensitivity = answers[3] || "";
    const skinType = feel.includes("oily")
      ? feel.includes("T-zone")
        ? "Combination"
        : "Oily / Balanced"
      : feel.includes("Dry")
      ? "Dry / Dehydrated"
      : "Normal";
    const sensitiveTag = sensitivity.includes("Frequently")
      ? "Highly Sensitive"
      : sensitivity.includes("Sometimes")
      ? "Moderately Sensitive"
      : "Resilient";
    return {
      skinType: `${skinType} • ${sensitiveTag}`,
      primaryConcern: answers[1] || "Daily Radiance & Barrier Care",
    };
  }, [answers]);

  const totalPrice = useMemo(
    () => recommendations.reduce((sum, p) => sum + p.sellingPrice, 0),
    [recommendations]
  );

  const handleAddAllToCart = () => {
    recommendations.forEach((p, idx) => {
      addItem(
        {
          id: p._id,
          name: p.name,
          price: p.sellingPrice,
          mrpPrice: p.mrpPrice,
          image: p.images?.[0],
        },
        1,
        idx === recommendations.length - 1
      );
    });
  };

  const stepLabels = ["STEP 1: CLEANSE", "STEP 2: TREAT", "STEP 3: HYDRATE"];

  return (
    <div className="min-h-screen bg-white text-[#111111] flex flex-col">
      <Header />
      <main className="flex-grow max-w-7xl mx-auto w-full px-4 md:px-8 pt-20 pb-32 flex flex-col items-center justify-center relative min-h-[70vh]">
        {step === 0 && (
          <div className="flex flex-col lg:flex-row items-center gap-16 w-full">
            <div className="w-full lg:w-1/2 flex flex-col items-start">
              <p className="text-[10px] font-semibold tracking-[0.2em] text-gray-400 mb-6 uppercase">
                Personalized Routine
              </p>
              <h1 className="font-cormorant font-normal text-5xl md:text-6xl tracking-wide mb-8 leading-[1.1]">
                DISCOVER YOUR IDEAL SKINCARE
              </h1>
              <p className="text-sm text-gray-600 leading-relaxed mb-10 max-w-md">
                Take our 3-step quiz designed by dermatologists to analyze your unique skin profile. We&apos;ll curate a targeted regimen tailored to your answers.
              </p>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="bg-[#1D1D1D] text-white px-10 py-4 rounded-full text-xs font-semibold tracking-widest hover:bg-black transition-colors w-full md:w-auto flex items-center justify-center gap-4 group cursor-pointer"
              >
                START ANALYSIS
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>

            <div className="w-full lg:w-1/2">
              <div className="w-full max-w-md mx-auto aspect-square bg-gradient-to-tr from-[#EAEFF3] to-[#F3EAEB] rounded-full flex items-center justify-center relative shadow-inner overflow-hidden">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 border border-gray-300 rounded-full" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 border border-gray-400 rounded-full" />
                <Sparkles className="w-12 h-12 text-gray-800 z-10" strokeWidth={1} />
              </div>
            </div>
          </div>
        )}

        {step > 0 && step < 4 && (
          <div className="w-full max-w-2xl mx-auto flex flex-col">
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="self-start mb-10 flex items-center gap-2 text-[10px] font-semibold tracking-widest uppercase text-gray-400 hover:text-black cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> BACK
            </button>

            <div className="flex gap-2 mb-12">
              {[1, 2, 3].map((s) => (
                <div
                  key={s}
                  className={`h-1 flex-1 rounded-full transition-colors duration-500 ${
                    step >= s ? "bg-black" : "bg-gray-200"
                  }`}
                />
              ))}
            </div>

            {step === 1 && (
              <div>
                <h2 className="font-cormorant font-normal text-3xl md:text-4xl mb-12 text-center">
                  What is your primary skin concern?
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {["Acne & Blemishes", "Fine Lines & Aging", "Dryness & Flaking", "Dullness & Pigmentation"].map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleNext(opt)}
                      className="border border-gray-200 p-6 rounded-sm text-sm font-semibold hover:border-black hover:bg-gray-50 transition-all text-center tracking-widest uppercase cursor-pointer"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 2 && (
              <div>
                <h2 className="font-cormorant font-normal text-3xl md:text-4xl mb-12 text-center">
                  How does your skin feel by midday?
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {["Very shiny and oily", "Dry and tight", "Oily in T-zone only", "Comfortable and normal"].map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleNext(opt)}
                      className="border border-gray-200 p-6 rounded-sm text-sm font-semibold hover:border-black hover:bg-gray-50 transition-all text-center tracking-widest uppercase cursor-pointer"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 3 && (
              <div>
                <h2 className="font-cormorant font-normal text-3xl md:text-4xl mb-12 text-center">
                  How sensitive is your skin?
                </h2>
                <div className="flex flex-col gap-4">
                  {["Rarely reacts to new products", "Sometimes experiences redness or stinging", "Frequently reacts to weather or products"].map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleNext(opt)}
                      className="border border-gray-200 p-6 rounded-sm text-sm font-semibold hover:border-black hover:bg-gray-50 transition-all text-left tracking-widest uppercase cursor-pointer"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {step === 4 && isAnalyzing && (
          <div className="flex flex-col items-center justify-center min-h-[40vh]">
            <div className="relative w-32 h-32 mb-8">
              <div className="absolute inset-0 border-2 border-gray-100 rounded-full" />
              <div className="absolute inset-0 border-2 border-black rounded-full border-t-transparent animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Sparkles className="w-8 h-8 text-black animate-pulse" strokeWidth={1.5} />
              </div>
            </div>
            <h2 className="font-serif text-2xl tracking-wide mb-4 text-center">
              Analyzing your profile...
            </h2>
            <p className="text-xs text-gray-500 tracking-widest uppercase text-center animate-pulse">
              Matching ingredients to {answers[1] || "your goals"}
            </p>
          </div>
        )}

        {step === 5 && !isAnalyzing && (
          <div className="w-full">
            <div className="text-center mb-14">
              <div className="w-16 h-16 bg-black text-white rounded-full flex items-center justify-center mx-auto mb-6">
                <Check className="w-8 h-8" />
              </div>
              <h2 className="font-cormorant font-normal text-4xl md:text-5xl mb-4">
                YOUR PERFECT ROUTINE
              </h2>
              <p className="text-xs font-bold tracking-widest uppercase text-gray-500 mb-3">
                Profile: {diagnosis.skinType} &bull; Primary Focus: {diagnosis.primaryConcern}
              </p>
              {matchedAdvice && (
                <p className="text-sm text-gray-600 max-w-xl mx-auto mb-4 leading-relaxed bg-[#F8F9F8] border border-gray-100 rounded-sm px-5 py-3">
                  {matchedAdvice}
                </p>
              )}
              <button
                type="button"
                onClick={() => {
                  setStep(0);
                  setAnswers({});
                }}
                className="text-[10px] font-semibold tracking-widest uppercase border-b border-gray-300 pb-1 text-gray-500 hover:text-black hover:border-black transition-all cursor-pointer"
              >
                RETAKE QUIZ
              </button>
            </div>

            {recommendations.length === 0 ? (
              <div className="text-center py-12 border border-gray-200 rounded-sm max-w-2xl mx-auto">
                <p className="text-sm text-gray-500 mb-6">
                  No matching products are available in the catalog yet. Browse the full shop once inventory is added.
                </p>
                <Link
                  href="/shop"
                  className="inline-block bg-[#1D1D1D] text-white px-10 py-3.5 rounded-full text-[10px] font-semibold tracking-widest hover:bg-black transition-colors uppercase"
                >
                  EXPLORE SHOP
                </Link>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
                  {recommendations.map((product, idx) => {
                    const liked = isWishlisted(product._id);
                    return (
                      <div key={product._id} className="group flex flex-col h-full">
                        <span className="text-[10px] font-bold tracking-widest uppercase text-gray-400 mb-3">
                          {stepLabels[idx] || `STEP ${idx + 1}`}
                        </span>
                        <Link
                          href={`/product?id=${product._id}`}
                          className="block w-full aspect-square bg-[#F5F5F5] mb-4 rounded-sm relative overflow-hidden"
                        >
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              toggleWishlist(product);
                            }}
                            aria-label="Toggle wishlist"
                            className="absolute top-4 right-4 z-10 text-gray-400 hover:text-red-500 bg-white/80 rounded-full p-2 cursor-pointer"
                          >
                            <Heart className={`w-4 h-4 ${liked ? "fill-red-500 text-red-500" : ""}`} strokeWidth={1.5} />
                          </button>
                          {product.images?.[0] && (
                            <img
                              src={product.images[0]}
                              alt={product.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                          )}
                        </Link>
                        <div className="flex justify-between items-start mt-auto">
                          <div>
                            <h3 className="text-sm font-medium mb-1 line-clamp-1">{product.name}</h3>
                            <div className="flex items-center gap-1 mb-2">
                              <Star className="w-3 h-3 fill-[#111111] text-[#111111]" />
                              <span className="text-[11px] font-semibold">{product.ratings ?? 0}</span>
                            </div>
                            <p className="text-sm font-semibold text-gray-800">{formatPrice(product.sellingPrice)}</p>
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
                                  image: product.images?.[0],
                                },
                                1,
                                true
                              )
                            }
                            aria-label={`Add ${product.name} to bag`}
                            className="text-black hover:bg-black hover:text-white p-2 border border-gray-200 rounded-full hover:border-black transition-colors self-end mt-2 cursor-pointer"
                          >
                            <ShoppingBag className="w-4 h-4" strokeWidth={1.5} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-16 text-center">
                  <button
                    type="button"
                    onClick={handleAddAllToCart}
                    className="bg-[#1D1D1D] text-white px-12 py-4 rounded-full text-[10px] font-semibold tracking-widest hover:bg-black transition-colors uppercase cursor-pointer"
                  >
                    ADD ALL TO CART ({formatPrice(totalPrice)})
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
