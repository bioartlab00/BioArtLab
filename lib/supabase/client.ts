import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

let client: any;

if (typeof window === "undefined") {
  client = createClient(supabaseUrl, supabaseAnonKey);
} else {
  if (!window._supabaseClientLib) {
    window._supabaseClientLib = createClient(supabaseUrl, supabaseAnonKey);
  }
  client = window._supabaseClientLib;
}

export const supabase = client;

declare global {
  interface Window {
    _supabaseClientLib: any;
  }
}
