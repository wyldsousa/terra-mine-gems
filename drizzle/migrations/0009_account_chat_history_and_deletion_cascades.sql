ALTER TABLE public.profiles ADD COLUMN assistant_name text NOT NULL DEFAULT 'Chat IA';
ALTER TABLE public.profiles ADD COLUMN assistant_avatar text;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_auth_account_fkey FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE public.coin_earnings ADD CONSTRAINT coin_earnings_profile_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;
ALTER TABLE public.user_calculator_data ADD CONSTRAINT calculator_data_profile_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;
CREATE TABLE public.chat_messages (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
 message_key text NOT NULL,
 message jsonb NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(user_id, message_key)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.chat_messages TO authenticated;
GRANT ALL ON public.chat_messages TO service_role;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;
CREATE INDEX chat_messages_owner_time_idx ON public.chat_messages(user_id, created_at);
CREATE POLICY "Own chat select" ON public.chat_messages FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
CREATE POLICY "Own chat insert" ON public.chat_messages FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Own chat update" ON public.chat_messages FOR UPDATE TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Own chat delete" ON public.chat_messages FOR DELETE TO authenticated USING ((select auth.uid()) = user_id);