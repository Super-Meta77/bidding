import { redirect } from "next/navigation";
import { SetupNotice } from "@/components/workspace/SetupNotice";
import { Workspace } from "@/components/workspace/Workspace";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export default async function HomePage() {
  if (!isSupabaseConfigured()) return <SetupNotice />;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  // Loaded here rather than in the client so the workspace renders complete on
  // the first paint, with no loading flash and no fetch-on-mount effect.
  const [bidsResult, profileResult] = await Promise.all([
    supabase.from("bids").select("*").order("updated_at", { ascending: false }),
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
  ]);

  return (
    <Workspace
      userId={user.id}
      email={user.email ?? ""}
      initialBids={bidsResult.data ?? []}
      initialProfile={profileResult.data ?? null}
      loadError={bidsResult.error?.message ?? profileResult.error?.message ?? null}
    />
  );
}
