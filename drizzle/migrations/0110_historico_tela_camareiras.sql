-- Área do Gestor › Histórico das Camareiras.
-- A tela das camareiras é a tabela room_housekeeping, que é SOBRESCRITA a cada sincronização do Cloudbeds e a
-- cada ação de camareira/recepção — não sobrava nada do dia anterior. Esta migração passa a gravar cada mudança
-- dos campos que aparecem na tela (quem mudou, quando, antes e depois) e um "marco" com a tela inteira no início
-- de cada dia. Com isso o gestor vê como a tela estava em qualquer hora e se a mudança veio do sistema
-- (Cloudbeds), da recepção ou da camareira. Idempotente.

CREATE TABLE IF NOT EXISTS public.room_housekeeping_log (
  id bigserial PRIMARY KEY,
  property text NOT NULL,
  room_number text NOT NULL,
  changed_at timestamptz NOT NULL DEFAULT now(),
  -- 'sistema' (sincronização do Cloudbeds / agendamentos), 'usuario' (alguém no app) ou 'marco' (foto do início do dia)
  origem text NOT NULL,
  changed_by uuid,
  changed_by_name text,
  changed_by_papel text,
  changed_fields text[] NOT NULL DEFAULT '{}',
  antes jsonb,
  depois jsonb NOT NULL
);

CREATE INDEX IF NOT EXISTS room_housekeeping_log_prop_quando
  ON public.room_housekeeping_log (property, changed_at);
CREATE INDEX IF NOT EXISTS room_housekeeping_log_quarto
  ON public.room_housekeeping_log (property, room_number, changed_at);

ALTER TABLE public.room_housekeeping_log ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS room_housekeeping_log_gestor_le ON public.room_housekeeping_log;
CREATE POLICY room_housekeeping_log_gestor_le ON public.room_housekeeping_log
  FOR SELECT TO authenticated
  USING (private.has_role(auth.uid(), 'gestor'::app_role) OR private.has_role(auth.uid(), 'admin'::app_role));

-- Campos que aparecem na tela das camareiras.
CREATE OR REPLACE FUNCTION private.room_housekeeping_tela(r public.room_housekeeping)
RETURNS jsonb
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $$
  SELECT jsonb_build_object(
    'assigned_task', r.assigned_task,
    'assigned_camareira', r.assigned_camareira,
    'status', r.status,
    'service_status', r.service_status,
    'condition', r.condition,
    'is_dnd', r.is_dnd,
    'blink_troca', r.blink_troca,
    'room_type', r.room_type,
    'guest_name', r.guest_name,
    'pax', r.pax,
    'guest_checkout_date', r.guest_checkout_date,
    'departing_guest_name', r.departing_guest_name,
    'arrival_time', r.arrival_time,
    'next_guest_name', r.next_guest_name,
    'next_pax', r.next_pax,
    'next_arrival_time', r.next_arrival_time,
    'has_eci', r.has_eci,
    'eci_time', r.eci_time,
    'has_lco', r.has_lco,
    'lco_time', r.lco_time,
    'block_kind', r.block_kind,
    'block_reason', r.block_reason,
    'room_comment', r.room_comment,
    'has_pending_payment', r.has_pending_payment,
    'has_pending_docs', r.has_pending_docs
  );
$$;

CREATE OR REPLACE FUNCTION private.room_housekeeping_quem(p_uid uuid, OUT nome text, OUT papel text)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_uid IS NULL THEN
    nome := 'Sistema (Cloudbeds)';
    papel := 'sistema';
    RETURN;
  END IF;
  SELECT p.nome INTO nome FROM public.profiles p WHERE p.id = p_uid;
  papel := CASE
    WHEN private.has_role(p_uid, 'gestor'::app_role) OR private.has_role(p_uid, 'admin'::app_role) THEN 'gestor'
    WHEN private.has_role(p_uid, 'recepcao'::app_role) THEN 'recepcao'
    WHEN private.has_role(p_uid, 'camareira'::app_role) THEN 'camareira'
    ELSE 'funcionario'
  END;
