CREATE EXTENSION IF NOT EXISTS vector WITH SCHEMA extensions;

CREATE TABLE public.memories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  content text NOT NULL,
  source text NOT NULL DEFAULT 'vault',
  embedding extensions.vector(768),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.memories TO service_role;
ALTER TABLE public.memories ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.telegram_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  chat_id bigint NOT NULL,
  role text NOT NULL,
  content text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.telegram_messages TO service_role;
ALTER TABLE public.telegram_messages ENABLE ROW LEVEL SECURITY;
CREATE INDEX telegram_messages_chat_idx ON public.telegram_messages (chat_id, created_at DESC);

CREATE OR REPLACE FUNCTION public.match_memories(query_embedding extensions.vector(768), match_count int DEFAULT 5)
RETURNS TABLE (id uuid, content text, similarity float)
LANGUAGE sql STABLE
SET search_path = public, extensions
AS $$
  SELECT m.id, m.content, 1 - (m.embedding <=> query_embedding) AS similarity
  FROM public.memories m
  WHERE m.embedding IS NOT NULL
  ORDER BY m.embedding <=> query_embedding
  LIMIT match_count;
$$;
REVOKE EXECUTE ON FUNCTION public.match_memories FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.match_memories TO service_role;