export type Profile = {
  id: string;
  display_name: string;
  country: string;
  headline: string;
  avatar_url: string | null;
  job_success: number | null;
  completed_jobs: number | null;
  total_hours: number | null;
  /** Free text — Upwork shows a band such as "$100K+", not an exact figure. */
  total_earned: string | null;
  hourly_rate: number | null;
  skills: string[];
  updated_at: string;
};

export type Bid = {
  id: string;
  user_id: string;
  job_title: string;
  job_url: string;
  proposal_md: string;
  created_at: string;
  updated_at: string;
};

/** The editable slice of a bid — what the Edit/Save cycle owns. */
export type BidDraft = Pick<Bid, "job_title" | "job_url" | "proposal_md">;

export type ProfileUpdate = Partial<Omit<Profile, "id" | "updated_at">>;

/**
 * Hand-written stand-in for `supabase gen types`, verified field-for-field
 * against the generated output for this project. Keep in sync with
 * `supabase/migrations/`.
 */
export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Partial<Profile> & { id: string };
        Update: ProfileUpdate;
        Relationships: [];
      };
      bids: {
        Row: Bid;
        Insert: Partial<Omit<Bid, "user_id">> & { user_id: string };
        Update: Partial<Omit<Bid, "id" | "user_id" | "created_at">>;
        Relationships: [];
      };
    };
    Views: Record<never, never>;
    Functions: Record<never, never>;
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};
