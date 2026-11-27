// Types de la base, au format de `supabase gen types typescript`.
// Écrits à la main d'après supabase/migrations ; à régénérer après
// application des migrations : npm run db:types

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

type Timestamps = { created_at: string; updated_at: string };

export type ActivityLevel =
  | "sedentary"
  | "light"
  | "moderate"
  | "active"
  | "very_active";
export type Sex = "male" | "female";
export type Meal = "breakfast" | "lunch" | "dinner" | "snack";

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string | null;
          sex: Sex | null;
          birth_date: string | null;
          height_cm: number | null;
          activity_level: ActivityLevel;
          target_weight_kg: number | null;
          daily_calorie_target: number | null;
        } & Timestamps;
        Insert: {
          id: string;
          display_name?: string | null;
          sex?: Sex | null;
          birth_date?: string | null;
          height_cm?: number | null;
          activity_level?: ActivityLevel;
          target_weight_kg?: number | null;
          daily_calorie_target?: number | null;
        };
        Update: {
          display_name?: string | null;
          sex?: Sex | null;
          birth_date?: string | null;
          height_cm?: number | null;
          activity_level?: ActivityLevel;
          target_weight_kg?: number | null;
          daily_calorie_target?: number | null;
        };
        Relationships: [];
      };
      food_entries: {
        Row: {
          id: string;
          user_id: string;
          eaten_on: string;
          meal: Meal;
          name: string;
          calories: number;
          protein_g: number | null;
          carbs_g: number | null;
          fat_g: number | null;
        } & Timestamps;
        Insert: {
          id?: string;
          user_id?: string;
          eaten_on?: string;
          meal?: Meal;
          name: string;
          calories: number;
          protein_g?: number | null;
          carbs_g?: number | null;
          fat_g?: number | null;
        };
        Update: {
          eaten_on?: string;
          meal?: Meal;
          name?: string;
          calories?: number;
          protein_g?: number | null;
          carbs_g?: number | null;
          fat_g?: number | null;
        };
        Relationships: [];
      };
      weight_entries: {
        Row: {
          id: string;
          user_id: string;
          measured_on: string;
          weight_kg: number;
          body_fat_pct: number | null;
          note: string | null;
        } & Timestamps;
        Insert: {
          id?: string;
          user_id?: string;
          measured_on?: string;
          weight_kg: number;
          body_fat_pct?: number | null;
          note?: string | null;
        };
        Update: {
          measured_on?: string;
          weight_kg?: number;
          body_fat_pct?: number | null;
          note?: string | null;
        };
        Relationships: [];
      };
      exercises: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          muscle_group: string | null;
          archived: boolean;
        } & Timestamps;
        Insert: {
          id?: string;
          user_id?: string;
          name: string;
          muscle_group?: string | null;
          archived?: boolean;
        };
        Update: {
          name?: string;
          muscle_group?: string | null;
          archived?: boolean;
        };
        Relationships: [];
      };
      workouts: {
        Row: {
          id: string;
          user_id: string;
          performed_on: string;
          name: string | null;
          notes: string | null;
        } & Timestamps;
        Insert: {
          id?: string;
          user_id?: string;
          performed_on?: string;
          name?: string | null;
          notes?: string | null;
        };
        Update: {
          performed_on?: string;
          name?: string | null;
          notes?: string | null;
        };
        Relationships: [];
      };
      workout_sets: {
        Row: {
          id: string;
          user_id: string;
          workout_id: string;
          exercise_id: string;
          set_index: number;
          reps: number;
          weight_kg: number;
          rpe: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          workout_id: string;
          exercise_id: string;
          set_index: number;
          reps: number;
          weight_kg: number;
          rpe?: number | null;
        };
        Update: {
          set_index?: number;
          reps?: number;
          weight_kg?: number;
          rpe?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "workout_sets_workout_id_user_id_fkey";
            columns: ["workout_id", "user_id"];
            isOneToOne: false;
            referencedRelation: "workouts";
            referencedColumns: ["id", "user_id"];
          },
          {
            foreignKeyName: "workout_sets_exercise_id_user_id_fkey";
            columns: ["exercise_id", "user_id"];
            isOneToOne: false;
            referencedRelation: "exercises";
            referencedColumns: ["id", "user_id"];
          },
        ];
      };
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};

type PublicTables = Database["public"]["Tables"];
export type Tables<T extends keyof PublicTables> = PublicTables[T]["Row"];
export type TablesInsert<T extends keyof PublicTables> =
  PublicTables[T]["Insert"];
export type TablesUpdate<T extends keyof PublicTables> =
  PublicTables[T]["Update"];
