import axios from "axios";
import Cookies from "js-cookie";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach token to every request if available
api.interceptors.request.use((config) => {
  const token = Cookies.get("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth endpoints
export const authApi = {
  signup: (data: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
  }) => api.post("/auth/signup", data),

  login: (data: { email: string; password: string }) =>
    api.post("/auth/login", data),

  getProfile: () => api.get("/auth/profile"),
};

// Collection (Fund Wallet) endpoints
export const collectionApi = {
  initiatePayment: (data: {
    amount: number;
    email: string;
    type: "FIAT" | "CRYPTO";
    mode: "API";
    baseFiat?: string;
    crypto?: string;
    chain?: string;
    metadata?: Record<string, unknown> | null;
  }) => {
    if (data.metadata !== undefined && data.metadata !== null) {
      try {
        JSON.stringify(data.metadata);
      } catch {
        throw new Error("metadata must be valid JSON or null");
      }
    }
    const payload = {
      ...data,
      crypto: data.crypto ?? (data.type === "FIAT" ? "USDT" : undefined),
      metadata: data.metadata ?? null,
    };
    console.log("initiatePayment payload:", payload);
    return api.post("/collections/initiate-payment", payload);
  },
};

// Supported network tokens
export const supportApi = {
  getSupportedTokens: () => api.get("/ivb/supported/network-tokens"),
};

// Payout (Withdraw) endpoints
export const payoutApi = {
  getBanks: () => api.get("/fiat-payouts/banks"),

  fiatPayout: (data: {
    amount: number;
    token: string;
    fiatCurrency: string;
    payoutMethod: string;
    accountNumber: string;
    bankId: string;
  }) => api.post("/fiat-payouts", data),

  cryptoPayout: (data: {
    network: string;
    address: string;
    amount: number;
  }) => api.post("/crypto-payouts", data),
};

export default api;