END;
$$;

CREATE OR REPLACE FUNCTION private.tg_room_housekeeping_log()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_antes jsonb;
  v_depois jsonb;
  v_campos text[];
  v_uid uuid := auth.uid();
  v_nome text;
  v_papel text;
BEGIN
  v_depois := private.room_housekeeping_tela(NEW);
  IF TG_OP = 'UPDATE' THEN
    v_antes := private.room_housekeeping_tela(OLD);
    SELECT coalesce(array_agg(k ORDER BY k), '{}') INTO v_campos
    FROM jsonb_object_keys(v_depois) k
    WHERE v_depois -> k IS DISTINCT FROM v_antes -> k;
    IF coalesce(array_length(v_campos, 1), 0) = 0 THEN
      RETURN NEW;
    END IF;
  ELSE
    v_campos := ARRAY['novo'];
  END IF;

  SELECT q.nome, q.papel INTO v_nome, v_papel FROM private.room_housekeeping_quem(v_uid) q;

  INSERT INTO public.room_housekeeping_log
    (property, room_number, origem, changed_by, changed_by_name, changed_by_papel, changed_fields, antes, depois)
  VALUES
    (NEW.property, NEW.room_number, CASE WHEN v_uid IS NULL THEN 'sistema' ELSE 'usuario' END,
     v_uid, v_nome, v_papel, v_campos, v_antes, v_depois);
  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  -- O registro nunca pode travar a tela das camareiras nem a sincronização.
  RAISE WARNING 'room_housekeeping_log: %', SQLERRM;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS room_housekeeping_log_tg ON public.room_housekeeping;
CREATE TRIGGER room_housekeeping_log_tg
  AFTER INSERT OR UPDATE ON public.room_housekeeping
  FOR EACH ROW EXECUTE FUNCTION private.tg_room_housekeeping_log();

-- Marco do dia: foto da tela inteira, uma vez por dia (horário de SP). Também apaga registros com mais de 180 dias.
-- Chamado pelo agendamento às 00:05 e pela tela do gestor (se o marco de hoje ainda não existir).
CREATE OR REPLACE FUNCTION public.historico_camareiras_marco_do_dia()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_hoje date := (now() AT TIME ZONE 'America/Sao_Paulo')::date;
  v_inicio timestamptz := (v_hoje::timestamp AT TIME ZONE 'America/Sao_Paulo');
  v_n integer := 0;
BEGIN
  IF v_uid IS NOT NULL
     AND NOT (private.has_role(v_uid, 'gestor'::app_role) OR private.has_role(v_uid, 'admin'::app_role)) THEN
    RAISE EXCEPTION 'Sem permissão';
  END IF;

  INSERT INTO public.room_housekeeping_log (property, room_number, origem, changed_by_name, changed_by_papel, depois)
  SELECT rh.property, rh.room_number, 'marco', 'Início do dia', 'sistema', private.room_housekeeping_tela(rh)
  FROM public.room_housekeeping rh
  WHERE NOT EXISTS (
    SELECT 1 FROM public.room_housekeeping_log l
    WHERE l.property = rh.property AND l.room_number = rh.room_number
      AND l.origem = 'marco' AND l.changed_at >= v_inicio
  );
  GET DIAGNOSTICS v_n = ROW_COUNT;

  DELETE FROM public.room_housekeeping_log WHERE changed_at < now() - interval '180 days';
  RETURN v_n;
END;
$$;

REVOKE ALL ON FUNCTION public.historico_camareiras_marco_do_dia() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.historico_camareiras_marco_do_dia() TO authenticated;

DO $$
DECLARE v_job bigint;
BEGIN
  SELECT jobid INTO v_job FROM cron.job WHERE jobname = 'historico-camareiras-marco';
  IF v_job IS NOT NULL THEN
    PERFORM cron.unschedule(v_job);
  END IF;
  -- 03:05 UTC = 00:05 em São Paulo
  PERFORM cron.schedule('historico-camareiras-marco', '5 3 * * *', 'SELECT public.historico_camareiras_marco_do_dia()');
END $$;
