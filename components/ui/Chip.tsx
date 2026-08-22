import { cn } from "@/lib/cn";

export function Chip({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full bg-chip px-3 py-1 text-[13px] text-chip-ink",
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}
