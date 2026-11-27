import "server-only";

import { requireUser } from "@/lib/auth";

import type { Profile } from "../types";

/** Profil de l'utilisateur connecté (la RLS ne renvoie que le sien). */
export async function getMyProfile(): Promise<Profile | null> {
  const { supabase, userId } = await requireUser();
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();
  if (error) throw new Error(`Lecture du profil impossible : ${error.message}`);
  return data;
}
