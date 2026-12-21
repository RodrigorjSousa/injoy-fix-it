// Cliente da Open API do Omada (TP-Link), só leitura. Server-only (.server.ts).
// Segredos no Lovable (Cloud → Secrets):
//   OMADA_API_URL       Interface Access Address (ex.: https://aps1-omada-northbound.tplinkcloud.com)
//   OMADA_ID            Omada ID (omadacId)
//   OMADA_CLIENT_ID     Client ID da aplicação Open API (modo Client, papel Viewer)
//   OMADA_CLIENT_SECRET Client Secret
//   OMADA_SITE_BOTAFOGO / OMADA_SITE_IPANEMA  nome do site no Omada (padrão: o nome da unidade)
// Doc: https://support.omadanetworks.com/document/139218/ (fluxo client_credentials).

import process from "node:process";

export type UnidadeRede = "Botafogo" | "Ipanema";

type Cfg = { base: string; omadacId: string; clientId: string; clientSecret: string };

export class OmadaNaoConfigurado extends Error {
  constructor(public faltando: string[]) {
    super(`Omada não configurado: faltam os segredos ${faltando.join(", ")} no Lovable.`);
  }
}

function config(): Cfg {
  const base = process.env.OMADA_API_URL?.trim().replace(/\/+$/, "");
  const omadacId = process.env.OMADA_ID?.trim();
  const clientId = process.env.OMADA_CLIENT_ID?.trim();
  const clientSecret = process.env.OMADA_CLIENT_SECRET?.trim();
  const faltando = [
    !base && "OMADA_API_URL",
    !omadacId && "OMADA_ID",
    !clientId && "OMADA_CLIENT_ID",
    !clientSecret && "OMADA_CLIENT_SECRET",
  ].filter(Boolean) as string[];
  if (faltando.length) throw new OmadaNaoConfigurado(faltando);
  return { base: base!, omadacId: omadacId!, clientId: clientId!, clientSecret: clientSecret! };
}

function nomeDoSite(unidade: UnidadeRede): string {
  const v =
    unidade === "Botafogo" ? process.env.OMADA_SITE_BOTAFOGO : process.env.OMADA_SITE_IPANEMA;
  return v?.trim() || unidade;
}

// Token dura 2 h. Guardado na instância (o Worker pode reaproveitar entre requisições).
let tokenCache: { chave: string; token: string; expira: number } | null = null;

type Resp<T> = { errorCode: number; msg?: string; result?: T };

async function pedirToken(c: Cfg): Promise<string> {
  const chave = `${c.base}|${c.omadacId}|${c.clientId}`;
  if (tokenCache && tokenCache.chave === chave && tokenCache.expira > Date.now() + 60_000)
    return tokenCache.token;
  const r = await fetch(`${c.base}/openapi/authorize/token?grant_type=client_credentials`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      omadacId: c.omadacId,
      client_id: c.clientId,
      client_secret: c.clientSecret,
    }),
  });
  const j = (await r.json().catch(() => null)) as Resp<{
    accessToken: string;
    expiresIn?: number;
  }> | null;
  if (!r.ok || !j || j.errorCode !== 0 || !j.result?.accessToken)
    throw new Error(
      `Omada recusou o login da API (${r.status}${j?.msg ? `: ${j.msg}` : ""}). Confira Client ID/Secret.`,
    );
  tokenCache = {
    chave,
    token: j.result.accessToken,
    expira: Date.now() + (j.result.expiresIn ?? 7200) * 1000,
  };
  return tokenCache.token;
}

async function get<T>(c: Cfg, caminho: string, tentativa = 0): Promise<T> {
  const token = await pedirToken(c);
  const r = await fetch(`${c.base}/openapi/v1/${c.omadacId}${caminho}`, {
    headers: { Authorization: `AccessToken=${token}`, "Content-Type": "application/json" },
  });
  const j = (await r.json().catch(() => null)) as Resp<T> | null;
  // Token expirado/recusado: pede outro uma vez.
  if ((r.status === 401 || j?.errorCode === -44112 || j?.errorCode === -44113) && tentativa === 0) {
    tokenCache = null;
    return get<T>(c, caminho, 1);
  }
  if (!r.ok || !j || j.errorCode !== 0)
    throw new Error(`Omada ${caminho.split("?")[0]}: ${r.status}${j?.msg ? ` · ${j.msg}` : ""}`);
  return j.result as T;
}

