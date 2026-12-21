// Regras puras da tela TÉCNICO (rede da unidade): links WAN, velocidade, dispositivos fixos.
// Os dados vêm da Open API do Omada (ER605). Nada aqui faz rede: é testado em rede-tecnico.test.ts.

export type SituacaoLink = "ok" | "instavel" | "fora" | "sem_dados";

/** Link WAN como a tela mostra (já normalizado do Omada). */
export type LinkWan = {
  /** Nome da porta no Omada (ex.: "WAN1", "SFP WAN/LAN1"). É a chave do link. */
  porta: string;
  /** Operadora configurada na tela (ex.: Claro, Vivo); cai para o ISP do Omada ou a porta. */
  operadora: string;
  /** Cabo ligado na porta. */
  cabo: boolean;
  /** Internet chegando por este link (detecção online do ER605). */
  online: boolean;
  situacao: SituacaoLink;
  ip: string | null;
  latenciaMs: number | null;
  perdaPct: number | null;
  /** Tráfego agora, em Mbps. */
  downloadMbps: number;
  uploadMbps: number;
  /** Velocidade contratada (configurada na tela), para mostrar o uso em %. */
  contratadaMbps: number | null;
  /** Velocidade negociada do cabo (10/100/1000). */
  cabeMbps: number | null;
};

export type ConfigLink = { porta: string; operadora: string; contratada_mbps: number | null };

// Acima disso o link está no ar mas ruim (vídeo trava, chamadas cortam).
export const LIMITE_LATENCIA_MS = 150;
export const LIMITE_PERDA_PCT = 3;

type Rec = Record<string, unknown>;

const num = (v: unknown): number | null => {
  const n = typeof v === "string" ? Number(v) : v;
  return typeof n === "number" && Number.isFinite(n) ? n : null;
};
const str = (v: unknown): string | null => (typeof v === "string" && v.trim() ? v.trim() : null);

/** Byte/s (unidade do Omada em "activity" do cliente) → Mbps. */
export function bytesParaMbps(Bps: number | null): number {
  if (!Bps || Bps < 0) return 0;
  return Math.round(((Bps * 8) / 1_000_000) * 10) / 10;
}

/** KB/s (unidade do Omada em rxRate/txRate da WAN) → Mbps. */
export function kbpsParaMbps(kBps: number | null): number {
  if (!kBps || kBps < 0) return 0;
  return Math.round(((kBps * 8) / 1000) * 10) / 10;
}

const VELOCIDADE_PORTA: Record<number, number> = { 1: 10, 2: 100, 3: 1000, 4: 2500, 5: 10000 };

export function situacaoDoLink(l: {
  cabo: boolean;
  online: boolean;
  latenciaMs: number | null;
  perdaPct: number | null;
}): SituacaoLink {
  if (!l.cabo || !l.online) return "fora";
  if ((l.perdaPct ?? 0) >= LIMITE_PERDA_PCT) return "instavel";
  if ((l.latenciaMs ?? 0) >= LIMITE_LATENCIA_MS) return "instavel";
  return "ok";
}

/**
 * Normaliza a resposta de GET .../gateways/{mac}/wan-status. Fica só com as portas em modo WAN
 * (mode 0) e cruza com a configuração da tela (operadora e velocidade contratada por porta).
 */
export function normalizarWans(lista: unknown, config: ConfigLink[] = []): LinkWan[] {
  if (!Array.isArray(lista)) return [];
  const cfg = new Map(config.map((c) => [c.porta.trim().toLowerCase(), c]));
  return (lista as Rec[])
    .filter((w) => w && typeof w === "object" && (num(w.mode) ?? 0) === 0)
    .map((w) => {
      const porta = str(w.name) ?? str(w.portDesc) ?? `Porta ${num(w.port) ?? "?"}`;
      const c = cfg.get(porta.toLowerCase());
      const cabo = (num(w.status) ?? 0) === 1;
      // internetState e onlineDetection: o Omada manda um ou outro conforme a versão.
      const estado = num(w.internetState) ?? num(w.onlineDetection);
      const online = cabo && estado === 1;
      const latenciaMs = num(w.latency);
      const perdaPct = num(w.loss);
      const link: LinkWan = {
        porta,
        operadora: c?.operadora?.trim() || str(w.isp) || porta,
        cabo,
        online,
        situacao: "sem_dados",
        ip: str(w.ip),
        latenciaMs: online ? latenciaMs : null,
        perdaPct: online ? perdaPct : null,
        // No Omada rx = o que chega da internet (download), tx = o que sai (upload).
        downloadMbps: online ? kbpsParaMbps(num(w.rxRate)) : 0,
        uploadMbps: online ? kbpsParaMbps(num(w.txRate)) : 0,
        contratadaMbps: c?.contratada_mbps ?? null,
        cabeMbps: VELOCIDADE_PORTA[num(w.speed) ?? -1] ?? null,
      };
      link.situacao = situacaoDoLink(link);
      return link;
    })
    .sort((a, b) => a.porta.localeCompare(b.porta, "pt-BR", { numeric: true }));
}

