"use client";

import { useState } from "react";
import { ProfileDialog } from "@/components/header/ProfileDialog";
import { ProposalCard } from "@/components/header/ProposalCard";
import { ProposalPane } from "@/components/proposal/ProposalPane";
import { Sidebar } from "@/components/sidebar/Sidebar";
import { Button, IconButton } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { FileTextIcon, MenuIcon, PlusIcon, XIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { useBids } from "@/lib/hooks/useBids";
import { useProfile } from "@/lib/hooks/useProfile";
import { useProposalEditor } from "@/lib/hooks/useProposalEditor";
import type { Bid, Profile } from "@/lib/types";

export function Workspace({
  userId,
  email,
  initialBids,
  initialProfile,
  loadError,
}: {
  userId: string;
  email: string;
  initialBids: Bid[];
  initialProfile: Profile | null;
  loadError: string | null;
}) {
  const { bids, error, setError, create, save, remove } = useBids(
    userId,
    initialBids,
    loadError,
  );
  const { profile, save: saveProfile, uploadAvatar } = useProfile(
    userId,
    initialProfile,
  );
  const editor = useProposalEditor(bids, save);

  const [creating, setCreating] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Bid | null>(null);
  const [navOpen, setNavOpen] = useState(false);

  async function handleCreate() {
    setCreating(true);
    const bid = await create();
    setCreating(false);
    setNavOpen(false);

    // A brand-new proposal has nothing to preview, so open it ready to type.
    if (bid && editor.selectBid(bid)) editor.startEdit();
  }

  function handleSelect(bid: Bid) {
    editor.selectBid(bid);
    setNavOpen(false);
  }

  async function handleConfirmDelete() {
    const target = deleteTarget;
    setDeleteTarget(null);
    if (!target) return;
    if (await remove(target.id)) editor.forgetBid(target.id);
  }

  return (
    <div className="flex h-full bg-bg">
      {navOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setNavOpen(false)}
          className="fixed inset-0 z-20 bg-[var(--overlay)] md:hidden"
        />
      )}

      <div
        className={cn(
          "fixed inset-y-0 left-0 z-30 w-72 transition-transform duration-200",
          "md:static md:z-auto md:w-72 md:shrink-0 md:translate-x-0",
          navOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <Sidebar
          bids={bids}
          creating={creating}
          selectedId={editor.selectedId}
          email={email}
          onSelect={handleSelect}
          onCreate={handleCreate}
          onRequestDelete={setDeleteTarget}
        />
      </div>

      <main className="flex min-w-0 flex-1 flex-col gap-4 overflow-hidden p-4">
        <div className="flex items-center gap-2 md:hidden">
          <IconButton label="Open proposals" onClick={() => setNavOpen(true)}>
            <MenuIcon size={20} />
          </IconButton>
          <span className="truncate text-sm font-medium text-ink">
            {editor.selected?.job_title || "Upwork Bidding"}
          </span>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-lg bg-danger-soft px-4 py-3 text-[13px] text-danger"
          >
            <span className="flex-1">{error}</span>
            <IconButton
              label="Dismiss error"
              size="sm"
              variant="danger"
              onClick={() => setError(null)}
              className="-my-1 h-7 w-7"
            >
              <XIcon size={14} />
            </IconButton>
          </div>
        )}

        <ProposalCard
          profile={profile}
          coverLetterMarkdown={editor.draft.proposal_md}
          onEditProfile={() => setProfileOpen(true)}
        />

        {editor.selected ? (
          <ProposalPane
            mode={editor.mode}
            draft={editor.draft}
            dirty={editor.dirty}
            saving={editor.saving}
            onChange={editor.updateDraft}
            onEdit={editor.startEdit}
            onSave={editor.saveDraft}
            onDiscard={editor.discardEdit}
          />
        ) : (
          <div className="flex min-h-0 flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-line bg-card px-6 text-center">
            <FileTextIcon size={28} className="text-ink-subtle" />
            <h2 className="mt-3 text-[15px] font-semibold text-ink">
              No proposal selected
            </h2>
            <p className="mt-1 max-w-sm text-[13px] text-ink-muted">
              Start a new proposal, write it in markdown, and watch the card above
              update the way a client would see it.
            </p>
            <Button onClick={handleCreate} loading={creating} className="mt-5">
              {!creating && <PlusIcon size={16} />}
              New proposal
            </Button>
          </div>
        )}
      </main>

      <ProfileDialog
        open={profileOpen}
        profile={profile}
        onClose={() => setProfileOpen(false)}
        onSave={saveProfile}
        onUploadAvatar={uploadAvatar}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete this proposal?"
        message={`“${deleteTarget?.job_title || "Untitled proposal"}” will be removed permanently. This cannot be undone.`}
        confirmLabel="Delete"
        destructive
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmDialog
        open={editor.pendingSelect !== null}
        title="Discard unsaved changes?"
        message="You have edits that have not been saved. Opening another proposal will discard them."
        confirmLabel="Discard and switch"
        cancelLabel="Keep editing"
        destructive
        onConfirm={editor.confirmPendingSelect}
        onCancel={editor.cancelPendingSelect}
      />
    </div>
  );
}
