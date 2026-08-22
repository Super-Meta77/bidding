"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/lib/types";
import { supabaseEnv } from "./env";

type BrowserClient = ReturnType<typeof createBrowserClient<Database>>;

let client: BrowserClient | undefined;

/**
 * Browser-side Supabase client, memoized so the whole app shares one auth
 * session listener instead of spawning a new GoTrue client per component.
 */
export function createClient(): BrowserClient {
  if (!client) {
    const { url, anonKey } = supabaseEnv();
    client = createBrowserClient<Database>(url, anonKey);
  }
  return client;
}
