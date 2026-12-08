CREATE OR REPLACE FUNCTION public.terramine_income_summary(p_data jsonb)
RETURNS jsonb LANGUAGE plpgsql IMMUTABLE SET search_path=public AS $$
DECLARE p jsonb:=coalesce(p_data->'params','{}'); n integer; mult numeric; monthly_base numeric:=0; daily numeric; hours numeric; days numeric; annual_days numeric; level_step numeric; max_level numeric;
BEGIN
 IF jsonb_typeof(p_data->'mines') IS DISTINCT FROM 'array' THEN RETURN NULL; END IF;
 n:=jsonb_array_length(p_data->'mines');
 mult:=CASE WHEN n<=50 THEN 5 WHEN n<=150 THEN 7.5 WHEN n<=300 THEN 10 WHEN n<=600 THEN 12 WHEN n<=1200 THEN 14 WHEN n<=2500 THEN 16 WHEN n<=5000 THEN 18 ELSE 20 END;
 days:=coalesce((p->>'daysPerMonth')::numeric,30); annual_days:=coalesce((p->>'daysPerYear')::numeric,365); hours:=least(24,greatest(0,coalesce((p->>'boostHoursPerDay')::numeric,0))); level_step:=coalesce((p->>'levelStep')::numeric,0.01); max_level:=coalesce((p->>'maxLevel')::numeric,100);
 IF days<=0 OR annual_days<=0 OR max_level<1 THEN RETURN NULL; END IF;
 SELECT coalesce(sum(coalesce((p->'baseMonthly'->>(m->>'type'))::numeric,CASE m->>'type' WHEN 'rock' THEN 0.002851 WHEN 'coal' THEN 0.004147 WHEN 'gold' THEN 0.005702 WHEN 'diamond' THEN 0.011405 END) * (1+(least(max_level,greatest(1,floor(coalesce((m->>'level')::numeric,1))))-1)*level_step)),0) INTO monthly_base FROM jsonb_array_elements(p_data->'mines') m;
 IF EXISTS(SELECT 1 FROM jsonb_array_elements(p_data->'mines') m WHERE m->>'type' NOT IN ('rock','coal','gold','diamond')) THEN RETURN NULL; END IF;
 daily:=monthly_base/days/24*(hours*mult+24-hours);
 RETURN jsonb_build_object('units',n,'daily',daily,'weekly',daily*7,'monthly',daily*days,'yearly',daily*annual_days,'boost',mult);
EXCEPTION WHEN invalid_text_representation OR numeric_value_out_of_range THEN RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION public.terramine_income_summary(jsonb) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.terramine_income_summary(jsonb) TO authenticated,service_role;
CREATE OR REPLACE FUNCTION public.enforce_terramine_summary() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE summary jsonb;
BEGIN
 IF NEW.game<>'terramine' THEN RETURN NEW; END IF;
 SELECT public.terramine_income_summary(data) INTO summary FROM public.user_calculator_data WHERE user_id=NEW.user_id AND game='terramine';
 IF summary IS NULL OR (summary->>'units')::integer<>NEW.units_count THEN RETURN NEW; END IF;
 NEW.daily_income:=(summary->>'daily')::numeric; NEW.weekly_income:=(summary->>'weekly')::numeric; NEW.monthly_income:=(summary->>'monthly')::numeric; NEW.yearly_income:=(summary->>'yearly')::numeric; NEW.currency:='USD';
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.enforce_terramine_summary() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER enforce_terramine_boost BEFORE INSERT OR UPDATE ON public.public_stats FOR EACH ROW EXECUTE FUNCTION public.enforce_terramine_summary();
CREATE OR REPLACE FUNCTION public.publish_terramine_saved_summary() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE summary jsonb;
BEGIN
 IF NEW.game<>'terramine' THEN RETURN NEW; END IF;
 summary:=public.terramine_income_summary(NEW.data); IF summary IS NULL THEN RETURN NEW; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.public_stats WHERE user_id=NEW.user_id AND game='terramine') AND NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=NEW.user_id AND ranking_opt_in) THEN RETURN NEW; END IF;
 INSERT INTO public.public_stats(user_id,game,units_count,monthly_income,daily_income,weekly_income,yearly_income,currency,configured) VALUES(NEW.user_id,'terramine',(summary->>'units')::integer,(summary->>'monthly')::numeric,(summary->>'daily')::numeric,(summary->>'weekly')::numeric,(summary->>'yearly')::numeric,'USD',(summary->>'units')::integer>0)
 ON CONFLICT(user_id,game) DO UPDATE SET units_count=excluded.units_count,monthly_income=excluded.monthly_income,daily_income=excluded.daily_income,weekly_income=excluded.weekly_income,yearly_income=excluded.yearly_income,currency=excluded.currency,configured=excluded.configured;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.publish_terramine_saved_summary() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER publish_terramine_saved_boost AFTER INSERT OR UPDATE OF data ON public.user_calculator_data FOR EACH ROW EXECUTE FUNCTION public.publish_terramine_saved_summary();