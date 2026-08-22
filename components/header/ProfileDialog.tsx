"use client";

import { useRef, useState } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { FormRow, Input } from "@/components/ui/Field";
import { CameraIcon } from "@/components/ui/icons";
import type { Profile, ProfileUpdate } from "@/lib/types";

type FormState = {
  display_name: string;
  country: string;
  headline: string;
  job_success: string;
  completed_jobs: string;
  total_hours: string;
  total_earned: string;
  hourly_rate: string;
  skills: string;
  avatar_url: string | null;
};

const MAX_AVATAR_BYTES = 2 * 1024 * 1024;

function toFormState(profile: Profile | null): FormState {
  return {
    display_name: profile?.display_name ?? "",
    country: profile?.country ?? "",
    headline: profile?.headline ?? "",
    job_success: profile?.job_success?.toString() ?? "",
    completed_jobs: profile?.completed_jobs?.toString() ?? "",
    total_hours: profile?.total_hours?.toString() ?? "",
    total_earned: profile?.total_earned ?? "",
    hourly_rate: profile?.hourly_rate?.toString() ?? "",
    skills: (profile?.skills ?? []).join(", "),
    avatar_url: profile?.avatar_url ?? null,
  };
}

function toNumber(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed.replace(/,/g, ""));
  return Number.isFinite(parsed) ? parsed : null;
}

type ProfileDialogProps = {
  open: boolean;
  profile: Profile | null;
  onClose: () => void;
  onSave: (patch: ProfileUpdate) => Promise<Profile | null>;
  onUploadAvatar: (file: File) => Promise<string | null>;
};

/**
 * The form is mounted only while the dialog is open, so every visit starts
 * from the saved profile without an effect to re-seed stale state.
 */
export function ProfileDialog(props: ProfileDialogProps) {
  if (!props.open) return null;
  return <ProfileDialogForm {...props} />;
}

function ProfileDialogForm({
  profile,
  onClose,
  onSave,
  onUploadAvatar,
}: ProfileDialogProps) {
  const [form, setForm] = useState<FormState>(() => toFormState(profile));
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const set = (key: keyof FormState) => (value: string) =>
    setForm((previous) => ({ ...previous, [key]: value }));

  async function handleFile(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Choose an image file.");
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      setError("That image is larger than 2 MB. Pick a smaller one.");
      return;
    }

    setError(null);
    setUploading(true);
    const url = await onUploadAvatar(file);
    setUploading(false);

    if (url) {
      setForm((previous) => ({ ...previous, avatar_url: url }));
    } else {
      setError("The upload failed. Check that the avatars bucket exists.");
    }
  }

  async function handleSave() {
    setSaving(true);
    setError(null);

    const saved = await onSave({
      display_name: form.display_name.trim(),
      country: form.country.trim(),
      headline: form.headline.trim(),
      avatar_url: form.avatar_url,
      job_success: toNumber(form.job_success),
      completed_jobs: toNumber(form.completed_jobs),
      total_hours: toNumber(form.total_hours),
      total_earned: form.total_earned.trim() || null,
      hourly_rate: toNumber(form.hourly_rate),
      skills: form.skills
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean),
    });

    setSaving(false);
    if (saved) onClose();
    else setError("Could not save your profile. Please try again.");
  }

  return (
    <Dialog
      open
      onClose={onClose}
      title="Your Upwork profile"
      description="These details fill the applicant card at the top of the workspace."
      footer={
        <>
          <Button variant="subtle" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave} loading={saving}>
            Save profile
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <div className="flex items-center gap-4">
          <Avatar src={form.avatar_url} name={form.display_name} size={64} />
          <div>
            <input
              ref={fileInput}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => {
                void handleFile(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
            <Button
              variant="subtle"
              size="sm"
              loading={uploading}
              onClick={() => fileInput.current?.click()}
            >
              {!uploading && <CameraIcon size={15} />}
              {form.avatar_url ? "Replace photo" : "Upload photo"}
            </Button>
            <p className="mt-1.5 text-xs text-ink-subtle">JPG or PNG, up to 2 MB.</p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormRow label="Name" htmlFor="display_name">
            <Input
              id="display_name"
              value={form.display_name}
              onChange={(event) => set("display_name")(event.target.value)}
              placeholder="Vladyslav L."
            />
          </FormRow>

          <FormRow label="Country" htmlFor="country">
            <Input
              id="country"
              value={form.country}
              onChange={(event) => set("country")(event.target.value)}
              placeholder="Ukraine"
            />
          </FormRow>
        </div>

        <FormRow label="Headline" htmlFor="headline">
          <Input
            id="headline"
            value={form.headline}
            onChange={(event) => set("headline")(event.target.value)}
            placeholder="Full-Stack Web Developer | TypeScript | Node.js | React"
          />
        </FormRow>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormRow label="Job Success (%)" htmlFor="job_success">
            <Input
              id="job_success"
              inputMode="numeric"
              value={form.job_success}
              onChange={(event) => set("job_success")(event.target.value)}
              placeholder="100"
            />
          </FormRow>

          <FormRow label="Completed jobs" htmlFor="completed_jobs">
            <Input
              id="completed_jobs"
              inputMode="numeric"
              value={form.completed_jobs}
              onChange={(event) => set("completed_jobs")(event.target.value)}
              placeholder="4"
            />
          </FormRow>

          <FormRow label="Total hours" htmlFor="total_hours">
            <Input
              id="total_hours"
              inputMode="numeric"
              value={form.total_hours}
              onChange={(event) => set("total_hours")(event.target.value)}
              placeholder="3840"
            />
          </FormRow>

          <FormRow
            label="Total earned"
            htmlFor="total_earned"
            hint="Upwork shows a band, so type it as it appears."
          >
            <Input
              id="total_earned"
              value={form.total_earned}
              onChange={(event) => set("total_earned")(event.target.value)}
              placeholder="$100K+"
            />
          </FormRow>
        </div>

        <FormRow label="Hourly rate (USD)" htmlFor="hourly_rate">
          <Input
            id="hourly_rate"
            inputMode="decimal"
            value={form.hourly_rate}
            onChange={(event) => set("hourly_rate")(event.target.value)}
            placeholder="30"
          />
        </FormRow>

        <FormRow
          label="Skills"
          htmlFor="skills"
          hint="Comma separated. The card shows the first eight, then a +N chip."
        >
          <Input
            id="skills"
            value={form.skills}
            onChange={(event) => set("skills")(event.target.value)}
            placeholder="Angular, MySQL, Amazon Web Services, TypeScript, React"
          />
        </FormRow>

        {error && (
          <p
            role="alert"
            className="rounded-lg bg-danger-soft px-3 py-2 text-[13px] text-danger"
          >
            {error}
          </p>
        )}
      </div>
    </Dialog>
  );
}
