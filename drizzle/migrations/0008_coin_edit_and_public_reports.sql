GRANT UPDATE ON public.coin_earnings TO authenticated;
CREATE POLICY "Own earnings update" ON public.coin_earnings FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS public_coin_report boolean NOT NULL DEFAULT false;
CREATE OR REPLACE FUNCTION public.public_coin_monthly(p_user uuid)
RETURNS TABLE(month text, currency text, entradas numeric, saidas numeric)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT to_char(date_trunc('month', c.earned_at), 'YYYY-MM') AS month, c.currency,
    COALESCE(SUM(c.amount) FILTER (WHERE c.kind = 'entrada'), 0),
    COALESCE(SUM(c.amount) FILTER (WHERE c.kind = 'saida'), 0)
  FROM public.coin_earnings c JOIN public.profiles p ON p.id = c.user_id
  WHERE c.user_id = p_user AND p.ranking_opt_in AND p.public_coin_report
  GROUP BY 1, 2 ORDER BY 1 DESC, 2 LIMIT 120
$$;
REVOKE EXECUTE ON FUNCTION public.public_coin_monthly(uuid) FROM public;
GRANT EXECUTE ON FUNCTION public.public_coin_monthly(uuid) TO anon, authenticated, service_role;