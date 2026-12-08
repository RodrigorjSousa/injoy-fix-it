-- Adiantamentos: recibo assinado pelo trabalhador no próprio login (assinatura desenhada na tela)
-- e visão "Meus adiantamentos" para ele. Idempotente.
ALTER TABLE public.fin_adiantamentos
  ADD COLUMN IF NOT EXISTS assinado_em timestamptz,
  ADD COLUMN IF NOT EXISTS assinado_por uuid,
  ADD COLUMN IF NOT EXISTS assinado_valor numeric(12,2),
  ADD COLUMN IF NOT EXISTS assinatura_png text,
  ADD COLUMN IF NOT EXISTS assinatura_dispositivo text;

-- O trabalhador (login ligado ao cadastro de Funcionários) enxerga só os próprios adiantamentos.
DROP POLICY IF EXISTS "Funcionario ve os proprios adiantamentos" ON public.fin_adiantamentos;
CREATE POLICY "Funcionario ve os proprios adiantamentos" ON public.fin_adiantamentos
FOR SELECT TO authenticated
USING (
  funcionario_id IS NOT NULL
  AND EXISTS (SELECT 1 FROM public.funcionarios f WHERE f.id = fin_adiantamentos.funcionario_id AND f.user_id = auth.uid())
);

-- Assina o recibo: vale para todas as parcelas do mesmo adiantamento (grupo). Só o próprio trabalhador.
CREATE OR REPLACE FUNCTION public.fin_adiantamento_assinar(_id uuid, _assinatura text, _dispositivo text DEFAULT NULL)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_a public.fin_adiantamentos%ROWTYPE;
  v_n integer;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Entre no app para assinar'; END IF;
  IF _assinatura IS NULL OR _assinatura NOT LIKE 'data:image/png;base64,%' OR length(_assinatura) < 400 THEN
    RAISE EXCEPTION 'Faça a assinatura na tela antes de confirmar';
  END IF;
  IF length(_assinatura) > 400000 THEN RAISE EXCEPTION 'Assinatura grande demais'; END IF;
  SELECT * INTO v_a FROM public.fin_adiantamentos WHERE id = _id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Adiantamento não encontrado'; END IF;
  IF v_a.funcionario_id IS NULL OR NOT EXISTS (
    SELECT 1 FROM public.funcionarios f WHERE f.id = v_a.funcionario_id AND f.user_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'Este recibo é de outra pessoa';
  END IF;
  IF v_a.status = 'cancelado' THEN RAISE EXCEPTION 'Adiantamento cancelado'; END IF;
  IF v_a.assinado_em IS NOT NULL THEN RAISE EXCEPTION 'Este recibo já foi assinado'; END IF;
  UPDATE public.fin_adiantamentos
     SET assinado_em = now(), assinado_por = auth.uid(), assinado_valor = valor,
         assinatura_png = _assinatura, assinatura_dispositivo = left(_dispositivo, 300)
   WHERE assinado_em IS NULL AND status <> 'cancelado'
     AND (id = v_a.id OR (v_a.grupo_id IS NOT NULL AND grupo_id = v_a.grupo_id));
  GET DIAGNOSTICS v_n = ROW_COUNT;
  RETURN v_n;
END;
$$;
REVOKE ALL ON FUNCTION public.fin_adiantamento_assinar(uuid, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.fin_adiantamento_assinar(uuid, text, text) TO authenticated, service_role;
