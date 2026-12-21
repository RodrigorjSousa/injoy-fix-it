// Monta a leitura da rede (TÉCNICO) e grava as mudanças de estado dos links. Server-only.
import process from "node:process";
import { lerRedeOmada, OmadaNaoConfigurado, type UnidadeRede } from "./omada.server";
import {
  mudancasDeLinks,
  normalizarClientes,
  normalizarWans,
  type Cliente,
  type ConfigLink,
  type EstadoGuardado,
  type LinkWan,
  type SituacaoLink,
} from "./rede-tecnico";

export type EquipamentoOmada = {
  nome: string;
  tipo: string;
  modelo: string | null;
  ip: string | null;
  mac: string | null;
  online: boolean;
};

export type LeituraRede = {
  unidade: UnidadeRede;
  lidoEm: string;
  configurado: boolean;
  /** Mensagem quando o Omada não respondeu ou não está configurado. */
  erro: string | null;
  avisos: string[];
  site: string | null;
  gateway: {
    nome: string;
    modelo: string | null;
    online: boolean;
    cpu: number | null;
    memoria: number | null;
  } | null;
  links: LinkWan[];
  clientes: Cliente[];
  equipamentos: EquipamentoOmada[];
};

type Rec = Record<string, unknown>;

async function admin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  // Tabelas novas (0114) ainda não estão nos tipos gerados.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return supabaseAdmin as any;
}

export async function lerRede(unidade: UnidadeRede): Promise<LeituraRede> {
  const lidoEm = new Date().toISOString();
  const db = await admin();
  const { data: cfg } = await db
    .from("rede_links_config")
    .select("porta, operadora, contratada_mbps")
    .eq("unidade", unidade);
  const config = ((cfg ?? []) as ConfigLink[]).map((c) => ({
    ...c,
    contratada_mbps: c.contratada_mbps === null ? null : Number(c.contratada_mbps),
  }));
  const vazio: LeituraRede = {
    unidade,
    lidoEm,
    configurado: true,
    erro: null,
    avisos: [],
    site: null,
    gateway: null,
    links: [],
    clientes: [],
    equipamentos: [],
  };
  try {
    const o = await lerRedeOmada(unidade);
    const n = (v: unknown) => (typeof v === "string" && v ? v : null);
    return {
      ...vazio,
      avisos: o.avisos,
      site: o.site,
      gateway: o.gateway,
      links: normalizarWans(o.wans, config),
      clientes: normalizarClientes(o.clientes, o.arp),
      equipamentos: o.equipamentos.map((d: Rec) => ({
        nome: String(d.name ?? d.mac ?? "?"),
        tipo: String(d.type ?? ""),
        modelo: n(d.model),
        ip: n(d.ip),
        mac: n(d.mac),
        online: d.statusCategory === 1 || d.status === 1 || d.status === 14,
      })),
    };
  } catch (e) {
    if (e instanceof OmadaNaoConfigurado) return { ...vazio, configurado: false, erro: e.message };
    return { ...vazio, erro: e instanceof Error ? e.message : String(e) };
  }
}

/**
 * Compara os links lidos com o último estado guardado e grava o que mudou (estado + evento).
 * Sem leitura válida não grava nada: falha do Omada/da internet não vira "queda" falsa.
 */
export async function gravarEstadoLinks(leitura: LeituraRede): Promise<number> {
  if (leitura.erro || !leitura.links.length) return 0;
  const db = await admin();
  const { data: guard } = await db
    .from("rede_links_estado")
    .select("porta, situacao, desde")
    .eq("unidade", leitura.unidade);
  const agora = new Date(leitura.lidoEm);
  const mudancas = mudancasDeLinks(leitura.links, (guard ?? []) as EstadoGuardado[], agora);
  const conhecidos = new Set(((guard ?? []) as EstadoGuardado[]).map((g) => g.porta));
  const mudou = new Set(mudancas.map((m) => m.porta));

  const linhas = leitura.links.map((l) => {
    const novo = mudou.has(l.porta) || !conhecidos.has(l.porta);
    return {
      unidade: leitura.unidade,
      porta: l.porta,
      operadora: l.operadora,
      situacao: l.situacao as SituacaoLink,
      atualizado_em: leitura.lidoEm,
      ...(novo ? { desde: leitura.lidoEm } : {}),
    };
  });
  // Upsert separado: quem não mudou mantém o "desde".
  for (const linha of linhas) {
    await db.from("rede_links_estado").upsert(linha, { onConflict: "unidade,porta" });
  }
  if (mudancas.length) {
    const porPorta = new Map(leitura.links.map((l) => [l.porta, l]));
    await db.from("rede_link_eventos").insert(
      mudancas.map((m) => ({
        unidade: leitura.unidade,
        porta: m.porta,
        operadora: m.operadora,
        de: m.de,
        para: m.para,
        duracao_s: m.duracaoS,
        latencia_ms: porPorta.get(m.porta)?.latenciaMs ?? null,
        perda_pct: porPorta.get(m.porta)?.perdaPct ?? null,
      })),
    );
  }
  return mudancas.length;
}

/** Unidades com site no Omada configurado (Botafogo sempre; Ipanema só com OMADA_SITE_IPANEMA). */
export function unidadesMonitoradas(): UnidadeRede[] {
  return process.env.OMADA_SITE_IPANEMA?.trim() ? ["Botafogo", "Ipanema"] : ["Botafogo"];
}
