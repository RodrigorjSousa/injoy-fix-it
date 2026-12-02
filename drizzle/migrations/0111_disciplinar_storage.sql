-- Anexos das medidas disciplinares (prints e via assinada) no bucket PRIVADO "disciplinar".
-- O bucket é criado pela ferramenta de armazenamento do Lovable; aqui só as políticas. Só gestor/admin.
-- Não há política de DELETE: anexo não se apaga (histórico). Idempotente.
DROP POLICY IF EXISTS "Disciplinar: gestor le anexos" ON storage.objects;
CREATE POLICY "Disciplinar: gestor le anexos" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'disciplinar' AND private.disc_eh_gestor(auth.uid()));
DROP POLICY IF EXISTS "Disciplinar: gestor envia anexos" ON storage.objects;
CREATE POLICY "Disciplinar: gestor envia anexos" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'disciplinar' AND private.disc_eh_gestor(auth.uid()));
