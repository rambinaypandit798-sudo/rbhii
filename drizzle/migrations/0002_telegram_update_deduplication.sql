CREATE TABLE public.telegram_updates (update_id bigint PRIMARY KEY, state text NOT NULL DEFAULT 'processing', created_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.telegram_updates TO service_role;
ALTER TABLE public.telegram_updates ENABLE ROW LEVEL SECURITY;