"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Toaster, toast } from "sonner";
import axios from "axios";
import { useAuth } from "@/context/authProvider";
import apiClient from "@/api/client";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  Loader2
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [mode, setMode] = useState<"login" | "forgot" | "reset">("login");
  const [resetOtp, setResetOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await apiClient.post("/user/forgot-password", { email: email.trim() });
      toast.success("OTP sent to your admin email");
      setMode("reset");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Could not send reset code");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await apiClient.post("/user/reset-password", {
        email: email.trim(),
        otp: resetOtp.trim(),
        newPassword,
      });
      toast.success("Password updated! Sign in with your new password.");
      setMode("login");
      setResetOtp("");
      setNewPassword("");
      setPassword("");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Could not reset password");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const success = await login(email, password);
      if (success) {
        toast.success("Login successful");
        router.push("/");
      } else {
        toast.error("Invalid email or password");
      }
    } catch (error) {
      toast.error("Login failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };


  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 bg-[#141615] relative overflow-hidden select-none font-sans">
      {/* Background Decorative Blur Orbs */}
      <div className="absolute top-1/4 -left-20 w-96 h-96 bg-[#d4ff59]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Main Login Card */}
      <div className="relative w-full max-w-md bg-[#1f2120] border border-[#2d302f] rounded-3xl shadow-2xl overflow-hidden p-8 sm:p-10 z-10 animate-in fade-in zoom-in-95 duration-200">
        {/* Brand Header */}
        <div className="text-center space-y-3 mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#d4ff59] text-[#1f2120] font-black text-2xl tracking-wider shadow-lg shadow-[#d4ff59]/20 mx-auto">
            M
          </div>
          <div>
            <div className="flex items-center justify-center gap-2">
              <h1 className="text-2xl font-black text-white tracking-tight">MIVRA Admin</h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#d4ff59]/20 text-[#d4ff59] border border-[#d4ff59]/30">
                Portal
              </span>
            </div>
            <p className="text-xs text-zinc-400 mt-1 font-medium">
              Enter your credentials to access the seller control dashboard.
            </p>
          </div>
        </div>

        {/* Login / Forgot / Reset Form */}
        {mode === "login" ? (
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email Address */}
          <div>
            <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-2">
              Email Address
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-400">
                <Mail className="w-4 h-4" />
              </div>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@mivra.com"
                className="w-full bg-[#181a19] border border-[#2d302f] text-white placeholder-zinc-500 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#d4ff59]/30 focus:border-[#d4ff59] transition-all"
              />
            </div>
          </div>

          {/* Password with Eye Toggle */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider">
                Password
              </label>
              <button
                type="button"
                onClick={() => setMode("forgot")}
                className="text-xs text-[#d4ff59] hover:underline font-semibold cursor-pointer"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-400">
                <Lock className="w-4 h-4" />
              </div>
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#181a19] border border-[#2d302f] text-white placeholder-zinc-500 rounded-xl pl-10 pr-11 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#d4ff59]/30 focus:border-[#d4ff59] transition-all"
              />
              {/* Eye Button to Show / Hide Password */}
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-zinc-400 hover:text-white transition-colors cursor-pointer"
                title={showPassword ? "Hide password" : "Show password"}
                tabIndex={-1}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* Remember Me */}
          <div className="flex items-center justify-between pt-1">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded border-[#2d302f] bg-[#181a19] text-[#d4ff59] accent-[#d4ff59] focus:ring-0 cursor-pointer"
              />
              <span className="text-xs font-medium text-zinc-300">Remember this device for 30 days</span>
            </label>
          </div>

          {/* Login Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 px-4 bg-[#d4ff59] hover:bg-[#c3f542] text-[#1f2120] font-black rounded-xl text-sm shadow-lg shadow-[#d4ff59]/20 hover:shadow-[#d4ff59]/30 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed group mt-2"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Signing in...</span>
              </>
            ) : (
              <>
                <span>Sign In to Dashboard</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </form>
        ) : mode === "forgot" ? (
          <form onSubmit={handleRequestReset} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-2">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@mivra.com"
                className="w-full bg-[#181a19] border border-[#2d302f] text-white placeholder-zinc-500 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#d4ff59]"
              />
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 bg-[#d4ff59] hover:bg-[#c3f542] text-[#1f2120] font-black rounded-xl text-sm cursor-pointer disabled:opacity-75"
            >
              {isSubmitting ? "Sending OTP..." : "Send Reset OTP"}
            </button>
            <button
              type="button"
              onClick={() => setMode("login")}
              className="w-full text-xs text-zinc-400 hover:text-white cursor-pointer"
            >
              ← Back to Sign In
            </button>
          </form>
        ) : (
          <form onSubmit={handleConfirmReset} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-2">
                6-Digit OTP
              </label>
              <input
                type="text"
                required
                value={resetOtp}
                onChange={(e) => setResetOtp(e.target.value)}
                placeholder="123456"
                className="w-full bg-[#181a19] border border-[#2d302f] text-white rounded-xl px-4 py-3 text-sm font-mono focus:outline-none focus:border-[#d4ff59]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-2">
                New Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#181a19] border border-[#2d302f] text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#d4ff59]"
              />
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 bg-[#d4ff59] hover:bg-[#c3f542] text-[#1f2120] font-black rounded-xl text-sm cursor-pointer disabled:opacity-75"
            >
              {isSubmitting ? "Resetting..." : "Update Password"}
            </button>
            <button
              type="button"
              onClick={() => setMode("login")}
              className="w-full text-xs text-zinc-400 hover:text-white cursor-pointer"
            >
              ← Back to Sign In
            </button>
          </form>
        )}


        {/* Footer Security Badge */}
        <div className="mt-5 flex items-center justify-center gap-2 text-[11px] text-zinc-500 font-medium">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>Encrypted 256-Bit SSL Secured Seller Session</span>
        </div>
      </div>
    </div>
  );
}
