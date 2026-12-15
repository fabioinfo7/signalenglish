-- Execute uma vez no SQL Editor do Supabase após integrar a Fase 4.
-- Esta tabela registra o resultado de cada exercício sem armazenar áudio pessoal.
CREATE TABLE IF NOT EXISTS public.exercise_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  lesson_id uuid REFERENCES public.lessons(id) ON DELETE SET NULL,
  exercise_type text NOT NULL CHECK (exercise_type IN (
    'listen-and-choose','dictation','speed-ladder','shadowing','fill-the-gap',
    'word-order','minimal-pairs','numbers-spelling','variety-listening','ab-loop'
  )),
  prompt_en text NOT NULL DEFAULT '',
  expected_answer text NOT NULL,
  given_answer text NOT NULL DEFAULT '',
  is_correct boolean NOT NULL,
  score numeric NOT NULL DEFAULT 0 CHECK (score >= 0 AND score <= 100),
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS exercise_attempts_owner_created_idx
  ON public.exercise_attempts(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS exercise_attempts_lesson_idx
  ON public.exercise_attempts(lesson_id);
ALTER TABLE public.exercise_attempts ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS exercise_attempts_owner ON public.exercise_attempts;
CREATE POLICY exercise_attempts_owner ON public.exercise_attempts
  FOR ALL TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));
GRANT SELECT, INSERT, UPDATE, DELETE ON public.exercise_attempts TO authenticated;
GRANT ALL ON public.exercise_attempts TO service_role;
-- Se a tabela não aparecer no cliente, habilite exercise_attempts em
-- Supabase Dashboard > Integrations > Data API (exposição da tabela).
