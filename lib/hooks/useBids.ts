"use client";

import { useCallback, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Bid, BidDraft } from "@/lib/types";

function byNewestEdit(a: Bid, b: Bid) {
  return b.updated_at.localeCompare(a.updated_at);
}

/**
 * Owns the user's bid list, seeded from the server render so there is no
 * fetch-on-mount. The whole list stays in memory: at personal scale that makes
 * the sidebar search instant and lets Save reorder the list without a round
 * trip. If it ever outgrows that, swap the in-memory filter in `Sidebar` for a
 * server-side query — nothing else here changes.
 */
export function useBids(userId: string, initialBids: Bid[], initialError: string | null) {
  const [bids, setBids] = useState<Bid[]>(initialBids);
  const [error, setError] = useState<string | null>(initialError);

  const reload = useCallback(async () => {
    const supabase = createClient();
    const { data, error: queryError } = await supabase
      .from("bids")
      .select("*")
      .order("updated_at", { ascending: false });

    if (queryError) {
      setError(queryError.message);
      return;
    }
    setBids(data ?? []);
    setError(null);
  }, []);

  const create = useCallback(async (): Promise<Bid | null> => {
    const supabase = createClient();
    const { data, error: insertError } = await supabase
      .from("bids")
      .insert({ user_id: userId })
      .select("*")
      .single();

    if (insertError || !data) {
      setError(insertError?.message ?? "Could not create the proposal.");
      return null;
    }

    setBids((previous) => [data, ...previous]);
    setError(null);
    return data;
  }, [userId]);

  /** Optimistic: the sidebar updates on click, then reconciles with the row. */
  const save = useCallback(
    async (id: string, patch: BidDraft): Promise<Bid | null> => {
      const supabase = createClient();
      let previousRow: Bid | undefined;

      setBids((previous) => {
        previousRow = previous.find((bid) => bid.id === id);
        return previous
          .map((bid) =>
            bid.id === id
              ? { ...bid, ...patch, updated_at: new Date().toISOString() }
              : bid,
          )
          .sort(byNewestEdit);
      });

      const { data, error: updateError } = await supabase
        .from("bids")
        .update(patch)
        .eq("id", id)
        .select("*")
        .single();

      if (updateError || !data) {
        // Put the old row back so the UI never claims a save that did not land.
        const restored = previousRow;
        if (restored) {
          setBids((previous) =>
            previous.map((bid) => (bid.id === id ? restored : bid)).sort(byNewestEdit),
          );
        }
        setError(updateError?.message ?? "Could not save the proposal.");
        return null;
      }

      setBids((previous) =>
        previous.map((bid) => (bid.id === id ? data : bid)).sort(byNewestEdit),
      );
      setError(null);
      return data;
    },
    [],
  );

  const remove = useCallback(async (id: string): Promise<boolean> => {
    const supabase = createClient();
    const { error: deleteError } = await supabase.from("bids").delete().eq("id", id);

    if (deleteError) {
      setError(deleteError.message);
      return false;
    }

    setBids((previous) => previous.filter((bid) => bid.id !== id));
    setError(null);
    return true;
  }, []);

  return { bids, error, setError, create, save, remove, reload };
}
