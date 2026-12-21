import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { LeituraRede } from "@/lib/rede/rede.server";

const inputSchema = z.object({ unidade: z.enum(["Botafogo", "Ipanema"]) });

/**
 * TÉCNICO: rede da unidade agora (links WAN, velocidade, aparelhos), lida do Omada pelo servidor.
 * Só gestor/admin. Aproveita a leitura para gravar queda/volta de link (mesma regra do monitor).
 */
export const lerRedeAoVivo = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => inputSchema.parse(input))
  .handler(async ({ data, context }): Promise<LeituraRede> => {
    const { supabase, userId } = context;
    const { data: roles, error } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId);
    if (error) throw new Error("Falha ao validar permissões");
    const papeis = new Set((roles ?? []).map((r) => r.role as string));
    if (!papeis.has("gestor") && !papeis.has("admin"))
      throw new Error("Acesso restrito aos gestores");

    const S = await import("@/lib/rede/rede.server");
    const leitura = await S.lerRede(data.unidade);
    try {
      await S.gravarEstadoLinks(leitura);
    } catch (e) {
      console.error("[rede] gravar estado", e);
    }
    return leitura;
  });
