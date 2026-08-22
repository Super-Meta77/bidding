import { ThemeToggle } from "@/components/header/ThemeToggle";

const steps = [
  {
    title: "Create a Supabase project",
    body: "Go to supabase.com, create a project, then open Project Settings → API.",
  },
  {
    title: "Add your keys",
    body: "Copy .env.local.example to .env.local and paste in the Project URL and the anon public key.",
  },
  {
    title: "Create the tables",
    body: "In the Supabase dashboard open SQL Editor → New query, then run each file in supabase/migrations/ in filename order.",
  },
  {
    title: "Restart the dev server",
    body: "Stop npm run dev and start it again so Next.js picks up the new environment variables.",
  },
];

/**
 * Shown instead of a crash when the Supabase environment variables are absent,
 * which is the state of a fresh clone.
 */
export function SetupNotice() {
  return (
    <main className="flex min-h-full flex-col bg-bg">
      <div className="flex justify-end p-4">
        <ThemeToggle />
      </div>

      <div className="mx-auto w-full max-w-2xl px-6 pb-24">
        <h1 className="text-2xl font-semibold text-ink">Finish the setup</h1>
        <p className="mt-2 text-sm text-ink-muted">
          This app stores your proposals in Supabase. Four steps and it is ready.
        </p>

        <ol className="mt-8 space-y-4">
          {steps.map((step, index) => (
            <li
              key={step.title}
              className="flex gap-4 rounded-xl border border-line bg-card p-4"
            >
              <span
                aria-hidden="true"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-soft text-[13px] font-semibold text-brand-link"
              >
                {index + 1}
              </span>
              <div>
                <h2 className="text-sm font-semibold text-ink">{step.title}</h2>
                <p className="mt-1 text-[13px] leading-relaxed text-ink-muted">
                  {step.body}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </main>
  );
}
