"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Eye, EyeOff, Check, ArrowRight, ShieldCheck, Mail, ArrowLeft } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/account";

  const { signup, verifyOtp, resendOtp, isAuthenticated, isLoading: authLoading } = useAuth();

  // Step 1 = Details, Step 2 = OTP verification, Step 3 = Success
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Form Fields
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phoneNo: "",
    password: "",
    confirmPassword: "",
    agreeTerms: true,
  });

  const [otp, setOtp] = useState("");
  const [devOtp, setDevOtp] = useState<string | null>(null);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);

  // Redirect if already logged in
  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      router.replace(redirect);
    }
  }, [authLoading, isAuthenticated, redirect, router]);

  // Resend cooldown timer
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const interval = setInterval(() => {
      setResendCooldown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [resendCooldown]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Step 1: Submit Registration Form
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!formData.email.trim() || !formData.password) {
      setError("Please fill in email and password.");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!formData.agreeTerms) {
      setError("Please agree to the Terms of Service.");
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await signup({
        email: formData.email.trim(),
        password: formData.password,
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        phoneNo: formData.phoneNo.trim(),
      });

      if (res.success) {
        if (res.devOtp) {
          setDevOtp(res.devOtp);
        }
        setResendCooldown(30);
        setStep(2);
      } else {
        setError(res.error || "Failed to initiate signup. Please try again.");
      }
    } catch {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Step 2: Submit OTP Verification
  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!otp.trim()) {
      setError("Please enter the 6-digit OTP code.");
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await verifyOtp({
        email: formData.email.trim(),
        otp: otp.trim(),
      });

      if (res.success) {
        setStep(3);
        setTimeout(() => {
          router.push(redirect);
        }, 1200);
      } else {
        setError(res.error || "Invalid OTP code. Please try again.");
      }
    } catch {
      setError("Failed to verify OTP. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Resend OTP
  const handleResendOtp = async () => {
    if (resendCooldown > 0) return;
    setError("");

    try {
      const res = await resendOtp(formData.email.trim());
      if (res.success) {
        if (res.devOtp) {
          setDevOtp(res.devOtp);
        }
        setResendCooldown(30);
      } else {
        setError(res.error || "Failed to resend OTP.");
      }
    } catch {
      setError("Failed to resend OTP.");
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] flex flex-col">
      <Header />

      <main className="flex-grow max-w-lg mx-auto w-full px-6 pt-28 pb-28 flex flex-col justify-center">
        <div className="bg-white p-8 md:p-12 rounded-sm shadow-sm border border-gray-100 animate-in fade-in duration-500">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="font-cormorant font-normal text-4xl md:text-5xl tracking-wide mb-3">
              {step === 1 ? "CREATE ACCOUNT" : step === 2 ? "VERIFY EMAIL" : "WELCOME"}
            </h1>
            <p className="text-[10px] font-semibold text-gray-400 tracking-widest uppercase">
              {step === 1
                ? "Join MIVRA for exclusive rituals & privileges"
                : step === 2
                ? `Enter the 6-digit code sent to ${formData.email}`
                : "Your account is verified"}
            </p>
          </div>

          {error && (
            <div className="mb-6 bg-red-50 text-red-700 text-xs py-2.5 px-3.5 rounded-sm border border-red-200">
              {error}
            </div>
          )}

          {/* STEP 1: Registration Form */}
          {step === 1 && (
            <form onSubmit={handleRegisterSubmit} className="flex flex-col gap-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold tracking-widest uppercase text-gray-500">
                    First Name
                  </label>
                  <input
                    type="text"
                    name="firstName"
                    placeholder="Jane"
                    value={formData.firstName}
                    onChange={handleChange}
                    className="w-full bg-transparent border-b border-gray-200 py-2.5 text-xs tracking-wide placeholder:text-gray-300 focus:outline-none focus:border-black transition-colors"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold tracking-widest uppercase text-gray-500">
                    Last Name
                  </label>
                  <input
                    type="text"
                    name="lastName"
                    placeholder="Doe"
                    value={formData.lastName}
                    onChange={handleChange}
                    className="w-full bg-transparent border-b border-gray-200 py-2.5 text-xs tracking-wide placeholder:text-gray-300 focus:outline-none focus:border-black transition-colors"
                  />
                </div>
              </div>

              {/* Email */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold tracking-widest uppercase text-gray-500">
                  Email Address*
                </label>
                <input
                  type="email"
                  name="email"
                  placeholder="name@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full bg-transparent border-b border-gray-200 py-2.5 text-xs tracking-wide placeholder:text-gray-300 focus:outline-none focus:border-black transition-colors"
                />
              </div>

              {/* Phone */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold tracking-widest uppercase text-gray-500">
                  Phone Number
                </label>
                <input
                  type="tel"
                  name="phoneNo"
                  placeholder="+1-555-0100"
                  value={formData.phoneNo}
                  onChange={handleChange}
                  className="w-full bg-transparent border-b border-gray-200 py-2.5 text-xs tracking-wide placeholder:text-gray-300 focus:outline-none focus:border-black transition-colors"
                />
              </div>

              {/* Password */}
              <div className="flex flex-col gap-1 relative">
                <label className="text-[10px] font-bold tracking-widest uppercase text-gray-500">
                  Password*
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="At least 6 characters"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    className="w-full bg-transparent border-b border-gray-200 py-2.5 text-xs tracking-wide placeholder:text-gray-300 focus:outline-none focus:border-black transition-colors pr-8"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-0 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black transition-colors p-1"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div className="flex flex-col gap-1 relative">
                <label className="text-[10px] font-bold tracking-widest uppercase text-gray-500">
                  Confirm Password*
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    placeholder="Re-enter password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    required
                    className="w-full bg-transparent border-b border-gray-200 py-2.5 text-xs tracking-wide placeholder:text-gray-300 focus:outline-none focus:border-black transition-colors pr-8"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-0 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black transition-colors p-1"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Terms */}
              <div className="flex items-start gap-2 mt-2">
                <input
                  type="checkbox"
                  id="agreeTerms"
                  name="agreeTerms"
                  checked={formData.agreeTerms}
                  onChange={handleChange}
                  className="rounded border-gray-300 text-black focus:ring-0 cursor-pointer w-3.5 h-3.5 mt-0.5"
                />
                <label htmlFor="agreeTerms" className="text-[11px] text-gray-500 leading-snug cursor-pointer select-none">
                  I agree to MIVRA&apos;s{" "}
                  <Link href="/legal/terms" className="underline hover:text-black">
                    Terms
                  </Link>{" "}
                  and{" "}
                  <Link href="/legal/privacy" className="underline hover:text-black">
                    Privacy Policy
                  </Link>
                </label>
              </div>

              {/* Submit button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[#1D1D1D] text-white py-4 rounded-full text-[10px] font-bold tracking-widest hover:bg-black transition-colors uppercase mt-3 flex items-center justify-center gap-2 group disabled:opacity-50"
              >
                {isSubmitting ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    CREATE ACCOUNT
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* STEP 2: OTP Verification */}
          {step === 2 && (
            <form onSubmit={handleOtpSubmit} className="flex flex-col gap-6">
              <div className="flex items-center justify-center py-2 text-gray-400">
                <div className="w-12 h-12 rounded-full bg-gray-50 flex items-center justify-center border border-gray-100">
                  <Mail className="w-5 h-5 text-black" strokeWidth={1.5} />
                </div>
              </div>

              {devOtp && (
                <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded p-3 text-xs flex items-center justify-between">
                  <span>Dev Mode OTP: <strong className="font-mono tracking-wider">{devOtp}</strong></span>
                  <button
                    type="button"
                    onClick={() => setOtp(devOtp)}
                    className="text-[10px] uppercase font-bold tracking-wider underline hover:text-black ml-2"
                  >
                    Auto Fill
                  </button>
                </div>
              )}

              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold tracking-widest uppercase text-gray-500 text-center">
                  6-Digit Verification Code*
                </label>
                <input
                  type="text"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  placeholder="------"
                  autoFocus
                  className="w-full text-center tracking-[0.5em] font-mono text-2xl py-3 border-b-2 border-gray-300 focus:border-black focus:outline-none transition-colors"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting || otp.length < 6}
                className="w-full bg-[#1D1D1D] text-white py-4 rounded-full text-[10px] font-bold tracking-widest hover:bg-black transition-colors uppercase flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    VERIFY & SIGN IN
                  </>
                )}
              </button>

              <div className="flex items-center justify-between text-xs pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="flex items-center gap-1 text-gray-400 hover:text-black text-[11px] uppercase tracking-wider transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Edit Email
                </button>

                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={resendCooldown > 0}
                  className="text-gray-400 hover:text-black disabled:opacity-40 text-[11px] uppercase tracking-wider transition-colors"
                >
                  {resendCooldown > 0 ? `Resend code in ${resendCooldown}s` : "Resend Code"}
                </button>
              </div>
            </form>
          )}

          {/* STEP 3: Success */}
          {step === 3 && (
            <div className="flex flex-col items-center py-8 text-center animate-in zoom-in-95 duration-300">
              <div className="w-14 h-14 bg-black text-white rounded-full flex items-center justify-center mb-6 shadow-sm">
                <Check className="w-7 h-7" strokeWidth={2} />
              </div>
              <h3 className="font-cormorant text-2xl mb-2">Welcome to MIVRA!</h3>
              <p className="text-xs text-gray-500 mb-6">Your account is ready. Taking you to your dashboard...</p>
              <div className="w-6 h-6 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
            </div>
          )}

          {/* Footer - Sign in link */}
          {step === 1 && (
            <div className="mt-8 pt-6 border-t border-gray-100 text-center">
              <p className="text-xs text-gray-500">
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="text-black font-semibold underline tracking-wide uppercase text-[10px] ml-1"
                >
                  SIGN IN
                </Link>
              </p>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FAFAFA]" />}>
      <SignupForm />
    </Suspense>
  );
}

