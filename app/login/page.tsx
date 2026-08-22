import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/LoginForm";
import { ThemeToggle } from "@/components/header/ThemeToggle";
import { SetupNotice } from "@/components/workspace/SetupNotice";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  if (!isSupabaseConfigured()) return <SetupNotice />;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) redirect("/");

  const params = await searchParams;
  const initialError = typeof params.error === "string" ? params.error : undefined;

  return (
    <main className="flex min-h-full flex-col bg-bg">
      <div className="flex justify-end p-4">
        <ThemeToggle />
      </div>

      <div className="flex flex-1 items-center justify-center px-6 pb-24">
        <div className="w-full max-w-sm">
          <div className="mb-8 text-center">
            <span
              aria-hidden="true"
              className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-brand text-xl font-semibold text-on-brand"
            >
              B
            </span>
            <h1 className="text-2xl font-semibold text-ink">Upwork Bidding</h1>
            <p className="mt-1 text-sm text-ink-muted">
              Write, preview and keep every proposal in one place.
            </p>
          </div>

          <LoginForm initialError={initialError} />
        </div>
      </div>
    </main>
  );
}
