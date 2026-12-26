"use client";

import { X, CreditCard, ArrowLeft, Check, Truck, ShieldCheck } from "lucide-react";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useCurrency } from "@/context/CurrencyContext";
import { useStoreSettings } from "@/context/StoreSettingsContext";
import { orderApi } from "@/lib/api";

export default function CheckoutModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { user, isAuthenticated, login, logout, refreshUser } = useAuth();
  const { items, subtotal, discount, promoCode, total, clearCart } = useCart();
  const { formatPrice } = useCurrency();
  const { settings } = useStoreSettings();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [signInEmail, setSignInEmail] = useState("");
  const [signInPassword, setSignInPassword] = useState("");
  const [signInLoading, setSignInLoading] = useState(false);
  const [error, setError] = useState("");
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [createdOrderId, setCreatedOrderId] = useState<string | null>(null);

  // Step 1: Details
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [referral, setReferral] = useState("");
  const [orderFor, setOrderFor] = useState<"self" | "other">("self");

  // Step 2: Delivery
  const [country, setCountry] = useState("United States");
  const [address, setAddress] = useState("");
  const [pincode, setPincode] = useState("");
  const [deliveryInstructions, setDeliveryInstructions] = useState("");
  const [showInstructions, setShowInstructions] = useState(false);
  const [deliveryMethod, setDeliveryMethod] = useState<"original" | "express">("original");

  // Step 3: Payment
  const [paymentMethod, setPaymentMethod] = useState<"card" | "upi" | "cod">("card");
  const [cardName, setCardName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvc, setCardCvc] = useState("");
  const [upiId, setUpiId] = useState("");
  const [redeemEnabled, setRedeemEnabled] = useState(false);

  // Autofill from authenticated user when opened
  useEffect(() => {
    if (isOpen && user) {
      setEmail((prev) => prev || user.email || "");
      setFirstName((prev) => prev || user.firstName || "");
      setLastName((prev) => prev || user.lastName || "");
      setPhone((prev) => prev || user.phoneNo || "");
      setAddress((prev) => prev || user.deliveryAddress || user.address || "");
      setPincode((prev) => prev || user.pincode || "");
    }
  }, [isOpen, user]);

  useEffect(() => {
    if (!isOpen) {
      setError("");
      setIsSigningIn(false);
      if (step === 4) {
        setStep(1);
        setCreatedOrderId(null);
      }
    }
  }, [isOpen, step]);

  const enabledPaymentMethods = [
    ...(settings.enableCard ? [{ id: "card" as const, label: "Card" }] : []),
    ...(settings.enableUpi ? [{ id: "upi" as const, label: "UPI" }] : []),
    ...(settings.enableCod ? [{ id: "cod" as const, label: "Cash on Delivery" }] : []),
  ];

  useEffect(() => {
    if (enabledPaymentMethods.length > 0 && !enabledPaymentMethods.some((m) => m.id === paymentMethod)) {
      setPaymentMethod(enabledPaymentMethods[0].id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings.enableCard, settings.enableUpi, settings.enableCod, paymentMethod]);

  if (!isOpen) return null;

  const pointsPerDollar = Math.max(1, Number(settings.pointsPerDollarRedeemed ?? 20));
  const availablePoints = user?.loyaltyPoints ?? 0;
  const maxRedeemablePoints = Math.min(
    Math.floor(availablePoints / pointsPerDollar) * pointsPerDollar,
    Math.floor(total) * pointsPerDollar
  );
  const pointsToRedeem = redeemEnabled ? maxRedeemablePoints : 0;
  const pointsDiscount = Math.round((pointsToRedeem / pointsPerDollar) * 100) / 100;
  const payableAfterPoints = Math.max(0, Math.round((total - pointsDiscount) * 100) / 100);

  const freeThreshold = Number(settings.freeShippingThreshold ?? 50);
  const stdFee = Number(settings.standardShippingFee ?? 5);
  const expFee = Number(settings.expressShippingFee ?? 15);
  const shippingFee =
    deliveryMethod === "express" ? expFee : payableAfterPoints >= freeThreshold || payableAfterPoints === 0 ? 0 : stdFee;
  const finalTotal = Math.round((payableAfterPoints + shippingFee) * 100) / 100;

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSignInLoading(true);
    try {
      const res = await login({ email: signInEmail.trim(), password: signInPassword });
      if (res.success) {
        setIsSigningIn(false);
        setSignInPassword("");
      } else {
        setError(res.error || "Invalid email or password.");
      }
    } finally {
      setSignInLoading(false);
    }
  };

  const handleContinueToDelivery = () => {
    setError("");
    if (!isAuthenticated) {
      setError("Please sign in to complete your order.");
      setIsSigningIn(true);
      return;
    }
    if (!email.trim() || !firstName.trim() || !lastName.trim() || !phone.trim()) {
      setError("Please fill in all required contact fields.");
      return;
    }
    if (!/^[\w.-]+@[\w.-]+\.\w+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    setStep(2);
  };

  const handleContinueToPayment = () => {
    setError("");
    if (!address.trim() || !pincode.trim()) {
      setError("Please enter your delivery address and postal code.");
      return;
    }
    setStep(3);
  };

  const handlePlaceOrder = async () => {
    setError("");
    if (items.length === 0) {
      setError("Your cart is empty.");
      return;
    }
    if (paymentMethod === "card") {
      if (!cardName.trim() || cardNumber.replace(/\s/g, "").length < 12 || !cardExpiry.trim() || cardCvc.trim().length < 3) {
        setError("Please enter valid card details.");
        return;
      }
    }
    if (paymentMethod === "upi" && !upiId.includes("@")) {
      setError("Please enter a valid UPI ID (e.g. name@upi).");
      return;
    }
    if (!isAuthenticated) {
      setError("Please sign in to place your order.");
      setStep(1);
      setIsSigningIn(true);
      return;
    }

    setIsPlacingOrder(true);
    try {
      const res = await orderApi.createOrder({
        orderFor,
        recipient: {
          name: `${firstName.trim()} ${lastName.trim()}`,
          email: email.trim(),
          phone: phone.trim(),
          address: `${address.trim()}, ${country}${deliveryInstructions.trim() ? ` (${deliveryInstructions.trim()})` : ""}`,
          pin: pincode.trim(),
        },
        amount: finalTotal,
        deliveryMethod,
        promoCode: promoCode || undefined,
        redeemPoints: pointsToRedeem > 0 ? pointsToRedeem : undefined,
        items: items.map((item) => ({
          productId: item.id,
          name: item.name,
          image: item.image,
          quantity: item.quantity,
          price: item.price,
          shade: item.shade,
          size: item.size,
        })),
      });

      setCreatedOrderId(res.order?._id || "CONFIRMED");
      setRedeemEnabled(false);
      clearCart();
      await refreshUser();
      setStep(4);
    } catch (err: any) {
      setError(err.message || "Could not place order. Please try again.");
    } finally {
      setIsPlacingOrder(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px]" onClick={onClose} />

      <div className="relative w-full max-w-[480px] bg-white h-auto max-h-[90vh] shadow-2xl flex flex-col pt-8 pb-10 px-8 md:px-10 overflow-y-auto rounded-sm">
        {/* Top Navigation */}
        <div className="flex items-center justify-between mb-8">
          {step < 4 ? (
            <div className="flex items-center gap-2 text-[10px] font-bold tracking-widest uppercase text-gray-300">
              <button
                type="button"
                onClick={() => setStep(1)}
                className={step === 1 ? "text-black" : "hover:text-black transition-colors cursor-pointer"}
              >
                DETAILS
              </button>
              <span>&gt;</span>
              <button
                type="button"
                onClick={() => step > 1 && setStep(2)}
                className={step === 2 ? "text-black" : step > 1 ? "hover:text-black transition-colors cursor-pointer" : ""}
              >
                DELIVERY
              </button>
              <span>&gt;</span>
              <button
                type="button"
                onClick={() => step > 2 && setStep(3)}
                className={step === 3 ? "text-black" : step > 2 ? "hover:text-black transition-colors cursor-pointer" : ""}
              >
                PAYMENT
              </button>
            </div>
          ) : (
            <span className="text-[10px] font-bold tracking-widest uppercase text-emerald-700">
              ORDER CONFIRMED
            </span>
          )}
          <button type="button" onClick={onClose} className="p-1 hover:opacity-70 transition-opacity cursor-pointer" aria-label="Close checkout">
            <X className="w-5 h-5" strokeWidth={1.5} />
          </button>
        </div>

        {error && (
          <div className="mb-5 bg-red-50 border border-red-200 text-red-700 text-xs px-3 py-2 rounded-sm">
            {error}
          </div>
        )}

        {/* Step 1: In-Modal Sign In */}
        {step === 1 && isSigningIn && (
          <div className="flex flex-col animate-in fade-in duration-300">
            <button
              type="button"
              onClick={() => {
                setError("");
                setIsSigningIn(false);
              }}
              className="self-start flex items-center gap-2 text-[10px] font-bold tracking-widest uppercase text-gray-400 hover:text-black transition-colors mb-6 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              BACK TO DETAILS
            </button>

            <h2 className="font-cormorant font-normal text-4xl mb-2">SIGN IN</h2>
            <p className="text-[10px] font-semibold text-gray-400 tracking-widest uppercase mb-8">
              Access saved address &amp; place your order
            </p>

            <form onSubmit={handleSignIn} className="flex flex-col gap-5 mb-6">
              <input
                type="email"
                placeholder="EMAIL*"
                required
                value={signInEmail}
                onChange={(e) => setSignInEmail(e.target.value)}
                className="w-full bg-transparent border-b border-gray-200 py-3 text-[11px] font-medium tracking-wider placeholder:text-gray-400 focus:outline-none focus:border-black transition-colors"
              />
              <input
                type="password"
                placeholder="PASSWORD*"
                required
                value={signInPassword}
                onChange={(e) => setSignInPassword(e.target.value)}
                className="w-full bg-transparent border-b border-gray-200 py-3 text-[11px] font-medium tracking-wider placeholder:text-gray-400 focus:outline-none focus:border-black transition-colors"
              />
              <div className="flex justify-between items-center text-[10px] tracking-widest uppercase">
                <Link href="/signup" onClick={onClose} className="text-gray-500 hover:text-black underline">
                  Create account
                </Link>
                <Link href="/login?mode=forgot" onClick={onClose} className="text-gray-400 hover:text-black">
                  Forgot?
                </Link>
              </div>
              <button
                type="submit"
                disabled={signInLoading}
                className="w-full bg-[#1D1D1D] text-white py-4 rounded-full text-[10px] font-bold tracking-widest hover:bg-black transition-colors uppercase mt-2 cursor-pointer disabled:opacity-50"
              >
                {signInLoading ? "SIGNING IN..." : "SIGN IN & AUTOFILL"}
              </button>
            </form>
          </div>
        )}

        {/* Step 1: DETAILS */}
        {step === 1 && !isSigningIn && (
          <div className="flex flex-col animate-in fade-in duration-300">
            <h2 className="font-cormorant font-normal text-5xl mb-6">DETAILS</h2>

            {isAuthenticated && user ? (
              <div className="bg-[#F8F9F8] p-4 rounded-sm border border-gray-200 flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center">
                    <Check className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[10px] font-bold tracking-widest uppercase text-black">
                      {`${user.firstName || ""} ${user.lastName || ""}`.trim() || "Member"}
                    </div>
                    <div className="text-[10px] text-gray-500">{user.email}</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => logout()}
                  className="text-[9px] font-bold tracking-widest uppercase text-gray-400 hover:text-black cursor-pointer"
                >
                  SIGN OUT
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3 text-[10px] font-bold tracking-widest uppercase mb-6">
                <span className="text-[#111111]">Purchased before?</span>
                <button
                  type="button"
                  onClick={() => setIsSigningIn(true)}
                  className="border-b border-gray-400 pb-0.5 text-gray-500 hover:text-black transition-colors cursor-pointer"
                >
                  SIGN IN
                </button>
              </div>
            )}

            <div className="flex flex-col gap-4 mb-8">
              <input
                type="email"
                placeholder="EMAIL*"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-transparent border-b border-gray-200 py-3 text-[11px] font-medium tracking-wider placeholder:text-gray-400 focus:outline-none focus:border-black transition-colors"
              />
              <div className="grid grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="FIRST NAME*"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full bg-transparent border-b border-gray-200 py-3 text-[11px] font-medium tracking-wider placeholder:text-gray-400 focus:outline-none focus:border-black transition-colors"
                />
                <input
                  type="text"
                  placeholder="LAST NAME*"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full bg-transparent border-b border-gray-200 py-3 text-[11px] font-medium tracking-wider placeholder:text-gray-400 focus:outline-none focus:border-black transition-colors"
                />
              </div>
              <input
                type="tel"
                placeholder="PHONE NUMBER*"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-transparent border-b border-gray-200 py-3 text-[11px] font-medium tracking-wider placeholder:text-gray-400 focus:outline-none focus:border-black transition-colors"
              />
              <select
                value={referral}
                onChange={(e) => setReferral(e.target.value)}
                className="w-full bg-transparent border-b border-gray-200 py-3 text-[10px] font-bold tracking-widest uppercase text-[#111111] focus:outline-none focus:border-black cursor-pointer"
              >
                <option value="">HOW DID YOU HEAR ABOUT US?</option>
                <option value="instagram">Instagram / Social Media</option>
                <option value="friend">Friend Recommendation</option>
                <option value="search">Search Engine</option>
                <option value="store">In-Store Visit</option>
              </select>
              <select
                value={orderFor}
                onChange={(e) => setOrderFor(e.target.value as "self" | "other")}
                className="w-full bg-transparent border-b border-gray-200 py-3 text-[10px] font-bold tracking-widest uppercase text-[#111111] focus:outline-none focus:border-black cursor-pointer"
              >
                <option value="self">WHO ARE YOU BUYING FOR TODAY? — MYSELF</option>
                <option value="other">BUYING AS A GIFT</option>
              </select>
            </div>

            <button
              type="button"
              onClick={handleContinueToDelivery}
              className="w-full bg-[#1D1D1D] text-white py-4 rounded-full text-[10px] font-bold tracking-widest hover:bg-black transition-colors uppercase cursor-pointer"
            >
              CONTINUE TO DELIVERY
            </button>
          </div>
        )}

        {/* Step 2: DELIVERY */}
        {step === 2 && (
          <div className="flex flex-col animate-in fade-in duration-300">
            <h2 className="font-cormorant font-normal text-5xl mb-6">DELIVERY</h2>

            <div className="flex flex-col gap-4 mb-6">
              <div>
                <label className="text-[10px] font-bold tracking-widest uppercase text-gray-500 block mb-1">
                  Country / Region
                </label>
                <select
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full bg-transparent border-b border-gray-200 py-2.5 text-xs font-medium focus:outline-none focus:border-black cursor-pointer"
                >
                  <option value="United States">United States</option>
                  <option value="Canada">Canada</option>
                  <option value="United Kingdom">United Kingdom</option>
                  <option value="France">France</option>
                  <option value="India">India</option>
                  <option value="Kazakhstan">Kazakhstan</option>
                </select>
              </div>

              <input
                type="text"
                placeholder="STREET ADDRESS, APT / SUITE*"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full bg-transparent border-b border-gray-200 py-3 text-[11px] font-medium tracking-wider placeholder:text-gray-400 focus:outline-none focus:border-black"
              />
              <input
                type="text"
                placeholder="POSTAL / ZIP CODE*"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                className="w-full bg-transparent border-b border-gray-200 py-3 text-[11px] font-medium tracking-wider placeholder:text-gray-400 focus:outline-none focus:border-black"
              />

              {/* Shipping Option */}
              <div className="pt-2">
                <span className="text-[10px] font-bold tracking-widest uppercase text-gray-500 block mb-3">
                  Shipping Method
                </span>
                <div className="flex flex-col gap-2.5">
                  <label
                    className={`flex items-center justify-between border rounded-sm p-3 cursor-pointer text-xs ${
                      deliveryMethod === "original" ? "border-black bg-gray-50" : "border-gray-200"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <input
                        type="radio"
                        checked={deliveryMethod === "original"}
                        onChange={() => setDeliveryMethod("original")}
                        className="accent-black"
                      />
                      <Truck className="w-4 h-4 text-gray-600" strokeWidth={1.5} />
                      <span>Standard Delivery (3–5 days)</span>
                    </span>
                    <span className="font-semibold">
                      {total >= freeThreshold ? "FREE" : formatPrice(stdFee)}
                    </span>
                  </label>
                  <label
                    className={`flex items-center justify-between border rounded-sm p-3 cursor-pointer text-xs ${
                      deliveryMethod === "express" ? "border-black bg-gray-50" : "border-gray-200"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <input
                        type="radio"
                        checked={deliveryMethod === "express"}
                        onChange={() => setDeliveryMethod("express")}
                        className="accent-black"
                      />
                      <Truck className="w-4 h-4 text-black" strokeWidth={1.5} />
                      <span>Express Delivery (1–2 days)</span>
                    </span>
                    <span className="font-semibold">{formatPrice(expFee)}</span>
                  </label>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowInstructions((v) => !v)}
                className="text-left text-[10px] font-bold tracking-widest uppercase text-gray-500 hover:text-black cursor-pointer pt-1"
              >
                {showInstructions ? "− HIDE DELIVERY INSTRUCTIONS" : "+ ADD DELIVERY INSTRUCTIONS"}
              </button>
              {showInstructions && (
                <input
                  type="text"
                  placeholder="Gate code, drop-off preference, etc."
                  value={deliveryInstructions}
                  onChange={(e) => setDeliveryInstructions(e.target.value)}
                  className="w-full bg-transparent border-b border-gray-200 py-2 text-xs focus:outline-none focus:border-black"
                />
              )}
            </div>

            <button
              type="button"
              onClick={handleContinueToPayment}
              className="w-full bg-[#1D1D1D] text-white py-4 rounded-full text-[10px] font-bold tracking-widest hover:bg-black transition-colors uppercase cursor-pointer"
            >
              CONTINUE TO PAYMENT
            </button>
          </div>
        )}

        {/* Step 3: PAYMENT */}
        {step === 3 && (
          <div className="flex flex-col animate-in fade-in duration-300">
            <h2 className="font-cormorant font-normal text-5xl mb-6">PAYMENT</h2>

            <div className="border-b border-gray-200 pb-4 mb-4 flex items-start justify-between text-[11px]">
              <div className="pr-4">
                <span className="text-[10px] font-bold tracking-widest uppercase block mb-1">
                  Deliver To
                </span>
                <p className="text-gray-500">
                  {firstName} {lastName} &bull; {address}, {country} {pincode}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="text-[10px] font-bold tracking-widest uppercase border-b border-gray-400 text-gray-500 hover:text-black cursor-pointer shrink-0"
              >
                CHANGE
              </button>
            </div>

            {/* Order Summary */}
            <div className="bg-[#FAFAFA] border border-gray-100 rounded-sm p-4 mb-5 text-xs space-y-1.5">
              <div className="flex justify-between text-gray-500">
                <span>Subtotal ({items.reduce((s, i) => s + i.quantity, 0)} items)</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Promo Discount</span>
                  <span>-{formatPrice(discount)}</span>
                </div>
              )}
              {pointsDiscount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Loyalty Points ({pointsToRedeem} pts)</span>
                  <span>-{formatPrice(pointsDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-500">
                <span>{deliveryMethod === "express" ? "Express Shipping" : "Standard Shipping"}</span>
                <span>{shippingFee === 0 ? "FREE" : formatPrice(shippingFee)}</span>
              </div>
              <div className="flex justify-between font-bold text-sm border-t border-gray-200 pt-2 mt-2">
                <span>Total</span>
                <span>{formatPrice(finalTotal)}</span>
              </div>
            </div>

            {isAuthenticated && maxRedeemablePoints >= 20 && (
              <label className="flex items-center justify-between border border-gray-200 bg-[#F8F9F8] rounded-sm px-3.5 py-2.5 mb-5 cursor-pointer text-xs">
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={redeemEnabled}
                    onChange={(e) => setRedeemEnabled(e.target.checked)}
                    className="accent-black w-3.5 h-3.5"
                  />
                  <span>
                    Redeem <strong>{maxRedeemablePoints} pts</strong> ({availablePoints} available)
                  </span>
                </span>
                <span className="font-bold text-emerald-700">-{formatPrice(maxRedeemablePoints / 20)}</span>
              </label>
            )}

            {/* Payment Option Selector */}
            <div className="flex gap-2 mb-5">
              {enabledPaymentMethods.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPaymentMethod(opt.id)}
                  className={`flex-1 py-2.5 text-[10px] font-bold tracking-widest uppercase rounded-sm border cursor-pointer transition-colors ${
                    paymentMethod === opt.id
                      ? "bg-black text-white border-black"
                      : "border-gray-200 text-gray-600 hover:border-black"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {paymentMethod === "card" && (
              <div className="flex flex-col gap-4 mb-8">
                <input
                  type="text"
                  placeholder="CARDHOLDER NAME*"
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                  className="w-full bg-transparent border-b border-gray-200 py-2 text-[11px] font-medium tracking-wider placeholder:text-gray-400 focus:outline-none focus:border-black"
                />
                <div className="relative border-b border-gray-200 py-2">
                  <input
                    type="text"
                    placeholder="0000 0000 0000 0000"
                    maxLength={19}
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value.replace(/[^\d\s]/g, ""))}
                    className="w-full bg-transparent text-[11px] font-medium tracking-wider placeholder:text-gray-400 focus:outline-none pr-8"
                  />
                  <CreditCard className="w-4 h-4 text-gray-500 absolute right-0 top-1/2 -translate-y-1/2" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="MM / YY"
                    maxLength={7}
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    className="w-full bg-transparent border-b border-gray-200 py-2 text-[11px] font-medium tracking-wider placeholder:text-gray-400 focus:outline-none focus:border-black"
                  />
                  <input
                    type="text"
                    placeholder="CVC"
                    maxLength={4}
                    value={cardCvc}
                    onChange={(e) => setCardCvc(e.target.value.replace(/\D/g, ""))}
                    className="w-full bg-transparent border-b border-gray-200 py-2 text-[11px] font-medium tracking-wider placeholder:text-gray-400 focus:outline-none focus:border-black"
                  />
                </div>
              </div>
            )}

            {paymentMethod === "upi" && (
              <div className="mb-8">
                <input
                  type="text"
                  placeholder="ENTER UPI ID (e.g. name@okaxis)"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  className="w-full bg-transparent border-b border-gray-200 py-3 text-[11px] font-medium tracking-wider placeholder:text-gray-400 focus:outline-none focus:border-black"
                />
              </div>
            )}

            {paymentMethod === "cod" && (
              <div className="mb-8 bg-[#F8F9F8] border border-gray-200 rounded-sm p-4 text-xs text-gray-600 flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-black shrink-0 mt-0.5" />
                <span>Pay cash or card directly to the courier upon delivery.</span>
              </div>
            )}

            <button
              type="button"
              onClick={handlePlaceOrder}
              disabled={isPlacingOrder}
              className="w-full bg-[#1D1D1D] text-white py-4 rounded-full text-[10px] font-bold tracking-widest hover:bg-black transition-colors uppercase cursor-pointer disabled:opacity-50"
            >
              {isPlacingOrder ? "PLACING ORDER..." : `PLACE YOUR ORDER • ${formatPrice(finalTotal)}`}
            </button>
          </div>
        )}

        {/* Step 4: CONFIRMATION */}
        {step === 4 && (
          <div className="flex flex-col items-center text-center py-6 animate-in zoom-in-95 duration-300">
            <div className="w-16 h-16 bg-black text-white rounded-full flex items-center justify-center mb-6">
              <Check className="w-8 h-8" strokeWidth={1.8} />
            </div>
            <h2 className="font-cormorant text-4xl mb-2">THANK YOU!</h2>
            <p className="text-xs text-gray-500 mb-4 max-w-xs leading-relaxed">
              Your order has been placed successfully and a confirmation has been recorded for{" "}
              <span className="font-medium text-black">{email}</span>.
            </p>
            {createdOrderId && (
              <p className="text-[10px] font-mono bg-gray-100 px-3 py-1.5 rounded-sm mb-8">
                ORDER #{createdOrderId}
              </p>
            )}
            <div className="flex flex-col sm:flex-row gap-3 w-full">
              <Link
                href="/account/orders"
                onClick={onClose}
                className="flex-1 bg-[#1D1D1D] text-white py-3.5 rounded-full text-[10px] font-bold tracking-widest uppercase hover:bg-black transition-colors text-center"
              >
                VIEW ORDERS
              </Link>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 border border-black text-black py-3.5 rounded-full text-[10px] font-bold tracking-widest uppercase hover:bg-black hover:text-white transition-colors cursor-pointer"
              >
                CONTINUE SHOPPING
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
