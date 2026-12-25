"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Award, Lock } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useWishlist } from "@/context/WishlistContext";
import { authApi, orderApi } from "@/lib/api";

export default function PersonalInfo() {
  const { user, refreshUser } = useAuth();
  const { items: wishlistItems } = useWishlist();

  const [formData, setFormData] = useState({
    email: "",
    firstName: "",
    lastName: "",
    phoneNo: "",
    dateOfBirth: "",
    deliveryAddress: "",
    pincode: "",
  });

  const [orderCount, setOrderCount] = useState<number>(0);
  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  // Change Password
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwSaving, setPwSaving] = useState(false);
  const [pwMessage, setPwMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  useEffect(() => {
    if (user) {
      setFormData({
        email: user.email || "",
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        phoneNo: user.phoneNo || "",
        dateOfBirth: user.dateOfBirth ? String(user.dateOfBirth).split("T")[0] : "",
        deliveryAddress: user.deliveryAddress || user.address || "",
        pincode: user.pincode || "",
      });
    }
  }, [user]);

  useEffect(() => {
    orderApi
      .getUserOrders({ limit: 1 })
      .then((res) => setOrderCount(res?.pagination?.total_items ?? res?.data?.length ?? 0))
      .catch(() => setOrderCount(0));
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setStatusMessage(null);

    try {
      await authApi.updateProfile({ ...formData });
      await refreshUser();
      setStatusMessage({ text: "Profile updated successfully!", type: "success" });
    } catch (err: any) {
      setStatusMessage({ text: err.message || "Failed to update profile", type: "error" });
    } finally {
      setIsSaving(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwMessage(null);
    if (newPassword !== confirmPassword) {
      setPwMessage({ text: "New passwords do not match.", type: "error" });
      return;
    }
    setPwSaving(true);
    try {
      const res = await authApi.changePassword({ currentPassword, newPassword });
      setPwMessage({ text: res.message, type: "success" });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      setPwMessage({ text: err.message || "Could not change password.", type: "error" });
    } finally {
      setPwSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-10">
      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link href="/account/orders" className="bg-[#F8F9F8] border border-gray-100 p-6 rounded-sm hover:border-black transition-colors">
          <span className="text-[10px] font-bold tracking-widest uppercase text-gray-400 block mb-2">Orders</span>
          <span className="font-cormorant text-4xl">{orderCount}</span>
        </Link>
        <Link href="/account/wishlist" className="bg-[#F8F9F8] border border-gray-100 p-6 rounded-sm hover:border-black transition-colors">
          <span className="text-[10px] font-bold tracking-widest uppercase text-gray-400 block mb-2">Wishlist</span>
          <span className="font-cormorant text-4xl">{wishlistItems.length}</span>
        </Link>
        <Link href="/loyalty" className="bg-[#111111] text-white p-6 rounded-sm hover:opacity-90 transition-opacity">
          <span className="text-[10px] font-bold tracking-widest uppercase text-gray-400 flex items-center gap-1.5 mb-2">
            <Award className="w-3.5 h-3.5 text-[#E8DCC8]" /> Loyalty Points
          </span>
          <span className="font-cormorant text-4xl">{user?.loyaltyPoints ?? 0}</span>
        </Link>
      </div>

      {/* Personal Info Form */}
      <div className="bg-[#F8F9F8] p-8 lg:p-12 rounded-sm w-full">
        <h1 className="font-cormorant font-normal text-3xl md:text-4xl mb-6">PERSONAL INFO</h1>

        {statusMessage && (
          <div
            className={`mb-6 p-3 text-xs rounded-sm border ${
              statusMessage.type === "success"
                ? "bg-green-50 text-green-800 border-green-200"
                : "bg-red-50 text-red-800 border-red-200"
            }`}
          >
            {statusMessage.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6 max-w-2xl">
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-gray-700">Email address*</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              disabled
              className="w-full bg-gray-100 border border-gray-300 rounded-sm px-4 py-3 text-sm text-gray-500 cursor-not-allowed"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-gray-700">First name*</label>
            <input
              type="text"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              className="w-full bg-transparent border border-gray-300 rounded-sm px-4 py-3 text-sm focus:outline-none focus:border-black"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-gray-700">Phone number</label>
            <input
              type="tel"
              name="phoneNo"
              value={formData.phoneNo}
              onChange={handleChange}
              placeholder="+1-555-0100"
              className="w-full bg-transparent border border-gray-300 rounded-sm px-4 py-3 text-sm focus:outline-none focus:border-black"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-gray-700">Last name*</label>
            <input
              type="text"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              className="w-full bg-transparent border border-gray-300 rounded-sm px-4 py-3 text-sm focus:outline-none focus:border-black"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-gray-700">Delivery Address</label>
            <input
              type="text"
              name="deliveryAddress"
              value={formData.deliveryAddress}
              onChange={handleChange}
              placeholder="123 Luxury Ave, Suite 100"
              className="w-full bg-transparent border border-gray-300 rounded-sm px-4 py-3 text-sm focus:outline-none focus:border-black"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-gray-700">Pincode / Postal Code</label>
            <input
              type="text"
              name="pincode"
              value={formData.pincode}
              onChange={handleChange}
              placeholder="10001"
              className="w-full bg-transparent border border-gray-300 rounded-sm px-4 py-3 text-sm focus:outline-none focus:border-black"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-gray-700">Date of birth</label>
            <input
              type="date"
              name="dateOfBirth"
              value={formData.dateOfBirth}
              onChange={handleChange}
              className="w-full bg-transparent border border-gray-300 rounded-sm px-4 py-3 text-sm focus:outline-none focus:border-black"
            />
          </div>

          <div className="md:col-span-2 mt-2">
            <button
              type="submit"
              disabled={isSaving}
              className="bg-[#1D1D1D] text-white px-10 py-3.5 rounded-full text-[10px] font-semibold tracking-widest hover:bg-black transition-colors uppercase w-full md:w-auto disabled:opacity-50 cursor-pointer"
            >
              {isSaving ? "SAVING..." : "SAVE CHANGES"}
            </button>
          </div>
        </form>
      </div>

      {/* Change Password */}
      <div className="bg-[#F8F9F8] p-8 lg:p-12 rounded-sm w-full">
        <h2 className="font-cormorant font-normal text-2xl md:text-3xl mb-6 flex items-center gap-2.5">
          <Lock className="w-5 h-5" strokeWidth={1.5} /> CHANGE PASSWORD
        </h2>

        {pwMessage && (
          <div
            className={`mb-6 p-3 text-xs rounded-sm border ${
              pwMessage.type === "success"
                ? "bg-green-50 text-green-800 border-green-200"
                : "bg-red-50 text-red-800 border-red-200"
            }`}
          >
            {pwMessage.text}
          </div>
        )}

        <form onSubmit={handlePasswordChange} className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-2xl">
          <input
            type="password"
            required
            placeholder="Current Password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="bg-transparent border border-gray-300 rounded-sm px-4 py-3 text-sm focus:outline-none focus:border-black"
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder="New Password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="bg-transparent border border-gray-300 rounded-sm px-4 py-3 text-sm focus:outline-none focus:border-black"
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder="Confirm New Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="bg-transparent border border-gray-300 rounded-sm px-4 py-3 text-sm focus:outline-none focus:border-black"
          />
          <div className="md:col-span-3">
            <button
              type="submit"
              disabled={pwSaving}
              className="border border-black text-black px-8 py-3 rounded-full text-[10px] font-bold tracking-widest uppercase hover:bg-black hover:text-white transition-colors cursor-pointer disabled:opacity-50"
            >
              {pwSaving ? "UPDATING..." : "UPDATE PASSWORD"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
