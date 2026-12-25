"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Eye, EyeOff, Check, ArrowRight, ArrowLeft } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { authApi } from "@/lib/api";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/account";
  const initialForgot = searchParams.get("mode") === "forgot";

  const { login, isAuthenticated, isLoading: authLoading } = useAuth();

  const [mode, setMode] = useState<"login" | "forgot" | "reset">(initialForgot ? "forgot" : "login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [resetOtp, setResetOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      router.replace(redirect);
    }
  }, [authLoading, isAuthenticated, redirect, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setNotice("");

    if (!email.trim() || !password) {
      setError("Please fill in both email and password.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await login({ email: email.trim(), password });
      if (result.success) {
        if (rememberMe) {
          localStorage.setItem("mivra_last_email", email.trim());
        } else {
          localStorage.removeItem("mivra_last_email");
        }
        setIsSuccess(true);
        setTimeout(() => router.push(redirect), 700);
      } else {
        setError(result.error || "Invalid email or password");
      }
    } catch {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    try {
      const saved = localStorage.getItem("mivra_last_email");
      if (saved) setEmail(saved);
    } catch {
      // ignore
    }
  }, []);

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setIsSubmitting(true);
    try {
      const res = await authApi.forgotPassword(email.trim());
      setNotice(res.message);
      if (res.devOtp) setDevOtp(res.devOtp);
      setMode("reset");
    } catch (err: any) {
      setError(err.message || "Could not send reset code.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setIsSubmitting(true);
    try {
      const res = await authApi.resetPassword({
        email: email.trim(),
        otp: resetOtp.trim(),
        newPassword,
      });
      setNotice(res.message);
      setResetOtp("");
      setNewPassword("");
      setDevOtp(null);
      setMode("login");
    } catch (err: any) {
      setError(err.message || "Failed to reset password.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] flex flex-col">
      <Header />

      <main className="flex-grow max-w-md mx-auto w-full px-6 pt-24 pb-32 flex flex-col justify-center">
        <div className="bg-white p-8 md:p-12 rounded-sm shadow-sm border border-gray-100">
          <div className="text-center mb-10">
            <h1 className="font-cormorant font-normal text-4xl md:text-5xl tracking-wide mb-3">
              {mode === "login" ? "SIGN IN" : mode === "forgot" ? "RESET PASSWORD" : "NEW PASSWORD"}
            </h1>
            <p className="text-[10px] font-semibold text-gray-400 tracking-widest uppercase">
              {mode === "login"
                ? "Welcome back to MIVRA"
                : mode === "forgot"
                ? "Enter your email to receive a reset code"
                : `Enter the code sent to ${email}`}
            </p>
          </div>

          {error && (
            <div className="mb-5 bg-red-50 text-red-700 text-xs py-2 px-3 rounded-sm border border-red-200">
              {error}
            </div>
          )}
          {notice && (
            <div className="mb-5 bg-emerald-50 text-emerald-800 text-xs py-2 px-3 rounded-sm border border-emerald-200">
              {notice}
            </div>
          )}

          {isSuccess ? (
            <div className="flex flex-col items-center py-8 text-center">
              <div className="w-14 h-14 bg-black text-white rounded-full flex items-center justify-center mb-6">
                <Check className="w-7 h-7" strokeWidth={2} />
              </div>
              <h3 className="font-cormorant text-2xl mb-2">Welcome back!</h3>
              <p className="text-xs text-gray-500 mb-6">Taking you to your destination...</p>
              <div className="w-6 h-6 border-2 border-black border-t-transparent rounded-full animate-spin" />
            </div>
          ) : mode === "login" ? (
            <form onSubmit={handleSubmit} className="flex flex-col gap-6">
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold tracking-widest uppercase text-gray-500">
                  Email Address*
                </label>
                <input
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-transparent border-b border-gray-200 py-2.5 text-xs tracking-wide placeholder:text-gray-300 focus:outline-none focus:border-black"
                  required
                />
              </div>

              <div className="flex flex-col gap-1 relative">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-bold tracking-widest uppercase text-gray-500">
                    Password*
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setError("");
                      setNotice("");
                      setMode("forgot");
                    }}
                    className="text-[10px] text-gray-400 hover:text-black uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    Forgot?
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-transparent border-b border-gray-200 py-2.5 text-xs tracking-wide placeholder:text-gray-300 focus:outline-none focus:border-black pr-8"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-0 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black p-1 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2 mt-1">
                <input
                  type="checkbox"
                  id="remember"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="accent-black cursor-pointer w-3.5 h-3.5"
                />
                <label htmlFor="remember" className="text-[11px] text-gray-600 cursor-pointer select-none">
                  Remember my email
                </label>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[#1D1D1D] text-white py-4 rounded-full text-[10px] font-bold tracking-widest hover:bg-black transition-colors uppercase mt-2 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    SIGN IN
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </form>
          ) : mode === "forgot" ? (
            <form onSubmit={handleRequestReset} className="flex flex-col gap-6">
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold tracking-widest uppercase text-gray-500">
                  Account Email*
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full bg-transparent border-b border-gray-200 py-2.5 text-xs focus:outline-none focus:border-black"
                />
              </div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[#1D1D1D] text-white py-4 rounded-full text-[10px] font-bold tracking-widest uppercase hover:bg-black transition-colors cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? "SENDING CODE..." : "SEND RESET CODE"}
              </button>
              <button
                type="button"
                onClick={() => setMode("login")}
                className="flex items-center justify-center gap-1 text-[10px] font-bold uppercase tracking-widest text-gray-500 hover:text-black cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
              </button>
            </form>
          ) : (
            <form onSubmit={handleResetPassword} className="flex flex-col gap-5">
              {devOtp && (
                <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded p-3 text-xs flex items-center justify-between">
                  <span>Dev OTP: <strong className="font-mono">{devOtp}</strong></span>
                  <button
                    type="button"
                    onClick={() => setResetOtp(devOtp)}
                    className="text-[10px] font-bold uppercase underline cursor-pointer"
                  >
                    Auto Fill
                  </button>
                </div>
              )}
              <input
                type="text"
                required
                maxLength={6}
                value={resetOtp}
                onChange={(e) => setResetOtp(e.target.value.replace(/\D/g, ""))}
                placeholder="6-Digit Reset Code*"
                className="w-full bg-transparent border-b border-gray-200 py-2.5 text-sm font-mono tracking-[0.3em] text-center focus:outline-none focus:border-black"
              />
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New Password (min 6 chars)*"
                className="w-full bg-transparent border-b border-gray-200 py-2.5 text-xs focus:outline-none focus:border-black"
              />
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[#1D1D1D] text-white py-4 rounded-full text-[10px] font-bold tracking-widest uppercase hover:bg-black transition-colors cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? "UPDATING..." : "UPDATE PASSWORD"}
              </button>
              <button
                type="button"
                onClick={() => setMode("login")}
                className="text-[10px] font-bold uppercase tracking-widest text-gray-500 hover:text-black cursor-pointer"
              >
                Cancel
              </button>
            </form>
          )}

          {mode === "login" && (
            <div className="mt-10 pt-8 border-t border-gray-100 text-center">
              <p className="text-[10px] font-bold tracking-widest uppercase text-gray-400 mb-4">
                NEW TO MIVRA?
              </p>
              <Link
                href="/signup"
                className="inline-block w-full border border-black text-black py-3 rounded-full text-[10px] font-bold tracking-widest hover:bg-black hover:text-white transition-colors uppercase text-center"
              >
                CREATE AN ACCOUNT
              </Link>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FAFAFA]" />}>
      <LoginForm />
    </Suspense>
  );
}
