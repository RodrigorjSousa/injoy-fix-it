-- Ponto: feriado em dia de trabalho (100% para quem não é 12x36) e compensação de atrasos.
-- * ponto_tipos_escala(): tipo de escala vigente (12x36, 5x2_fixo, 5x2_revezamento, 6x1) por pessoa.
--   Gestor vê todos; o funcionário vê só o próprio (para o gráfico e o espelho dele).
-- * Folha: débito que sobra depois da compensação passa a ser descontado (decisão do gestor em
--   07/12/2026). O app só desconta de quem bate o ponto pelo app no mês.
-- Idempotente.

CREATE OR REPLACE FUNCTION public.ponto_tipos_escala()
RETURNS TABLE (colaborador_id uuid, tipo text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT DISTINCT ON (p.colaborador_id) p.colaborador_id, p.tipo
  FROM public.escala_padroes p
  WHERE p.vigente_desde <= current_date
    AND (p.vigente_ate IS NULL OR p.vigente_ate >= current_date - 62)
    AND (
      private.has_role(auth.uid(), 'gestor')
      OR private.has_role(auth.uid(), 'admin')
      OR p.colaborador_id = private.ponto_colaborador_do_usuario(auth.uid())
    )
  ORDER BY p.colaborador_id, (p.vigente_ate IS NULL) DESC, p.vigente_desde DESC
$$;
REVOKE ALL ON FUNCTION public.ponto_tipos_escala() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.ponto_tipos_escala() TO authenticated, service_role;

DO $$
BEGIN
  IF to_regclass('public.fin_folha_config') IS NOT NULL THEN
    ALTER TABLE public.fin_folha_config ALTER COLUMN descontar_debitos SET DEFAULT true;
    UPDATE public.fin_folha_config SET descontar_debitos = true, updated_at = now()
    WHERE id = 1 AND NOT descontar_debitos;
  END IF;
END $$;

NOTIFY pgrst, 'reload schema';
