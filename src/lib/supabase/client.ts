import { createBrowserClient } from "@supabase/ssr";

declare global {
  interface Window {
    __SUPABASE_ENV__?: {
      url?: string;
      anonKey?: string;
    };
  }
}

function getBuildOrWindowEnv() {
  const winEnv = typeof window !== "undefined" ? window.__SUPABASE_ENV__ : undefined;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || winEnv?.url || "";
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    winEnv?.anonKey ||
    "";
  return { url, key };
}

export function createClient() {
  const { url, key } = getBuildOrWindowEnv();
  if (!url || !key) {
    throw new Error(
      "Supabase public configuration is missing (NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY). Set them as Build Variables in Cloudflare Workers and redeploy."
    );
  }
  return createBrowserClient(url, key);
}

export async function ensureBrowserClient() {
  const current = getBuildOrWindowEnv();
  if (current.url && current.key) {
    return createBrowserClient(current.url, current.key);
  }

  const res = await fetch("/api/auth/public-config", { cache: "no-store" });
  if (res.ok) {
    const data = (await res.json()) as {
      supabaseUrl?: string;
      supabaseAnonKey?: string;
    };
    if (data.supabaseUrl && data.supabaseAnonKey) {
      if (typeof window !== "undefined") {
        window.__SUPABASE_ENV__ = {
          url: data.supabaseUrl,
          anonKey: data.supabaseAnonKey,
        };
      }
      return createBrowserClient(data.supabaseUrl, data.supabaseAnonKey);
    }
  }

  throw new Error(
    "Supabase configuration is not available in this deployment. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to Cloudflare Workers Build Variables & Runtime Variables, then redeploy."
  );
}
