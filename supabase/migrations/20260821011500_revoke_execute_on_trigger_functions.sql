-- ---------------------------------------------------------------------------
-- Upwork Bidding — stop trigger functions being callable over the REST API
--
-- Supabase's security advisor flags SECURITY DEFINER functions in the `public`
-- schema because PostgREST exposes them at /rest/v1/rpc/<name>. These two are
-- trigger functions and should never be invoked directly.
--
-- Postgres checks EXECUTE when a trigger is *created*, not each time it fires,
-- so both triggers keep working after this.
-- ---------------------------------------------------------------------------

revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.set_updated_at()  from public, anon, authenticated;
