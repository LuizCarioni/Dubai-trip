"use client"
import { createClient, type SupabaseClient } from "@supabase/supabase-js"

// NEXT_PUBLIC_* vars are inlined at build time, so each name must be written out literally.
// Accepts both the classic anon key and the newer publishable key that the Vercel ↔ Supabase integration may inject.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

export const supabaseConfigured = !!(url && key)

export const supabase: SupabaseClient | null = supabaseConfigured
  ? createClient(url!, key!, { auth: { persistSession: true, autoRefreshToken: true } })
  : null
