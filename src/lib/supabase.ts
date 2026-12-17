import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export interface WishRecord {
  id: string;
  sender_name: string;
  side: "groom" | "bride" | "both";
  message: string;
  likes_count: number;
  created_at: string;
}

export interface RsvpRecordInput {
  guest_name: string;
  side: "groom" | "bride" | "both";
  event_slot: string;
  attendance: "attending" | "declined" | "maybe";
  guest_count: number;
  note: string;
}

export interface RsvpRecord extends RsvpRecordInput {
  id: string;
  created_at: string;
}

function getSupabaseKey(): string | undefined {
  return (
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()
  );
}

export function isSupabaseConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() && getSupabaseKey());
}

let browserClient: SupabaseClient | null = null;

export function getSupabaseBrowserClient(): SupabaseClient | null {
  const key = getSupabaseKey();
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || !key) return null;
  if (!browserClient) {
    browserClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL.trim(),
      key
    );
  }
  return browserClient;
}

export function getSupabaseServerClient(): SupabaseClient | null {
  const key = getSupabaseKey();
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || !key) return null;
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL.trim(), key, {
    auth: { persistSession: false },
  });
}

export function getSupabaseAdminClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.SUPABASE_SECRET_KEY?.trim();
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, {
    auth: { persistSession: false },
  });
}
