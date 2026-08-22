import { cn } from "@/lib/cn";

const control =
  "w-full rounded-lg border border-line bg-card text-ink placeholder:text-ink-subtle " +
  "transition-colors duration-150 hover:border-line-strong " +
  "focus:border-brand focus:outline-none focus-visible:outline-none " +
  "disabled:opacity-60 disabled:cursor-not-allowed";

export function Input({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(control, "h-10 px-3 text-sm", className)} {...props} />;
}

export function TextArea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea className={cn(control, "px-3 py-2 text-sm", className)} {...props} />
  );
}

export function Label({
  className,
  children,
  ...props
}: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn("block text-[13px] font-medium text-ink-muted", className)}
      {...props}
    >
      {children}
    </label>
  );
}

/** Label + control + optional hint, stacked. */
export function FormRow({
  label,
  hint,
  htmlFor,
  className,
  children,
}: {
  label: string;
  hint?: string;
  htmlFor?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {hint && <p className="text-xs text-ink-subtle">{hint}</p>}
    </div>
  );
}
