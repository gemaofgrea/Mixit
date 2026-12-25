export interface User {
  id?: string;
  _id?: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role?: "user" | "admin";
  phoneNo?: string;
  address?: string;
  deliveryAddress?: string;
  pincode?: string;
  dateOfBirth?: string | Date;
  isEmailVerified?: boolean;
  favoriteProducts?: string[];
  loyaltyPoints?: number;
  isLoyaltyMember?: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
  phoneNo?: string;
}

export interface VerifyOtpData {
  email: string;
  otp: string;
}

export interface AuthResponse {
  message?: string;
  sessionID?: string;
  user?: User;
  devOtp?: string;
}

export interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (credentials: LoginCredentials) => Promise<{ success: boolean; error?: string }>;
  signup: (data: RegisterData) => Promise<{ success: boolean; message?: string; devOtp?: string; error?: string }>;
  verifyOtp: (data: VerifyOtpData) => Promise<{ success: boolean; message?: string; error?: string }>;
  resendOtp: (email: string) => Promise<{ success: boolean; devOtp?: string; error?: string }>;
  logout: () => Promise<{ success: boolean; error?: string }>;
  refreshUser: () => Promise<void>;
}