/** % da velocidade contratada em uso (download), ou null se não configurada. */
export function usoPct(link: Pick<LinkWan, "downloadMbps" | "contratadaMbps">): number | null {
  if (!link.contratadaMbps || link.contratadaMbps <= 0) return null;
  return Math.min(100, Math.round((link.downloadMbps / link.contratadaMbps) * 100));
}

// ---------------------------------------------------------------------------
// Clientes (aparelhos conectados) e dispositivos fixos

export type Cliente = {
  mac: string;
  ip: string | null;
  nome: string;
  fabricante: string | null;
  sinalDbm: number | null;
  wireless: boolean;
  /** Tráfego de download agora. */
  downloadMbps: number;
  /** Nome do AP Omada (só para AP TP-Link; nos APs Intelbras o Omada não sabe). */
  ap: string | null;
  ssid: string | null;
  ultimaVez: number | null;
};

export function normalizarMac(v: unknown): string | null {
  const s = str(v);
  if (!s) return null;
  const hex = s.replace(/[^0-9a-f]/gi, "").toUpperCase();
  if (hex.length !== 12) return null;
  return hex.match(/.{2}/g)!.join("-");
}

/** Normaliza a lista de clientes do Omada (GET .../clients) e a tabela ARP do gateway. */
export function normalizarClientes(clientes: unknown, arp: unknown = []): Cliente[] {
  const porMac = new Map<string, Cliente>();
  for (const c of Array.isArray(clientes) ? (clientes as Rec[]) : []) {
    const mac = normalizarMac(c?.mac);
    if (!mac || c.active === false) continue;
    const wireless = c.wireless === true;
    porMac.set(mac, {
      mac,
      ip: str(c.ip),
      nome: str(c.name) ?? str(c.hostName) ?? mac,
      fabricante: str(c.vendor) ?? str(c.deviceCategory) ?? str(c.deviceType) ?? null,
      sinalDbm: wireless ? num(c.rssi) : null,
      wireless,
      downloadMbps: bytesParaMbps(num(c.activity)),
      ap: wireless ? str(c.apName) : null,
      ssid: wireless ? str(c.ssid) : null,
      ultimaVez: num(c.lastSeen),
    });
  }
  // A tabela ARP do ER605 mostra o que está ligado por cabo mesmo quando o Omada não lista como cliente
  // (câmeras, NVR, APs de outra marca).
  for (const a of Array.isArray(arp) ? (arp as Rec[]) : []) {
    const mac = normalizarMac(a?.mac);
    if (!mac || porMac.has(mac)) continue;
    porMac.set(mac, {
      mac,
      ip: str(a.ip),
      nome: str(a.name) ?? str(a.ip) ?? mac,
      fabricante: null,
      sinalDbm: null,
      wireless: false,
      downloadMbps: 0,
      ap: null,
      ssid: null,
      ultimaVez: null,
    });
  }
  return [...porMac.values()].sort((a, b) => ipOrdem(a.ip) - ipOrdem(b.ip));
}

function ipOrdem(ip: string | null): number {
  if (!ip) return Number.MAX_SAFE_INTEGER;
  const p = ip.split(".").map(Number);
  if (p.length !== 4 || p.some((x) => !Number.isFinite(x))) return Number.MAX_SAFE_INTEGER;
  return ((p[0] * 256 + p[1]) * 256 + p[2]) * 256 + p[3];
}

export const TIPOS_DISPOSITIVO = [
  { valor: "camera", rotulo: "Câmera" },
  { valor: "nvr", rotulo: "Disco / NVR" },
  { valor: "ap", rotulo: "AP Wi-Fi" },
  { valor: "zigbee", rotulo: "Zigbee" },
  { valor: "impressora", rotulo: "Impressora" },
  { valor: "tablet", rotulo: "Tablet / Totem" },
  { valor: "rede", rotulo: "Switch / roteador" },
  { valor: "outro", rotulo: "Outro" },
] as const;
export type TipoDispositivo = (typeof TIPOS_DISPOSITIVO)[number]["valor"];

export function rotuloTipo(tipo: string): string {
  return TIPOS_DISPOSITIVO.find((t) => t.valor === tipo)?.rotulo ?? "Outro";
}

/** Dispositivo fixo cadastrado na tela (tabela rede_dispositivos). */
export type DispositivoFixo = {
  id: string;
  nome: string;
  tipo: string;
  ip: string | null;
  mac: string | null;
};

export type SituacaoDispositivo = {
  dispositivo: DispositivoFixo;
  online: boolean;
  /** IP visto na rede agora (pode diferir do cadastrado: sinal de conflito ou IP não fixado). */
  ipVisto: string | null;
  aviso: string | null;
  cliente: Cliente | null;
};

