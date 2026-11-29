ALTER TABLE public.telegram_updates ADD COLUMN IF NOT EXISTS reply text;
ALTER TABLE public.telegram_updates ADD COLUMN IF NOT EXISTS lease_until timestamptz;
ALTER TABLE public.telegram_updates ADD COLUMN IF NOT EXISTS sent_chunks integer NOT NULL DEFAULT 0;
CREATE OR REPLACE FUNCTION public.claim_telegram_update(p_update_id bigint) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE claimed bigint;
BEGIN
 INSERT INTO public.telegram_updates(update_id, state, lease_until) VALUES(p_update_id, 'processing', now() + interval '5 minutes')
 ON CONFLICT (update_id) DO UPDATE SET lease_until = now() + interval '5 minutes'
 WHERE telegram_updates.state <> 'completed' AND (telegram_updates.lease_until IS NULL OR telegram_updates.lease_until < now())
 RETURNING update_id INTO claimed;
 RETURN claimed IS NOT NULL;
END;
$$;
REVOKE ALL ON FUNCTION public.claim_telegram_update(bigint) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_telegram_update(bigint) TO service_role;