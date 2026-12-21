-- lovable-cron-fallback-reviewed: monitoramento a cada minuto é necessário para detectar quedas dos links com atraso máximo de aproximadamente um minuto; o usuário foi informado das 1440 execuções diárias e do custo de manter o banco ativo.
-- Monitor dos links WAN (TÉCNICO): a cada minuto o banco chama /api/public/rede-monitor (função na 0114),
-- que lê o Omada e grava as quedas. Limpeza do histórico (180 dias) às 04:20 de Brasília. Idempotente.
DO $$
DECLARE v_job bigint;
BEGIN
  SELECT jobid INTO v_job FROM cron.job WHERE jobname = 'rede-monitor';
  IF v_job IS NOT NULL THEN PERFORM cron.unschedule(v_job); END IF;
  PERFORM cron.schedule('rede-monitor', '* * * * *', 'SELECT private.run_rede_monitor()');

  SELECT jobid INTO v_job FROM cron.job WHERE jobname = 'rede-limpar-eventos';
  IF v_job IS NOT NULL THEN PERFORM cron.unschedule(v_job); END IF;
  PERFORM cron.schedule('rede-limpar-eventos', '20 7 * * *', 'SELECT private.rede_limpar_eventos()');
END $$;