type Grid<T> = { data?: T[]; totalRows?: number };
type Rec = Record<string, unknown>;

async function todasAsPaginas(c: Cfg, caminho: string, max = 5): Promise<Rec[]> {
  const out: Rec[] = [];
  const sep = caminho.includes("?") ? "&" : "?";
  for (let page = 1; page <= max; page++) {
    const g = await get<Grid<Rec>>(c, `${caminho}${sep}page=${page}&pageSize=1000`);
    out.push(...(g.data ?? []));
    if (!g.data?.length || out.length >= (g.totalRows ?? 0)) break;
  }
  return out;
}

export type LeituraOmada = {
  site: string;
  gateway: {
    nome: string;
    mac: string;
    modelo: string | null;
    online: boolean;
    cpu: number | null;
    memoria: number | null;
  } | null;
  wans: unknown[];
  clientes: Rec[];
  arp: Rec[];
  /** Equipamentos adotados no Omada (gateway, switches, APs TP-Link). */
  equipamentos: Rec[];
  avisos: string[];
};

/** Lê tudo o que a tela TÉCNICO precisa, de uma vez. Partes que falham viram aviso. */
export async function lerRedeOmada(unidade: UnidadeRede): Promise<LeituraOmada> {
  const c = config();
  const alvo = nomeDoSite(unidade).toLowerCase();
  const sites = await todasAsPaginas(c, "/sites", 1);
  const site =
    sites.find((s) => String(s.name ?? "").toLowerCase() === alvo) ??
    sites.find((s) =>
      String(s.name ?? "")
        .toLowerCase()
        .includes(alvo),
    ) ??
    (sites.length === 1 ? sites[0] : undefined);
  if (!site)
    throw new Error(
      `Site "${nomeDoSite(unidade)}" não encontrado no Omada (sites: ${sites.map((s) => s.name).join(", ") || "nenhum"}).`,
    );
  const siteId = String(site.siteId ?? site.id);
  const avisos: string[] = [];

  const equipamentos = await todasAsPaginas(c, `/sites/${siteId}/devices`, 1).catch((e) => {
    avisos.push(String(e instanceof Error ? e.message : e));
    return [] as Rec[];
  });
  const gw = equipamentos.find((d) => String(d.type ?? "").toLowerCase() === "gateway");
  if (!gw) avisos.push("O ER605 não aparece adotado neste site do Omada.");
  const gwMac = gw ? String(gw.mac) : null;

  const [wans, clientes, arp] = await Promise.all([
    gwMac
      ? get<unknown[]>(c, `/sites/${siteId}/gateways/${gwMac}/wan-status`).catch((e) => {
          avisos.push(String(e instanceof Error ? e.message : e));
          return [];
        })
      : Promise.resolve([]),
    todasAsPaginas(c, `/sites/${siteId}/clients`).catch((e) => {
      avisos.push(String(e instanceof Error ? e.message : e));
      return [] as Rec[];
    }),
    gwMac
      ? todasAsPaginas(c, `/sites/${siteId}/gateways/${gwMac}/arp-table`, 1).catch(
          () => [] as Rec[],
        )
      : Promise.resolve([] as Rec[]),
  ]);

  const n = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);
  return {
    site: String(site.name ?? unidade),
    gateway: gw
      ? {
          nome: String(gw.name ?? "ER605"),
          mac: String(gw.mac),
          modelo: typeof gw.model === "string" ? gw.model : null,
          // status 1/14 = conectado (varia por versão); statusCategory 1 = conectado.
          online: n(gw.statusCategory) === 1 || n(gw.status) === 1 || n(gw.status) === 14,
          cpu: n(gw.cpuUtil),
          memoria: n(gw.memUtil),
        }
      : null,
    wans: Array.isArray(wans) ? wans : [],
    clientes,
    arp,
    equipamentos,
    avisos,
  };
}