/**
 * Cruza os dispositivos fixos com o que o ER605 está vendo. Acha pelo MAC (mais confiável);
 * sem MAC cadastrado, pelo IP. Avisa quando o IP visto não é o IP fixo cadastrado e quando
 * o IP fixo está com outro aparelho (conflito).
 */
export function situacaoDispositivos(
  fixos: DispositivoFixo[],
  clientes: Cliente[],
): SituacaoDispositivo[] {
  const porMac = new Map(clientes.map((c) => [c.mac, c]));
  const porIp = new Map(clientes.filter((c) => c.ip).map((c) => [c.ip as string, c]));
  return fixos.map((d) => {
    const mac = normalizarMac(d.mac);
    const ip = str(d.ip);
    const pelaMac = mac ? (porMac.get(mac) ?? null) : null;
    const peloIp = ip ? (porIp.get(ip) ?? null) : null;
    const cliente = pelaMac ?? (mac ? null : peloIp);
    let aviso: string | null = null;
    if (pelaMac && ip && pelaMac.ip && pelaMac.ip !== ip)
      aviso = `Está com o IP ${pelaMac.ip}, não com o IP fixo ${ip}.`;
    else if (mac && peloIp && peloIp.mac !== mac)
      aviso = `O IP ${ip} está com outro aparelho (${peloIp.nome}): conflito de IP.`;
    else if (!mac && !ip) aviso = "Cadastre o IP ou o MAC para acompanhar.";
    return { dispositivo: d, online: !!cliente, ipVisto: cliente?.ip ?? null, aviso, cliente };
  });
}

/** Qualidade do sinal Wi-Fi (dBm) em palavras. */
export function qualidadeSinal(
  dbm: number | null,
): { rotulo: string; nivel: "bom" | "medio" | "ruim" } | null {
  if (dbm === null) return null;
  if (dbm >= -60) return { rotulo: "Ótimo", nivel: "bom" };
  if (dbm >= -70) return { rotulo: "Bom", nivel: "bom" };
  if (dbm >= -80) return { rotulo: "Fraco", nivel: "medio" };
  return { rotulo: "Muito fraco", nivel: "ruim" };
}

// ---------------------------------------------------------------------------
// Histórico de quedas

export type EstadoGuardado = { porta: string; situacao: SituacaoLink; desde: string };
export type MudancaLink = {
  porta: string;
  operadora: string;
  de: SituacaoLink | null;
  para: SituacaoLink;
  /** Quanto tempo ficou no estado anterior (segundos), se conhecido. */
  duracaoS: number | null;
};

/**
 * Compara a leitura de agora com o último estado guardado de cada link e devolve as mudanças
 * (caiu, ficou instável, voltou). Primeira leitura de um link (sem estado guardado) só registra
 * se ele já estiver fora ou instável.
 */
export function mudancasDeLinks(
  atual: LinkWan[],
  guardado: EstadoGuardado[],
  agora: Date,
): MudancaLink[] {
  const antes = new Map(guardado.map((g) => [g.porta, g]));
  const out: MudancaLink[] = [];
  for (const l of atual) {
    const g = antes.get(l.porta);
    if (!g) {
      if (l.situacao !== "ok")
        out.push({
          porta: l.porta,
          operadora: l.operadora,
          de: null,
          para: l.situacao,
          duracaoS: null,
        });
      continue;
    }
    if (g.situacao === l.situacao) continue;
    const desde = Date.parse(g.desde);
    out.push({
      porta: l.porta,
      operadora: l.operadora,
      de: g.situacao,
      para: l.situacao,
      duracaoS: Number.isFinite(desde)
        ? Math.max(0, Math.round((agora.getTime() - desde) / 1000))
        : null,
    });
  }
  return out;
}

export function textoMudanca(
  m: Pick<MudancaLink, "operadora" | "de" | "para" | "duracaoS">,
): string {
  const dur =
    m.duracaoS !== null && m.de && m.de !== "ok" ? ` depois de ${duracaoCurta(m.duracaoS)}` : "";
  if (m.para === "fora") return `Link ${m.operadora} caiu`;
  if (m.para === "instavel")
    return `Link ${m.operadora} instável (latência alta ou perda de pacotes)`;
  if (m.para === "ok") return `Link ${m.operadora} voltou ao normal${dur}`;
  return `Link ${m.operadora}: sem dados`;
}

export function duracaoCurta(s: number): string {
  if (s < 60) return `${s} s`;
  const min = Math.round(s / 60);
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const r = min % 60;
  if (h < 24) return r ? `${h} h ${r} min` : `${h} h`;
  const d = Math.floor(h / 24);
  return `${d} dia${d > 1 ? "s" : ""} ${h % 24} h`;
}
