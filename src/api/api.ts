import axios from "axios";
import * as SecureStore from "expo-secure-store";

/* =========================
   CONFIG
========================= */

const TOKEN_KEY = "token";

export const API_URL =
  "http://etosha-backend.up.railway.app";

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
    config.headers = config.headers ?? {};

    const token = await SecureStore.getItemAsync(TOKEN_KEY);

    if (__DEV__) {
      console.log("➡️ API REQUEST", {
        url: config.url,
        method: config.method,
        hasToken: Boolean(token),
      });
    }

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

/* =========================
   RESPONSE INTERCEPTOR
========================= */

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
      // You can trigger navigation to login here if needed
    }

    // ✅ STRIP AXIOS ERROR — SAFE OBJECT ONLY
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
