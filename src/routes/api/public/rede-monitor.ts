import { createFileRoute } from "@tanstack/react-router";

// Chamado pelo agendamento do banco (private.run_rede_monitor), a cada minuto.
// Lê os links WAN no Omada e grava queda/volta (rede_links_estado + rede_link_eventos → push).
export const Route = createFileRoute("/api/public/rede-monitor")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const provided = request.headers.get("x-dispatcher-secret");
        const expected = process.env.PUSH_DISPATCH_SECRET;
        if (!expected || provided !== expected)
          return new Response("Unauthorized", { status: 401 });
        const S = await import("@/lib/rede/rede.server");
        const out: Record<string, unknown> = {};
        for (const unidade of S.unidadesMonitoradas()) {
          try {
            const leitura = await S.lerRede(unidade);
            if (!leitura.configurado) {
              out[unidade] = { configurado: false };
              continue;
            }
            const mudancas = await S.gravarEstadoLinks(leitura);
            out[unidade] = {
              erro: leitura.erro,
              links: leitura.links.map((l) => `${l.operadora}:${l.situacao}`),
              mudancas,
            };
          } catch (error) {
            console.error("[rede-monitor]", unidade, error);
            out[unidade] = { erro: error instanceof Error ? error.message : String(error) };
          }
        }
        return Response.json(out);
      },
    },
  },
});
