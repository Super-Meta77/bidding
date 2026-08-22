"use client";

import { useCallback, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Profile, ProfileUpdate } from "@/lib/types";

const AVATAR_BUCKET = "avatars";

/**
 * The single profile row behind the applicant card, seeded from the server
 * render. Saving upserts, so it works even if the sign-up trigger never ran.
 */
export function useProfile(userId: string, initialProfile: Profile | null) {
  const [profile, setProfile] = useState<Profile | null>(initialProfile);
  const [error, setError] = useState<string | null>(null);

  const save = useCallback(
    async (patch: ProfileUpdate): Promise<Profile | null> => {
      const supabase = createClient();
      const { data, error: upsertError } = await supabase
        .from("profiles")
        .upsert({ id: userId, ...patch })
        .select("*")
        .single();

      if (upsertError || !data) {
        setError(upsertError?.message ?? "Could not save your profile.");
        return null;
      }

      setProfile(data);
      setError(null);
      return data;
    },
    [userId],
  );

  /**
   * Uploads to `avatars/{userId}/…`, the prefix the storage policy allows this
   * user to write. Returns the public URL to store in `avatar_url`.
   */
  const uploadAvatar = useCallback(
    async (file: File): Promise<string | null> => {
      const supabase = createClient();
      const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const path = `${userId}/avatar-${Date.now()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from(AVATAR_BUCKET)
        .upload(path, file, { upsert: true, contentType: file.type });

      if (uploadError) {
        setError(uploadError.message);
        return null;
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from(AVATAR_BUCKET).getPublicUrl(path);

      return publicUrl;
    },
    [userId],
  );

  return { profile, error, setError, save, uploadAvatar };
}
