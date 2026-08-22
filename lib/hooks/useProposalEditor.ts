"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Bid, BidDraft } from "@/lib/types";

export type EditorMode = "preview" | "edit";

const EMPTY_DRAFT: BidDraft = { job_title: "", job_url: "", proposal_md: "" };
const DRAFT_PREFIX = "bid-draft:";

function draftOf(bid: Bid): BidDraft {
  return {
    job_title: bid.job_title,
    job_url: bid.job_url,
    proposal_md: bid.proposal_md,
  };
}

function sameDraft(a: BidDraft, b: BidDraft) {
  return (
    a.job_title === b.job_title &&
    a.job_url === b.job_url &&
    a.proposal_md === b.proposal_md
  );
}

function readStoredDraft(id: string): BidDraft | null {
  try {
    const raw = localStorage.getItem(DRAFT_PREFIX + id);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<BidDraft>;
    if (typeof parsed.proposal_md !== "string") return null;
    return { ...EMPTY_DRAFT, ...parsed };
  } catch {
    return null;
  }
}

function writeStoredDraft(id: string, draft: BidDraft) {
  try {
    localStorage.setItem(DRAFT_PREFIX + id, JSON.stringify(draft));
  } catch {
    // Quota or private mode — the draft simply will not survive a refresh.
  }
}

function clearStoredDraft(id: string) {
  try {
    localStorage.removeItem(DRAFT_PREFIX + id);
  } catch {
    // Nothing to do.
  }
}

/**
 * The Edit/Save state machine, held above both the header card and the panes
 * so the applicant-card preview can follow the draft as it is typed.
 *
 * Selection goes through `selectBid`, which routes through a confirmation step
 * while there is unsaved work rather than silently dropping it. Callers pass
 * the `Bid` itself, not an id, so a freshly created row can be opened before
 * the list state has flushed.
 */
export function useProposalEditor(
  bids: Bid[],
  persist: (id: string, draft: BidDraft) => Promise<Bid | null>,
) {
  const first = bids.length > 0 ? bids[0] : null;

  const [selectedId, setSelectedId] = useState<string | null>(first?.id ?? null);
  const [mode, setMode] = useState<EditorMode>("preview");
  const [draft, setDraft] = useState<BidDraft>(first ? draftOf(first) : EMPTY_DRAFT);
  const [saving, setSaving] = useState(false);
  const [pendingSelect, setPendingSelect] = useState<Bid | null>(null);

  const selected = bids.find((bid) => bid.id === selectedId) ?? null;
  const dirty = selected ? !sameDraft(draft, draftOf(selected)) : false;

  const applySelection = useCallback((bid: Bid | null) => {
    setSelectedId(bid?.id ?? null);

    if (!bid) {
      setDraft(EMPTY_DRAFT);
      setMode("preview");
      return;
    }

    // An unsaved draft from a previous session reopens straight into editing.
    const stored = readStoredDraft(bid.id);
    if (stored && !sameDraft(stored, draftOf(bid))) {
      setDraft(stored);
      setMode("edit");
      return;
    }

    clearStoredDraft(bid.id);
    setDraft(draftOf(bid));
    setMode("preview");
  }, []);

  // Recovering a draft means reading localStorage, which is unavailable during
  // the server render — so it has to happen once after hydration rather than in
  // the state initializers above.
  const recovered = useRef(false);
  useEffect(() => {
    if (recovered.current || !selected) return;
    recovered.current = true;

    const stored = readStoredDraft(selected.id);
    if (!stored || sameDraft(stored, draftOf(selected))) return;

    // Reading back an external store (localStorage) once after hydration is
    // what an effect is for; this runs at most once per mount.
    /* eslint-disable react-hooks/set-state-in-effect */
    setDraft(stored);
    setMode("edit");
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [selected]);

  /** Returns false when the switch was deferred to the discard confirmation. */
  const selectBid = useCallback(
    (bid: Bid): boolean => {
      if (bid.id === selectedId) return true;
      if (dirty) {
        setPendingSelect(bid);
        return false;
      }
      applySelection(bid);
      return true;
    },
    [applySelection, dirty, selectedId],
  );

  const confirmPendingSelect = useCallback(() => {
    if (selectedId) clearStoredDraft(selectedId);
    applySelection(pendingSelect);
    setPendingSelect(null);
  }, [applySelection, pendingSelect, selectedId]);

  const cancelPendingSelect = useCallback(() => setPendingSelect(null), []);

  const startEdit = useCallback(() => setMode("edit"), []);

  const updateDraft = useCallback(
    (patch: Partial<BidDraft>) => {
      setDraft((previous) => {
        const next = { ...previous, ...patch };
        if (selectedId) writeStoredDraft(selectedId, next);
        return next;
      });
    },
    [selectedId],
  );

  const discardEdit = useCallback(() => {
    if (selected) {
      clearStoredDraft(selected.id);
      setDraft(draftOf(selected));
    }
    setMode("preview");
  }, [selected]);

  /** Persists, then collapses the split back to a single preview pane. */
  const saveDraft = useCallback(async () => {
    if (!selected || saving) return;

    setSaving(true);
    const saved = await persist(selected.id, draft);
    setSaving(false);

    if (saved) {
      clearStoredDraft(saved.id);
      setDraft(draftOf(saved));
      setMode("preview");
    }
  }, [draft, persist, saving, selected]);

  /** Called after a delete so the pane never points at a removed row. */
  const forgetBid = useCallback(
    (id: string) => {
      clearStoredDraft(id);
      if (id !== selectedId) return;
      applySelection(bids.find((bid) => bid.id !== id) ?? null);
    },
    [applySelection, bids, selectedId],
  );

  // Last line of defence for a hard reload or tab close mid-edit.
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  return {
    selected,
    selectedId,
    mode,
    draft,
    dirty,
    saving,
    pendingSelect,
    selectBid,
    confirmPendingSelect,
    cancelPendingSelect,
    startEdit,
    updateDraft,
    discardEdit,
    saveDraft,
    forgetBid,
  };
}
