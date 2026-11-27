import type { Tables, TablesUpdate } from "@/lib/supabase/database.types";

export type Profile = Tables<"profiles">;
export type ProfileUpdate = TablesUpdate<"profiles">;
