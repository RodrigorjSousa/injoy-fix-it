-- TÉCNICO (Área do Gestor › Técnico): rede da unidade em tempo real. Pedido do Rodrigo, 21/12/2026.
-- Links WAN (Claro/Vivo) do ER605 lidos pela Open API do Omada, velocidade de cada link, aparelhos conectados e
-- os dispositivos fixos (câmeras, NVR, APs, Zigbee, impressora, tablets) com IP/MAC cadastrados.
-- O histórico de quedas é gravado pelo monitor (/api/public/rede-monitor, a cada minuto, agendamento na 0115)
-- e avisa gestor/admin por push quando um link cai ou volta.
-- Só gestor/admin leem e editam. Estado e eventos só o servidor grava (service_role). Sem inserção de dados. Idempotente.

CREATE OR REPLACE FUNCTION private.rede_eh_gestor(_uid uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT _uid IS NOT NULL AND (private.has_role(_uid, 'gestor'::public.app_role) OR private.has_role(_uid, 'admin'::public.app_role))
$$;
REVOKE ALL ON FUNCTION private.rede_eh_gestor(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.rede_eh_gestor(uuid) TO authenticated;

-- Operadora e velocidade contratada de cada porta WAN do ER605 ------------------------------------------------
CREATE TABLE IF NOT EXISTS public.rede_links_config (
  unidade text NOT NULL CHECK (unidade IN ('Botafogo', 'Ipanema')),
  porta text NOT NULL CHECK (length(btrim(porta)) BETWEEN 1 AND 60),
  operadora text NOT NULL CHECK (length(btrim(operadora)) BETWEEN 1 AND 60),
  contratada_mbps numeric(8,1) CHECK (contratada_mbps IS NULL OR contratada_mbps > 0),
  atualizado_em timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (unidade, porta)
);

-- Dispositivos fixos (IP reservado no ER605) ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.rede_dispositivos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  unidade text NOT NULL CHECK (unidade IN ('Botafogo', 'Ipanema')),
  nome text NOT NULL CHECK (length(btrim(nome)) BETWEEN 1 AND 80),
  tipo text NOT NULL DEFAULT 'outro'
    CHECK (tipo IN ('camera', 'nvr', 'ap', 'zigbee', 'impressora', 'tablet', 'rede', 'outro')),
  ip inet,
  mac text CHECK (mac IS NULL OR mac ~ '^([0-9A-F]{2}-){5}[0-9A-F]{2}$'),
  observacao text,
  ativo boolean NOT NULL DEFAULT true,
  criado_em timestamptz NOT NULL DEFAULT now(),
  atualizado_em timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS rede_dispositivos_unidade_idx ON public.rede_dispositivos (unidade, tipo, nome);
-- Dois dispositivos ativos com o mesmo IP fixo na unidade = conflito: o banco recusa.
CREATE UNIQUE INDEX IF NOT EXISTS rede_dispositivos_ip_unico ON public.rede_dispositivos (unidade, ip) WHERE ativo AND ip IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS rede_dispositivos_mac_unico ON public.rede_dispositivos (unidade, mac) WHERE ativo AND mac IS NOT NULL;

-- Último estado de cada link (para saber quando mudou) ----------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.rede_links_estado (
  unidade text NOT NULL,
  porta text NOT NULL,
  operadora text NOT NULL,
  situacao text NOT NULL CHECK (situacao IN ('ok', 'instavel', 'fora', 'sem_dados')),
  desde timestamptz NOT NULL DEFAULT now(),
  atualizado_em timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (unidade, porta)
);

-- Histórico: cada vez que um link cai, fica instável ou volta -----------------------------------------------------
CREATE TABLE IF NOT EXISTS public.rede_link_eventos (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  unidade text NOT NULL,
  porta text NOT NULL,
  operadora text NOT NULL,
  de text,
  para text NOT NULL CHECK (para IN ('ok', 'instavel', 'fora', 'sem_dados')),
  duracao_s integer,
  latencia_ms integer,
  perda_pct numeric(6,2),
  em timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS rede_link_eventos_em_idx ON public.rede_link_eventos (unidade, em DESC);

ALTER TABLE public.rede_links_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rede_dispositivos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rede_links_estado ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rede_link_eventos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Gestor le links config" ON public.rede_links_config;
CREATE POLICY "Gestor le links config" ON public.rede_links_config FOR SELECT TO authenticated USING (private.rede_eh_gestor(auth.uid()));
DROP POLICY IF EXISTS "Gestor grava links config" ON public.rede_links_config;
CREATE POLICY "Gestor grava links config" ON public.rede_links_config FOR INSERT TO authenticated WITH CHECK (private.rede_eh_gestor(auth.uid()));
DROP POLICY IF EXISTS "Gestor altera links config" ON public.rede_links_config;
CREATE POLICY "Gestor altera links config" ON public.rede_links_config FOR UPDATE TO authenticated USING (private.rede_eh_gestor(auth.uid())) WITH CHECK (private.rede_eh_gestor(auth.uid()));
DROP POLICY IF EXISTS "Gestor apaga links config" ON public.rede_links_config;
CREATE POLICY "Gestor apaga links config" ON public.rede_links_config FOR DELETE TO authenticated USING (private.rede_eh_gestor(auth.uid()));

DROP POLICY IF EXISTS "Gestor le dispositivos" ON public.rede_dispositivos;
CREATE POLICY "Gestor le dispositivos" ON public.rede_dispositivos FOR SELECT TO authenticated USING (private.rede_eh_gestor(auth.uid()));
DROP POLICY IF EXISTS "Gestor cria dispositivos" ON public.rede_dispositivos;
CREATE POLICY "Gestor cria dispositivos" ON public.rede_dispositivos FOR INSERT TO authenticated WITH CHECK (private.rede_eh_gestor(auth.uid()));
DROP POLICY IF EXISTS "Gestor altera dispositivos" ON public.rede_dispositivos;
CREATE POLICY "Gestor altera dispositivos" ON public.rede_dispositivos FOR UPDATE TO authenticated USING (private.rede_eh_gestor(auth.uid())) WITH CHECK (private.rede_eh_gestor(auth.uid()));
DROP POLICY IF EXISTS "Gestor apaga dispositivos" ON public.rede_dispositivos;
CREATE POLICY "Gestor apaga dispositivos" ON public.rede_dispositivos FOR DELETE TO authenticated USING (private.rede_eh_gestor(auth.uid()));

DROP POLICY IF EXISTS "Gestor le estado links" ON public.rede_links_estado;
CREATE POLICY "Gestor le estado links" ON public.rede_links_estado FOR SELECT TO authenticated USING (private.rede_eh_gestor(auth.uid()));
DROP POLICY IF EXISTS "Gestor le eventos links" ON public.rede_link_eventos;
CREATE POLICY "Gestor le eventos links" ON public.rede_link_eventos FOR SELECT TO authenticated USING (private.rede_eh_gestor(auth.uid()));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.rede_links_config, public.rede_dispositivos TO authenticated;
GRANT SELECT ON public.rede_links_estado, public.rede_link_eventos TO authenticated;
GRANT ALL ON public.rede_links_config, public.rede_dispositivos, public.rede_links_estado, public.rede_link_eventos TO service_role;

CREATE OR REPLACE FUNCTION private.tg_rede_set_atualizado()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  NEW.atualizado_em := now();
  RETURN NEW;
END $$;
-- MAC sempre como AA-BB-CC-DD-EE-FF (aceita aa:bb:cc..., aabb.ccdd.eeff).
CREATE OR REPLACE FUNCTION private.tg_rede_dispositivo_normalizar()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  NEW.atualizado_em := now();
  IF NEW.mac IS NOT NULL THEN
    NEW.mac := upper(regexp_replace(regexp_replace(NEW.mac, '[^0-9A-Fa-f]', '', 'g'), '(..)(?!$)', '\1-', 'g'));
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS rede_dispositivos_atualizado ON public.rede_dispositivos;
CREATE TRIGGER rede_dispositivos_atualizado BEFORE INSERT OR UPDATE ON public.rede_dispositivos
  FOR EACH ROW EXECUTE FUNCTION private.tg_rede_dispositivo_normalizar();
DROP TRIGGER IF EXISTS rede_links_config_atualizado ON public.rede_links_config;
CREATE TRIGGER rede_links_config_atualizado BEFORE INSERT OR UPDATE ON public.rede_links_config
  FOR EACH ROW EXECUTE FUNCTION private.tg_rede_set_atualizado();

-- Push para gestor/admin quando um link cai ou volta (instável não avisa, para não encher o celular).
CREATE OR REPLACE FUNCTION private.tg_rede_link_evento_push()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.para = 'fora' OR (NEW.para = 'ok' AND NEW.de = 'fora') THEN
    PERFORM private.enqueue_push_notification('rede_link', jsonb_build_object(
      'unidade', NEW.unidade, 'porta', NEW.porta, 'operadora', NEW.operadora,
      'de', NEW.de, 'para', NEW.para, 'duracao_s', NEW.duracao_s
    ));
  END IF;
  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  RAISE WARNING 'rede_link push falhou: %', SQLERRM;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS rede_link_eventos_push ON public.rede_link_eventos;
CREATE TRIGGER rede_link_eventos_push AFTER INSERT ON public.rede_link_eventos
  FOR EACH ROW EXECUTE FUNCTION private.tg_rede_link_evento_push();

-- Chamado pelo agendamento (0115): o servidor lê o Omada e grava estado/eventos.
CREATE OR REPLACE FUNCTION private.run_rede_monitor()
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_url text; v_secret text;
BEGIN
  SELECT replace(value, '/api/public/push-dispatcher', '/api/public/rede-monitor')
    INTO v_url FROM public.app_settings WHERE key = 'push_dispatcher_url';
  SELECT value INTO v_secret FROM public.app_settings WHERE key = 'push_dispatcher_secret';
  IF v_url IS NULL OR v_secret IS NULL THEN RETURN; END IF;
  PERFORM net.http_post(
    url := v_url,
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-dispatcher-secret', v_secret),
    body := '{}'::jsonb
  );
EXCEPTION WHEN OTHERS THEN
  RAISE WARNING 'run_rede_monitor failed: %', SQLERRM;
END $$;
REVOKE ALL ON FUNCTION private.run_rede_monitor() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION private.run_rede_monitor() TO service_role;

-- Limpeza: eventos com mais de 180 dias.
CREATE OR REPLACE FUNCTION private.rede_limpar_eventos()
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  DELETE FROM public.rede_link_eventos WHERE em < now() - interval '180 days'
$$;
REVOKE ALL ON FUNCTION private.rede_limpar_eventos() FROM PUBLIC, anon, authenticated;
