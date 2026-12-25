"use client";

import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from "react";
import { User, LoginCredentials, RegisterData, VerifyOtpData, AuthContextType } from "@/types/auth";
import { authApi } from "@/lib/api";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const refreshUser = useCallback(async () => {
    try {
      const data = await authApi.getProfile();
      if (data?.user) {
        setUser(data.user);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = useCallback(
    async (credentials: LoginCredentials) => {
      try {
        setIsLoading(true);
        const res = await authApi.login(credentials);
        if (res.user) {
          setUser(res.user);
          return { success: true };
        } else {
          await refreshUser();
          return { success: true };
        }
      } catch (err: any) {
        return {
          success: false,
          error: err.message || "Failed to log in. Please check your credentials.",
        };
      } finally {
        setIsLoading(false);
      }
    },
    [refreshUser]
  );

  const signup = useCallback(async (data: RegisterData) => {
    try {
      setIsLoading(true);
      const res = await authApi.register(data);
      return {
        success: true,
        message: res.message,
        devOtp: res.devOtp,
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || "Failed to create account. Please try again.",
      };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const verifyOtp = useCallback(
    async (data: VerifyOtpData) => {
      try {
        setIsLoading(true);
        const res = await authApi.verifyOtp(data);
        if (res.user) {
          setUser(res.user);
        } else {
          await refreshUser();
        }
        return {
          success: true,
          message: res.message,
        };
      } catch (err: any) {
        return {
          success: false,
          error: err.message || "Failed to verify OTP code.",
        };
      } finally {
        setIsLoading(false);
      }
    },
    [refreshUser]
  );

  const resendOtp = useCallback(async (email: string) => {
    try {
      const res = await authApi.resendOtp(email);
      return {
        success: true,
        devOtp: res.devOtp,
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || "Failed to resend OTP.",
      };
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      setIsLoading(true);
      await authApi.logout();
      setUser(null);
      return { success: true };
    } catch (err: any) {
      setUser(null);
      return {
        success: false,
        error: err.message || "Failed to log out cleanly from server.",
      };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      isLoading,
      isAuthenticated: !!user,
      login,
      signup,
      verifyOtp,
      resendOtp,
      logout,
      refreshUser,
    }),
    [user, isLoading, login, signup, verifyOtp, resendOtp, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
