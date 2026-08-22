"use client";

import { useState } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Chip } from "@/components/ui/Chip";
import { IconButton } from "@/components/ui/Button";
import {
  BriefcaseIcon,
  ClockIcon,
  CrownIcon,
  DollarIcon,
  PencilIcon,
  SkillsIcon,
  ThumbDownIcon,
  ThumbUpIcon,
} from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { stripMarkdown, truncate } from "@/lib/markdown";
import type { Profile } from "@/lib/types";

const COLLAPSED_COVER_LETTER = 190;
const VISIBLE_SKILLS = 8;

function formatCount(value: number | null | undefined) {
  return value === null || value === undefined ? "—" : value.toLocaleString();
}

function formatRate(value: number | null | undefined) {
  return value === null || value === undefined ? "—" : `$${value.toFixed(2)}`;
}

function Stat({
  icon,
  children,
}: {
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <li className="flex items-start gap-2 text-[13px] text-ink-muted">
      <span className="mt-0.5 shrink-0 text-ink-subtle">{icon}</span>
      <span className="min-w-0">{children}</span>
    </li>
  );
}

/**
 * A replica of the card a client sees in their Upwork proposal list. The
 * cover-letter text is fed by the live draft, so it updates as the proposal is
 * typed. The thumbs / Message / Hire cluster is deliberately inert: it is part
 * of what the client sees, not something to act on from here.
 */
export function ProposalCard({
  profile,
  coverLetterMarkdown,
  onEditProfile,
}: {
  profile: Profile | null;
  coverLetterMarkdown: string;
  onEditProfile: () => void;
}) {
  const [expanded, setExpanded] = useState(false);

  const name = profile?.display_name?.trim() || "Your name";
  const country = profile?.country?.trim() || "Your country";
  const headline = profile?.headline?.trim() || "Your professional headline";
  const skills = profile?.skills ?? [];
  const shownSkills = skills.slice(0, VISIBLE_SKILLS);
  const overflowSkills = skills.length - shownSkills.length;

  const coverLetter = stripMarkdown(coverLetterMarkdown);
  const isLong = coverLetter.length > COLLAPSED_COVER_LETTER;
  const coverLetterText = expanded
    ? coverLetter
    : truncate(coverLetter, COLLAPSED_COVER_LETTER);

  return (
    <section
      role="button"
      tabIndex={0}
      aria-label="Your Upwork profile card. Activate to edit your profile."
      onClick={onEditProfile}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget) return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onEditProfile();
        }
      }}
      className={cn(
        "group/card relative cursor-pointer rounded-xl border border-line bg-card",
        "px-5 py-4 transition-colors hover:border-line-strong",
      )}
    >
      <IconButton
        label="Edit profile"
        size="sm"
        onClick={(event) => {
          event.stopPropagation();
          onEditProfile();
        }}
        className="absolute right-2 top-2 opacity-0 transition-opacity group-hover/card:opacity-100 focus-visible:opacity-100"
      >
        <PencilIcon size={15} />
      </IconButton>

      <div className="grid grid-cols-1 gap-x-8 gap-y-6 md:grid-cols-2 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,1.2fr)]">
        {/* Identity, plus the action cluster the client would see */}
        <div className="flex gap-3">
          <Avatar src={profile?.avatar_url} name={name} size={44} />
          <div className="min-w-0">
            <p className="truncate text-[15px] font-semibold text-ink">{name}</p>
            <p className="truncate text-[13px] text-ink-muted">{country}</p>
            <p className="mt-1 line-clamp-2 text-[13px] leading-snug text-ink">
              {headline}
            </p>

            <div
              className="mt-3 flex items-center gap-2"
              onClick={(event) => event.stopPropagation()}
              aria-hidden="true"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-line text-ink-muted">
                <ThumbUpIcon size={14} />
              </span>
              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-line text-ink-muted">
                <ThumbDownIcon size={14} />
              </span>
              <span className="rounded-full border border-brand px-3 py-1 text-xs font-medium text-brand-link">
                Message
              </span>
              <span className="rounded-full bg-brand px-3 py-1 text-xs font-medium text-on-brand">
                Hire
              </span>
            </div>
          </div>
        </div>

        {/* Stats */}
        <ul className="space-y-2">
          <Stat icon={<CrownIcon size={15} />}>
            <span className="font-semibold text-ink">
              {profile?.job_success === null || profile?.job_success === undefined
                ? "—"
                : `${profile.job_success}%`}
            </span>{" "}
            Job Success
          </Stat>
          <Stat icon={<BriefcaseIcon size={15} />}>
            <span className="font-semibold text-ink">
              {formatCount(profile?.completed_jobs)}
            </span>{" "}
            completed jobs
          </Stat>
          <Stat icon={<ClockIcon size={15} />}>
            <span className="font-semibold text-ink">
              {formatCount(profile?.total_hours)}
            </span>{" "}
            total hours
          </Stat>
          <Stat icon={<DollarIcon size={15} />}>
            <span className="font-semibold text-ink">
              {profile?.total_earned?.trim() || "—"}
            </span>{" "}
            earned
          </Stat>
        </ul>

        {/* Skills */}
        <div>
          <p className="flex items-center gap-2 text-[13px] text-ink-muted">
            <SkillsIcon size={15} className="text-ink-subtle" />
            <span>
              <span className="font-semibold text-ink">{skills.length}</span>{" "}
              {skills.length === 1 ? "skill" : "skills"} on their profile
            </span>
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {shownSkills.length === 0 ? (
              <span className="text-[13px] text-ink-subtle">
                Add your skills in the profile editor.
              </span>
            ) : (
              <>
                {shownSkills.map((skill) => (
                  <Chip key={skill}>{skill}</Chip>
                ))}
                {overflowSkills > 0 && <Chip>+{overflowSkills}</Chip>}
              </>
            )}
          </div>
        </div>

        {/* Rate and cover letter */}
        <div className="min-w-0">
          <p className="text-[15px]">
            <span className="font-semibold text-ink">
              {formatRate(profile?.hourly_rate)}
            </span>
            <span className="text-ink-muted">/hr</span>
          </p>
          <p className="mt-2 text-[13px] leading-relaxed text-ink">
            <span className="text-ink-muted">Cover letter - </span>
            {coverLetterText || (
              <span className="text-ink-subtle">
                Start typing your proposal to see it here.
              </span>
            )}
          </p>
          {isLong && (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                setExpanded((value) => !value);
              }}
              className="mt-1 text-[13px] text-ink underline underline-offset-2 hover:text-brand-link"
            >
              {expanded ? "View less" : "View more"}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
