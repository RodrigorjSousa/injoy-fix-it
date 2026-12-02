-- Medidas disciplinares (Área do Gestor › Medidas disciplinares). Pedido do Rodrigo, 02/12/2026.
-- Comunicados de procedimento (com a ciência assinada de cada funcionária), registro de ocorrências e as medidas
-- (advertência / suspensão), tudo editável e impresso pelo app, com histórico de cada alteração.
-- Só gestor/admin leem e gravam. Nada se apaga: comunicado e ocorrência são CANCELADOS (fica no histórico).
-- Suspensão de 1 a 30 dias (art. 474 da CLT); o retorno é calculado no servidor.
-- Anexos (prints e a via assinada) vão no bucket privado "disciplinar" (políticas na 0111).
-- Sem inserção de dados. Idempotente.

CREATE OR REPLACE FUNCTION private.disc_eh_gestor(_uid uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT _uid IS NOT NULL AND (private.has_role(_uid, 'gestor'::public.app_role) OR private.has_role(_uid, 'admin'::public.app_role))
$$;
REVOKE ALL ON FUNCTION private.disc_eh_gestor(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.disc_eh_gestor(uuid) TO authenticated;

-- Comunicados (regras/procedimentos que a funcionária assina) ---------------------------------------------
CREATE TABLE IF NOT EXISTS public.disc_comunicados (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  unidade text NOT NULL DEFAULT 'Ambas' CHECK (unidade IN ('Botafogo', 'Ipanema', 'Ambas')),
  titulo text NOT NULL CHECK (length(btrim(titulo)) BETWEEN 3 AND 160),
  texto text NOT NULL CHECK (length(texto) BETWEEN 10 AND 20000),
  vigencia_desde date NOT NULL DEFAULT current_date,
  cancelado boolean NOT NULL DEFAULT false,
  criado_por uuid DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Ciência de cada funcionária num comunicado
CREATE TABLE IF NOT EXISTS public.disc_ciencias (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  comunicado_id uuid NOT NULL REFERENCES public.disc_comunicados(id) ON DELETE RESTRICT,
  funcionario_id uuid NOT NULL REFERENCES public.funcionarios(id) ON DELETE RESTRICT,
  assinado_em date NOT NULL DEFAULT current_date,
  situacao text NOT NULL DEFAULT 'assinado' CHECK (situacao IN ('assinado', 'recusou_testemunhas')),
  testemunhas text CHECK (testemunhas IS NULL OR length(testemunhas) <= 300),
  anexo_path text,
  registrado_por uuid DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (comunicado_id, funcionario_id)
);

-- Ocorrências e a medida aplicada ------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.disc_ocorrencias (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  funcionario_id uuid NOT NULL REFERENCES public.funcionarios(id) ON DELETE RESTRICT,
  unidade text NOT NULL CHECK (unidade IN ('Botafogo', 'Ipanema')),
  funcao text CHECK (funcao IS NULL OR length(funcao) <= 80),
  data_fato date NOT NULL,
  turno text CHECK (turno IS NULL OR length(turno) <= 60),
  comunicado_id uuid REFERENCES public.disc_comunicados(id) ON DELETE RESTRICT,
  deveria text NOT NULL CHECK (length(btrim(deveria)) BETWEEN 3 AND 4000),
  aconteceu text NOT NULL CHECK (length(btrim(aconteceu)) BETWEEN 3 AND 4000),
  consequencia text CHECK (consequencia IS NULL OR length(consequencia) <= 4000),
  provas text CHECK (provas IS NULL OR length(provas) <= 2000),
  anexos text[] NOT NULL DEFAULT '{}'::text[] CHECK (cardinality(anexos) <= 20),
  medida text NOT NULL DEFAULT 'registro' CHECK (medida IN ('registro', 'advertencia', 'suspensao')),
  dias_suspensao integer CHECK (dias_suspensao IS NULL OR dias_suspensao BETWEEN 1 AND 30),
  suspensao_inicio date,
  retorno_em date,
  entregue_em date,
  ciencia text NOT NULL DEFAULT 'pendente' CHECK (ciencia IN ('pendente', 'assinado', 'recusou_testemunhas')),
  testemunha1 text CHECK (testemunha1 IS NULL OR length(testemunha1) <= 160),
  testemunha2 text CHECK (testemunha2 IS NULL OR length(testemunha2) <= 160),
  via_assinada_path text,
  cancelada boolean NOT NULL DEFAULT false,
  motivo_cancelamento text CHECK (motivo_cancelamento IS NULL OR length(motivo_cancelamento) <= 1000),
  criado_por uuid DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS disc_ocorrencias_func_idx ON public.disc_ocorrencias (funcionario_id, data_fato DESC);

-- Regras da medida (servidor) ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION private.disc_ocorrencia_regras()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.medida = 'suspensao' THEN
    IF NEW.dias_suspensao IS NULL OR NEW.suspensao_inicio IS NULL THEN
      RAISE EXCEPTION 'Suspensão precisa do número de dias (1 a 30) e da data de início.';
    END IF;
    NEW.retorno_em := NEW.suspensao_inicio + NEW.dias_suspensao;
  ELSE
    NEW.dias_suspensao := NULL; NEW.suspensao_inicio := NULL; NEW.retorno_em := NULL;
  END IF;
  IF NEW.ciencia = 'recusou_testemunhas' AND (coalesce(btrim(NEW.testemunha1), '') = '' OR coalesce(btrim(NEW.testemunha2), '') = '') THEN
    RAISE EXCEPTION 'Recusa de assinatura precisa de duas testemunhas.';
  END IF;
  IF NEW.cancelada AND coalesce(btrim(NEW.motivo_cancelamento), '') = '' THEN
    RAISE EXCEPTION 'Informe o motivo do cancelamento.';
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS disc_ocorrencia_regras ON public.disc_ocorrencias;
CREATE TRIGGER disc_ocorrencia_regras BEFORE INSERT OR UPDATE ON public.disc_ocorrencias
  FOR EACH ROW EXECUTE FUNCTION private.disc_ocorrencia_regras();

CREATE OR REPLACE FUNCTION private.disc_ciencia_regras()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.situacao = 'recusou_testemunhas' AND coalesce(btrim(NEW.testemunhas), '') = '' THEN
    RAISE EXCEPTION 'Recusa de assinatura precisa do nome das duas testemunhas.';
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS disc_ciencia_regras ON public.disc_ciencias;
CREATE TRIGGER disc_ciencia_regras BEFORE INSERT OR UPDATE ON public.disc_ciencias
  FOR EACH ROW EXECUTE FUNCTION private.disc_ciencia_regras();

CREATE OR REPLACE FUNCTION private.disc_comunicado_regras()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at := now(); RETURN NEW; END $$;
DROP TRIGGER IF EXISTS disc_comunicado_regras ON public.disc_comunicados;
CREATE TRIGGER disc_comunicado_regras BEFORE INSERT OR UPDATE ON public.disc_comunicados
  FOR EACH ROW EXECUTE FUNCTION private.disc_comunicado_regras();

-- Histórico de toda alteração (quem, quando, antes e depois) ---------------------------------------------
CREATE TABLE IF NOT EXISTS public.disc_historico (
  id bigserial PRIMARY KEY,
  tabela text NOT NULL,
  registro_id uuid NOT NULL,
  acao text NOT NULL,
  antes jsonb,
  depois jsonb,
  por uuid,
  em timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS disc_historico_reg_idx ON public.disc_historico (registro_id, em DESC);

CREATE OR REPLACE FUNCTION private.disc_registrar_historico()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.disc_historico (tabela, registro_id, acao, antes, depois, por)
  VALUES (TG_TABLE_NAME, NEW.id, lower(TG_OP),
          CASE WHEN TG_OP = 'UPDATE' THEN to_jsonb(OLD) END, to_jsonb(NEW), auth.uid());
  RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION private.disc_registrar_historico() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS disc_hist ON public.disc_comunicados;
CREATE TRIGGER disc_hist AFTER INSERT OR UPDATE ON public.disc_comunicados FOR EACH ROW EXECUTE FUNCTION private.disc_registrar_historico();
DROP TRIGGER IF EXISTS disc_hist ON public.disc_ciencias;
CREATE TRIGGER disc_hist AFTER INSERT OR UPDATE ON public.disc_ciencias FOR EACH ROW EXECUTE FUNCTION private.disc_registrar_historico();
DROP TRIGGER IF EXISTS disc_hist ON public.disc_ocorrencias;
CREATE TRIGGER disc_hist AFTER INSERT OR UPDATE ON public.disc_ocorrencias FOR EACH ROW EXECUTE FUNCTION private.disc_registrar_historico();

-- Acesso: só gestor/admin; sem DELETE (cancela em vez de apagar); histórico só leitura ---------------------
ALTER TABLE public.disc_comunicados ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.disc_ciencias ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.disc_ocorrencias ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.disc_historico ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.disc_comunicados, public.disc_ciencias, public.disc_ocorrencias, public.disc_historico FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.disc_comunicados, public.disc_ciencias, public.disc_ocorrencias TO authenticated;
GRANT SELECT ON public.disc_historico TO authenticated;
GRANT ALL ON public.disc_comunicados, public.disc_ciencias, public.disc_ocorrencias, public.disc_historico TO service_role;

DROP POLICY IF EXISTS "Gestor le comunicados" ON public.disc_comunicados;
CREATE POLICY "Gestor le comunicados" ON public.disc_comunicados FOR SELECT TO authenticated USING (private.disc_eh_gestor(auth.uid()));
DROP POLICY IF EXISTS "Gestor cria comunicados" ON public.disc_comunicados;
CREATE POLICY "Gestor cria comunicados" ON public.disc_comunicados FOR INSERT TO authenticated WITH CHECK (private.disc_eh_gestor(auth.uid()));
DROP POLICY IF EXISTS "Gestor altera comunicados" ON public.disc_comunicados;
CREATE POLICY "Gestor altera comunicados" ON public.disc_comunicados FOR UPDATE TO authenticated USING (private.disc_eh_gestor(auth.uid())) WITH CHECK (private.disc_eh_gestor(auth.uid()));

DROP POLICY IF EXISTS "Gestor le ciencias" ON public.disc_ciencias;
CREATE POLICY "Gestor le ciencias" ON public.disc_ciencias FOR SELECT TO authenticated USING (private.disc_eh_gestor(auth.uid()));
DROP POLICY IF EXISTS "Gestor cria ciencias" ON public.disc_ciencias;
CREATE POLICY "Gestor cria ciencias" ON public.disc_ciencias FOR INSERT TO authenticated WITH CHECK (private.disc_eh_gestor(auth.uid()));
DROP POLICY IF EXISTS "Gestor altera ciencias" ON public.disc_ciencias;
CREATE POLICY "Gestor altera ciencias" ON public.disc_ciencias FOR UPDATE TO authenticated USING (private.disc_eh_gestor(auth.uid())) WITH CHECK (private.disc_eh_gestor(auth.uid()));

DROP POLICY IF EXISTS "Gestor le ocorrencias" ON public.disc_ocorrencias;
CREATE POLICY "Gestor le ocorrencias" ON public.disc_ocorrencias FOR SELECT TO authenticated USING (private.disc_eh_gestor(auth.uid()));
DROP POLICY IF EXISTS "Gestor cria ocorrencias" ON public.disc_ocorrencias;
CREATE POLICY "Gestor cria ocorrencias" ON public.disc_ocorrencias FOR INSERT TO authenticated WITH CHECK (private.disc_eh_gestor(auth.uid()));
DROP POLICY IF EXISTS "Gestor altera ocorrencias" ON public.disc_ocorrencias;
CREATE POLICY "Gestor altera ocorrencias" ON public.disc_ocorrencias FOR UPDATE TO authenticated USING (private.disc_eh_gestor(auth.uid())) WITH CHECK (private.disc_eh_gestor(auth.uid()));

DROP POLICY IF EXISTS "Gestor le historico disciplinar" ON public.disc_historico;
CREATE POLICY "Gestor le historico disciplinar" ON public.disc_historico FOR SELECT TO authenticated USING (private.disc_eh_gestor(auth.uid()));
