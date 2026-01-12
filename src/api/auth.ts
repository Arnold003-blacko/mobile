// src/api/auth.ts
import * as SecureStore from "expo-secure-store";
import api from "./api";

export const TOKEN_KEY = "token";

type BackendResp = {
  accessToken?: string;
  token?: string;
  user?: any;
  member?: any;
  message?: string;
  [k: string]: any;
};

/* ============================================================
   SAVE TOKEN IF PRESENT
============================================================ */
async function ensureTokenSaved(data: BackendResp) {
  const token = (data.accessToken ?? data.token) as
    | string
    | undefined;

  if (!token) {
    console.warn("[DEBUG] No token returned by backend");
    return null;
  }

  await SecureStore.setItemAsync(TOKEN_KEY, token);
  console.log("[DEBUG] Token saved to SecureStore");

  return token;
}

/* ============================================================
   LOGIN → POST /members/login
============================================================ */
export async function login(
  email: string,
  password: string
): Promise<BackendResp> {
  console.log("[DEBUG] login() called");

  const res = await api.post("/members/login", {
    email,
    password,
  });

  await ensureTokenSaved(res.data);

  return res.data;
}

/* ============================================================
   SIGNUP → POST /members/signup
============================================================ */
export async function signup(
  payload: Record<string, any>
): Promise<BackendResp> {
  console.log("[DEBUG] signup() called");

  const res = await api.post("/members/signup", payload);

  await ensureTokenSaved(res.data);

  return res.data;
}

/* ============================================================
   TOKEN HELPERS
============================================================ */
export async function getToken(): Promise<string | null> {
  return SecureStore.getItemAsync(TOKEN_KEY);
}

export async function saveToken(token: string) {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export async function logout() {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}
