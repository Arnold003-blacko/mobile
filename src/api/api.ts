// src/api/api.ts
import axios, { AxiosHeaders } from "axios";
import * as SecureStore from "expo-secure-store";

/* =========================
   CONFIG
========================= */

export const TOKEN_KEY = "token";

export const API_URL = "https://etosha-backend.up.railway.app";

// ⚡ REQUEST CACHE & DEDUPLICATION
const CACHE_TTL = 30000; // 30 seconds
const requestCache = new Map<string, { data: any; timestamp: number }>();
const inFlightRequests = new Map<string, Promise<any>>();

function getCacheKey(config: any): string {
  const method = config.method?.toUpperCase() || 'GET';
  const url = config.url || '';
  const params = config.params ? JSON.stringify(config.params) : '';
  return `${method}:${url}:${params}`;
}

function clearExpiredCache() {
  const now = Date.now();
  for (const [key, value] of requestCache.entries()) {
    if (now - value.timestamp > CACHE_TTL) {
      requestCache.delete(key);
    }
  }
}

// ⚡ EXPORT: Clear cache manually (useful for pull-to-refresh)
export function clearApiCache() {
  requestCache.clear();
  inFlightRequests.clear();
}

// Axios instance
const api = axios.create({
  baseURL: API_URL,
  timeout: 15000, // ⏱️ helps detect cold starts
  headers: {
    "Content-Type": "application/json",
  },
});

/* =========================
   AUTH INTERCEPTOR (REQUEST)
========================= */

api.interceptors.request.use(
  async (config) => {
    const token = await SecureStore.getItemAsync(TOKEN_KEY);

    if (__DEV__) {
      console.log("➡️ API REQUEST", {
        url: config.url,
        method: config.method,
        hasToken: Boolean(token),
        data: config.data ? 'present' : 'absent',
      });
    }

    // ✅ Convert headers to AxiosHeaders and set Authorization
    const headers = AxiosHeaders.from(config.headers);
    
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
    
    config.headers = headers;

    return config;
  },
  (error) => Promise.reject(error)
);

/* =========================
   RESPONSE INTERCEPTOR
========================= */

// ⚡ CACHE & DEDUPLICATION - Override request method
const originalRequest = api.request.bind(api);
api.request = function(config: any) {
  const method = config.method?.toUpperCase() || 'GET';
  
  // Only cache GET requests
  if (method === 'GET') {
    const cacheKey = getCacheKey(config);
    
    // Clear expired cache entries periodically
    if (Math.random() < 0.1) {
      clearExpiredCache();
    }
    
    // Check cache
    const cached = requestCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      if (__DEV__) {
        console.log("⚡ CACHE HIT", { url: config.url });
      }
      return Promise.resolve({
        data: cached.data,
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      } as any);
    }
    
    // Check for in-flight request (deduplication)
    const inFlight = inFlightRequests.get(cacheKey);
    if (inFlight) {
      if (__DEV__) {
        console.log("⚡ DEDUPLICATE REQUEST", { url: config.url });
      }
      return inFlight;
    }
    
    // Make request and track it
    const requestPromise = originalRequest(config).then((response) => {
      // Cache successful GET responses
      requestCache.set(cacheKey, {
        data: response.data,
        timestamp: Date.now(),
      });
      inFlightRequests.delete(cacheKey);
      return response;
    }).catch((error) => {
      inFlightRequests.delete(cacheKey);
      throw error;
    });
    
    inFlightRequests.set(cacheKey, requestPromise);
    return requestPromise;
  }
  
  // Non-GET requests pass through normally
  return originalRequest(config);
};

api.interceptors.response.use(
  (response) => {
    if (__DEV__) {
      console.log("✅ API RESPONSE", {
        url: response.config.url,
        status: response.status,
      });
    }
    return response;
  },
  async (error) => {
    if (__DEV__) {
      console.error("❌ API ERROR", {
        url: error?.config?.url,
        status: error?.response?.status,
        message: error?.message,
      });
    }

    // 🔐 Optional: auto logout on invalid token
    if (error?.response?.status === 401) {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
    }

    return Promise.reject({
      status: error?.response?.status,
      isNetworkError: !error?.response,
    });
  }
);

/* =====================================================
   PAYMENTS — PAYNOW INITIATION
===================================================== */

export async function initiatePayNowPayment({
  purchaseId,
  amount,
}: {
  purchaseId: string;
  amount: number;
}) {
  if (!purchaseId || !amount) {
    throw new Error("purchaseId and amount are required");
  }

  const res = await api.post("/payments/paynow/initiate", {
    purchaseId,
    amount,
  });

  return res.data as {
    redirectUrl: string;
    reference: string;
  };
}

/* =====================================================
   PROFILE — MEMBER
===================================================== */

export async function getMyProfile() {
  const res = await api.get("/members/me");
  return res.data;
}

export async function updateMyProfile(data: {
  phone?: string;
  address?: string;
}) {
  const res = await api.patch("/members/me", data);
  return res.data;
}

/* =====================================================
   PROFILE — NEXT OF KIN
===================================================== */

export async function getMyNextOfKin() {
  const res = await api.get("/members/me/next-of-kin");
  return res.data;
}

export async function upsertMyNextOfKin(data: {
  fullName: string;
  relationship: string;
  phone: string;
  email?: string;
  address: string;
}) {
  const res = await api.patch("/members/me/next-of-kin", data);
  return res.data;
}

export default api;
