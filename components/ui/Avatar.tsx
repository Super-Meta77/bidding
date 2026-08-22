import { cn } from "@/lib/cn";

function initialsOf(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function Avatar({
  src,
  name,
  size = 48,
  className,
}: {
  src?: string | null;
  name: string;
  size?: number;
  className?: string;
}) {
  const shared = cn(
    "shrink-0 rounded-full object-cover bg-chip select-none",
    className,
  );

  if (src) {
    return (
      // The Supabase Storage host varies per project, so a plain <img> avoids
      // hardcoding next/image remotePatterns for it.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={name ? `${name}'s profile photo` : "Profile photo"}
        width={size}
        height={size}
        className={shared}
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <span
      className={cn(
        shared,
        "inline-flex items-center justify-center font-semibold text-ink-muted",
      )}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.36) }}
      aria-hidden="true"
    >
      {initialsOf(name)}
    </span>
  );
}
