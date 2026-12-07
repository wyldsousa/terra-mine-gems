CREATE OR REPLACE FUNCTION public.commit_chat_calculator(p_message_key text, p_action_index integer, p_game text, p_data jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path=public AS $$
DECLARE owner uuid := (select auth.uid()); saved jsonb; action jsonb; flags jsonb;
BEGIN
 IF owner IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
 SELECT message INTO saved FROM public.chat_messages WHERE user_id=owner AND message_key=p_message_key FOR UPDATE;
 IF saved IS NULL THEN RAISE EXCEPTION 'Message not found'; END IF;
 action := saved->'actions'->p_action_index;
 IF action IS NULL OR action->>'kind' <> 'items' OR action->>'game' <> p_game OR p_game NOT IN ('terramine','atlas','fortune','land-rents') THEN RAISE EXCEPTION 'Invalid action'; END IF;
 flags := COALESCE(saved->'applied','[]'::jsonb);
 IF flags @> jsonb_build_array(p_action_index) THEN
  RETURN (SELECT data FROM public.user_calculator_data WHERE user_id=owner AND game=p_game);
 END IF;
 IF jsonb_typeof(p_data) <> 'object' OR octet_length(p_data::text)>5000000 THEN RAISE EXCEPTION 'Invalid calculator'; END IF;
 INSERT INTO public.user_calculator_data(user_id,game,data) VALUES(owner,p_game,p_data)
 ON CONFLICT(user_id,game) DO UPDATE SET data=excluded.data,updated_at=now();
 UPDATE public.chat_messages SET message=jsonb_set(saved,'{applied}',flags || jsonb_build_array(p_action_index)) WHERE user_id=owner AND message_key=p_message_key;
 RETURN p_data;
END $$;
REVOKE ALL ON FUNCTION public.commit_chat_calculator(text,integer,text,jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.commit_chat_calculator(text,integer,text,jsonb) TO authenticated;