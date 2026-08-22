import { cn } from "@/lib/cn";
import { SpinnerIcon } from "./icons";

type Variant = "primary" | "outline" | "ghost" | "subtle" | "danger";
type Size = "sm" | "md" | "lg";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
};

/** Upwork's buttons are pills, so all of these are. */
const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-medium " +
  "transition-colors duration-150 whitespace-nowrap " +
  "disabled:opacity-45 disabled:pointer-events-none";

const variants: Record<Variant, string> = {
  primary: "bg-brand text-on-brand hover:bg-brand-strong",
  outline:
    "border border-brand text-brand-link bg-transparent hover:bg-brand-soft",
  ghost: "text-ink-muted hover:bg-hover hover:text-ink",
  subtle: "bg-chip text-ink hover:bg-hover border border-line",
  danger: "text-danger hover:bg-danger-soft border border-transparent",
};

const sizes: Record<Size, string> = {
  sm: "h-8 px-3 text-[13px]",
  md: "h-10 px-5 text-sm",
  lg: "h-11 px-6 text-[15px]",
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  disabled,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled || loading}
      className={cn(base, variants[variant], sizes[size], className)}
      {...props}
    >
      {loading && <SpinnerIcon size={size === "sm" ? 14 : 16} />}
      {children}
    </button>
  );
}

type IconButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  label: string;
  variant?: Variant;
  size?: Size;
};

/** Square-ish icon-only button; `label` is required for screen readers. */
export function IconButton({
  label,
  variant = "ghost",
  size = "md",
  className,
  children,
  ...props
}: IconButtonProps) {
  const box = size === "sm" ? "h-8 w-8" : size === "lg" ? "h-11 w-11" : "h-10 w-10";
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(base, variants[variant], box, "p-0", className)}
      {...props}
    >
      {children}
    </button>
  );
}
