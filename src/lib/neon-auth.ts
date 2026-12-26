/**
 * Resolute Plan — Neon Managed Auth client.
 * Browser-only client for the Vite application. Never expose database credentials here.
 */
export type NeonAuthUser = {
  id: string;
  name?: string | null;
  email: string;
  image?: string | null;
};

export type NeonAuthSession = {
  id?: string;
  token?: string;
  expiresAt?: string;
};

export type NeonAuthSnapshot = {
  user: NeonAuthUser | null;
  session: NeonAuthSession | null;
};

const authBaseUrl = (import.meta.env.VITE_NEON_AUTH_URL as string | undefined)?.replace(/\\/$/, "");

async function request<T>(path: string, method: "GET" | "POST", body?: Record<string, unknown>): Promise<T> {
  if (!authBaseUrl) {
    throw new Error("Neon Auth is not configured. Add VITE_NEON_AUTH_URL to the prelaunch environment.");
  }

  const response = await fetch(`${authBaseUrl}/${path}`, {
    method,
    credentials: "include",
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });

  const payload = await response.json().catch(() => null) as any;
  if (!response.ok) {
    throw new Error(payload?.message || payload?.error?.message || `Neon Auth request failed (${response.status}).`);
  }
  return payload as T;
}

export const NeonAuthClient = {
  async getSession(): Promise<NeonAuthSnapshot> {
    const result = await request<{ user?: NeonAuthUser; session?: NeonAuthSession } | null>("get-session", "GET");
    return { user: result?.user ?? null, session: result?.session ?? null };
  },

  signIn(email: string, password: string) {
    return request("sign-in/email", "POST", { email, password });
  },

  signUp(name: string, email: string, password: string) {
    return request("sign-up/email", "POST", { name, email, password });
  },

  verifyEmail(email: string, otp: string) {
    return request("email-otp/verify-email", "POST", { email, otp });
  },

  signOut() {
    return request("sign-out", "POST", {});
  },
};
