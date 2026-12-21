import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Cctv,
  HardDrive,
  Loader2,
  Network,
  Pencil,
  Plus,
  Printer,
  RefreshCw,
  Router,
  Search,
  Tablet,
  Trash2,
  Wifi,
  WifiOff,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useUnidade } from "@/lib/unidade-context";
import { lerRedeAoVivo } from "@/lib/rede-tecnico.functions";
import {
  TIPOS_DISPOSITIVO,
  duracaoCurta,
  normalizarMac,
  qualidadeSinal,
  rotuloTipo,
  situacaoDispositivos,
  textoMudanca,
  usoPct,
  type DispositivoFixo,
  type LinkWan,
  type SituacaoLink,
} from "@/lib/rede/rede-tecnico";
import { cn } from "@/lib/utils";

// Tabelas da 0114 ainda não estão nos tipos gerados.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = supabase as any;

export const Route = createFileRoute("/_authenticated/gestor/tecnico")({
  head: () => ({ meta: [{ title: "Técnico · Rede | INJOY Hotéis" }] }),
  component: TecnicoRede,
});

const ATUALIZA_MS = 10_000;

const COR_SITUACAO: Record<SituacaoLink, { caixa: string; selo: string; texto: string }> = {
  ok: {
    caixa: "border-emerald-300 bg-emerald-50",
    selo: "bg-emerald-600 text-white",
    texto: "No ar",
  },
  instavel: {
    caixa: "border-amber-300 bg-amber-50",
    selo: "bg-amber-500 text-white",
    texto: "Instável",
  },
  fora: { caixa: "border-red-300 bg-red-50", selo: "bg-red-600 text-white", texto: "FORA" },
  sem_dados: {
    caixa: "border-slate-200 bg-white",
    selo: "bg-slate-400 text-white",
    texto: "Sem dados",
  },
};

function hora(iso: string) {
  return new Date(iso).toLocaleTimeString("pt-BR", {
    timeZone: "America/Sao_Paulo",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}
function dataHora(iso: string) {
  return new Date(iso).toLocaleString("pt-BR", {
    timeZone: "America/Sao_Paulo",
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function TecnicoRede() {
  const { unidade } = useUnidade();
  const ler = useServerFn(lerRedeAoVivo);
  const rede = useQuery({
    queryKey: ["rede-ao-vivo", unidade],
    queryFn: () => ler({ data: { unidade } }),
    refetchInterval: ATUALIZA_MS,
    refetchIntervalInBackground: false,
  });
  const fixos = useQuery({
    queryKey: ["rede-dispositivos", unidade],
    queryFn: async () => {
      const { data, error } = await db
        .from("rede_dispositivos")
        .select("id, nome, tipo, ip, mac, observacao")
        .eq("unidade", unidade)
        .eq("ativo", true)
        .order("tipo")
        .order("nome");
      if (error) throw new Error(error.message);
      return (data ?? []) as (DispositivoFixo & { observacao: string | null })[];
    },
  });
  const eventos = useQuery({
    queryKey: ["rede-eventos", unidade],
    queryFn: async () => {
      const { data, error } = await db
        .from("rede_link_eventos")
        .select("id, porta, operadora, de, para, duracao_s, latencia_ms, perda_pct, em")
        .eq("unidade", unidade)
        .order("em", { ascending: false })
        .limit(200);
      if (error) throw new Error(error.message);
      return (data ?? []) as {
        id: number;
        porta: string;
        operadora: string;
        de: SituacaoLink | null;
        para: SituacaoLink;
        duracao_s: number | null;
        latencia_ms: number | null;
        perda_pct: number | null;
        em: string;
      }[];
    },
    refetchInterval: 60_000,
  });

  const leitura = rede.data;
  const situacoes = useMemo(
    () => situacaoDispositivos(fixos.data ?? [], leitura?.clientes ?? []),
    [fixos.data, leitura?.clientes],
  );
  const foraDoAr = situacoes.filter((s) => !s.online).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-cyan-800 text-white">
            <Network className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">TÉCNICO · Rede de {unidade}</h2>
            <p className="text-xs text-slate-500">
              {leitura
                ? `Lido do Omada às ${hora(leitura.lidoEm)} · atualiza sozinho a cada ${ATUALIZA_MS / 1000} s`
                : "Lendo o Omada…"}
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => rede.refetch()}
          disabled={rede.isFetching}
        >
          {rede.isFetching ? (
            <Loader2 className="mr-1 h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="mr-1 h-4 w-4" />
          )}
          Atualizar
        </Button>
      </div>

      {rede.error && (
        <Aviso tom="erro" titulo="Não foi possível ler a rede">
          {rede.error instanceof Error ? rede.error.message : String(rede.error)}
        </Aviso>
      )}
      {leitura && !leitura.configurado && (
        <Aviso tom="info" titulo="Falta ligar o app ao Omada">
          {leitura.erro} Crie no Omada (Configurações › Plataforma › Open API) uma aplicação no modo
          Client com papel Viewer e guarde os dados nos segredos do Lovable. Os dispositivos fixos
          já podem ser cadastrados abaixo.
        </Aviso>
      )}
      {leitura?.configurado && leitura.erro && (
        <Aviso tom="erro" titulo="O Omada não respondeu">
          {leitura.erro} Se a internet das duas operadoras caiu, o Omada também fica sem acesso ao
          ER605.
        </Aviso>
      )}
      {leitura?.avisos.map((a) => (
        <Aviso key={a} tom="aviso" titulo="Aviso do Omada">
          {a}
        </Aviso>
      ))}

      {/* Links WAN ------------------------------------------------------------------------------- */}
      <section>
        <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
          Links de internet
        </h3>
        {leitura?.links.length ? (
          <div className="grid gap-3 md:grid-cols-2">
            {leitura.links.map((l) => (
              <CardLink key={l.porta} link={l} unidade={unidade} />
            ))}
          </div>
        ) : (
          <p className="rounded-lg border border-dashed bg-white p-4 text-sm text-slate-500">
            {rede.isLoading ? "Carregando…" : "Nenhum link lido ainda."}
          </p>
        )}
        {leitura?.gateway && (
          <p className="mt-2 text-xs text-slate-500">
            Balanceador {leitura.gateway.nome}
            {leitura.gateway.modelo ? ` (${leitura.gateway.modelo})` : ""} ·{" "}
            {leitura.gateway.online ? "conectado ao Omada" : "desconectado do Omada"}
            {leitura.gateway.cpu !== null ? ` · CPU ${leitura.gateway.cpu}%` : ""}
            {leitura.gateway.memoria !== null ? ` · memória ${leitura.gateway.memoria}%` : ""}
          </p>
        )}
      </section>

      <Tabs defaultValue="fixos">
        <TabsList className="flex h-auto flex-wrap">
          <TabsTrigger value="fixos">
            Dispositivos fixos{" "}
            {fixos.data ? `(${fixos.data.length}${foraDoAr ? ` · ${foraDoAr} fora` : ""})` : ""}
          </TabsTrigger>
          <TabsTrigger value="conectados">
            Conectados agora {leitura ? `(${leitura.clientes.length})` : ""}
          </TabsTrigger>
          <TabsTrigger value="quedas">Quedas dos links</TabsTrigger>
        </TabsList>

        <TabsContent value="fixos">
          <DispositivosFixos
            unidade={unidade}
            situacoes={situacoes}
            carregando={fixos.isLoading}
            lido={!!leitura?.configurado && !leitura.erro}
            sugestoes={leitura?.clientes ?? []}
          />
        </TabsContent>

        <TabsContent value="conectados">
          <Conectados clientes={leitura?.clientes ?? []} fixos={fixos.data ?? []} />
        </TabsContent>

        <TabsContent value="quedas">
          <div className="rounded-xl border bg-white">
            {eventos.data?.length ? (
              <ul className="divide-y">
                {eventos.data.map((e) => (
                  <li
                    key={e.id}
                    className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 text-sm"
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className={cn(
                          "rounded px-2 py-0.5 text-xs font-semibold",
                          COR_SITUACAO[e.para].selo,
                        )}
                      >
                        {COR_SITUACAO[e.para].texto}
                      </span>
                      {textoMudanca({
                        operadora: e.operadora,
                        de: e.de,
                        para: e.para,
                        duracaoS: e.duracao_s,
                      })}
                      <span className="text-xs text-slate-400">({e.porta})</span>
                    </span>
                    <span className="text-xs text-slate-500">
                      {dataHora(e.em)}
                      {e.para === "instavel" && e.latencia_ms !== null
                        ? ` · ${e.latencia_ms} ms`
                        : ""}
                      {e.para === "instavel" && e.perda_pct !== null
                        ? ` · perda ${e.perda_pct}%`
                        : ""}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="p-4 text-sm text-slate-500">
                {eventos.isLoading
                  ? "Carregando…"
                  : "Nenhuma queda registrada. O monitor confere os links a cada minuto e avisa por notificação quando um cai ou volta."}
              </p>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Aviso({
  tom,
  titulo,
  children,
}: {
  tom: "erro" | "aviso" | "info";
  titulo: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex gap-3 rounded-xl border p-3 text-sm",
        tom === "erro" && "border-red-200 bg-red-50 text-red-800",
        tom === "aviso" && "border-amber-200 bg-amber-50 text-amber-900",
        tom === "info" && "border-sky-200 bg-sky-50 text-sky-900",
      )}
    >
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
      <div>
        <p className="font-semibold">{titulo}</p>
        <p>{children}</p>
      </div>
    </div>
  );
}

function CardLink({ link, unidade }: { link: LinkWan; unidade: string }) {
  const cor = COR_SITUACAO[link.situacao];
  const uso = usoPct(link);
  const [editar, setEditar] = useState(false);
  return (
    <div className={cn("rounded-xl border-2 p-4", cor.caixa)}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-lg font-bold text-slate-900">{link.operadora}</p>
          <p className="text-xs text-slate-500">
            {link.porta}
            {link.ip ? ` · IP ${link.ip}` : ""}
            {link.cabeMbps ? ` · cabo ${link.cabeMbps} Mbps` : ""}
          </p>
        </div>
        <div className="flex items-center gap-1">
          <span className={cn("rounded-md px-2 py-1 text-xs font-bold", cor.selo)}>
            {cor.texto}
          </span>
          <button
            type="button"
            className="rounded p-1 text-slate-400 hover:bg-white hover:text-slate-700"
            onClick={() => setEditar(true)}
            aria-label="Configurar link"
          >
            <Pencil className="h-4 w-4" />
          </button>
        </div>
      </div>
      {link.situacao === "fora" ? (
        <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-red-700">
          <WifiOff className="h-4 w-4" />
          {link.cabo
            ? "Cabo ligado, mas sem internet da operadora."
            : "Cabo desligado ou modem da operadora desligado."}
        </p>
      ) : (
        <>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-white/70 p-2">
              <p className="flex items-center gap-1 text-xs text-slate-500">
                <ArrowDown className="h-3 w-3" /> Download agora
              </p>
              <p className="text-xl font-bold text-slate-900">
                {link.downloadMbps.toLocaleString("pt-BR")} Mbps
              </p>
            </div>
            <div className="rounded-lg bg-white/70 p-2">
              <p className="flex items-center gap-1 text-xs text-slate-500">
                <ArrowUp className="h-3 w-3" /> Upload agora
              </p>
              <p className="text-xl font-bold text-slate-900">
                {link.uploadMbps.toLocaleString("pt-BR")} Mbps
              </p>
            </div>
          </div>
          {uso !== null && (
            <div className="mt-2">
              <div className="h-2 overflow-hidden rounded-full bg-white">
                <div
                  className={cn(
                    "h-full",
                    uso >= 85 ? "bg-red-500" : uso >= 60 ? "bg-amber-500" : "bg-emerald-500",
                  )}
                  style={{ width: `${uso}%` }}
                />
              </div>
              <p className="mt-1 text-xs text-slate-500">
                {uso}% dos {link.contratadaMbps} Mbps contratados em uso
              </p>
            </div>
          )}
          <p className="mt-2 text-xs text-slate-600">
            Latência {link.latenciaMs !== null ? `${link.latenciaMs} ms` : "—"} · Perda de pacotes{" "}
            {link.perdaPct !== null ? `${link.perdaPct}%` : "—"}
            {link.situacao === "instavel" && " · acima do normal (≥ 150 ms ou ≥ 3%)"}
          </p>
        </>
      )}
      <ConfigLinkDialog
        aberto={editar}
        fechar={() => setEditar(false)}
        link={link}
        unidade={unidade}
      />
    </div>
  );
}

function ConfigLinkDialog({
  aberto,
  fechar,
  link,
  unidade,
}: {
  aberto: boolean;
  fechar: () => void;
  link: LinkWan;
  unidade: string;
}) {
  const qc = useQueryClient();
  const [operadora, setOperadora] = useState(link.operadora);
  const [contratada, setContratada] = useState(
    link.contratadaMbps ? String(link.contratadaMbps) : "",
  );
  const salvar = useMutation({
    mutationFn: async () => {
      const mbps = contratada.trim() ? Number(contratada.replace(",", ".")) : null;
      if (mbps !== null && (!Number.isFinite(mbps) || mbps <= 0))
        throw new Error("Velocidade inválida");
      const { error } = await db.from("rede_links_config").upsert(
        {
          unidade,
          porta: link.porta,
          operadora: operadora.trim() || link.porta,
          contratada_mbps: mbps,
        },
        { onConflict: "unidade,porta" },
      );
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      toast.success("Link salvo");
      qc.invalidateQueries({ queryKey: ["rede-ao-vivo"] });
      fechar();
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Falha ao salvar"),
  });
  return (
    <Dialog open={aberto} onOpenChange={(v) => !v && fechar()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Link da porta {link.porta}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <div>
            <Label>Operadora</Label>
            <Input
              value={operadora}
              onChange={(e) => setOperadora(e.target.value)}
              placeholder="Claro, Oi (Neo)…"
            />
          </div>
          <div>
            <Label>Velocidade contratada (Mbps)</Label>
            <Input
              inputMode="decimal"
              value={contratada}
              onChange={(e) => setContratada(e.target.value)}
              placeholder="ex.: 500"
            />
            <p className="mt-1 text-xs text-slate-500">
              Usada para mostrar quanto do link está em uso.
            </p>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={fechar}>
            Cancelar
          </Button>
          <Button onClick={() => salvar.mutate()} disabled={salvar.isPending}>
            {salvar.isPending && <Loader2 className="mr-1 h-4 w-4 animate-spin" />}
            Salvar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

const ICONE_TIPO: Record<string, typeof Cctv> = {
  camera: Cctv,
  nvr: HardDrive,
  ap: Wifi,
  zigbee: Zap,
  impressora: Printer,
  tablet: Tablet,
  rede: Router,
  outro: Network,
};

type Situacao = ReturnType<typeof situacaoDispositivos>[number];
type ClienteRede = NonNullable<Awaited<ReturnType<typeof lerRedeAoVivo>>>["clientes"][number];

function DispositivosFixos({
  unidade,
  situacoes,
  carregando,
  lido,
  sugestoes,
}: {
  unidade: string;
  situacoes: Situacao[];
  carregando: boolean;
  lido: boolean;
  sugestoes: ClienteRede[];
}) {
  const [editando, setEditando] = useState<Partial<
    DispositivoFixo & { observacao: string | null }
  > | null>(null);
  const qc = useQueryClient();
  const remover = useMutation({
    mutationFn: async (id: string) => {
      const { data, error } = await db.from("rede_dispositivos").delete().eq("id", id).select("id");
      if (error) throw new Error(error.message);
      if (!data?.length) throw new Error("Não foi apagado (sem permissão?)");
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["rede-dispositivos"] }),
    onError: (e) => toast.error(e instanceof Error ? e.message : "Falha ao apagar"),
  });

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-slate-500">
          Câmeras, disco da Intelbras, APs, Zigbee, impressora e tablets com IP fixo no ER605. Verde
          = respondendo na rede agora.
        </p>
        <Button size="sm" onClick={() => setEditando({ tipo: "camera" })}>
          <Plus className="mr-1 h-4 w-4" /> Adicionar
        </Button>
      </div>
      {carregando ? (
        <p className="text-sm text-slate-500">Carregando…</p>
      ) : situacoes.length === 0 ? (
        <p className="rounded-lg border border-dashed bg-white p-4 text-sm text-slate-500">
          Nenhum dispositivo cadastrado. Cadastre cada equipamento com o IP fixo e o MAC (o MAC é o
          mais confiável).
        </p>
      ) : (
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {situacoes.map((s) => {
            const Icone = ICONE_TIPO[s.dispositivo.tipo] ?? Network;
            const ok = lido && s.online;
            return (
              <div
                key={s.dispositivo.id}
                className={cn(
                  "rounded-xl border-2 bg-white p-3",
                  !lido
                    ? "border-slate-200"
                    : ok
                      ? "border-emerald-300"
                      : "border-red-300 bg-red-50",
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Icone
                      className={cn(
                        "h-5 w-5",
                        !lido ? "text-slate-400" : ok ? "text-emerald-600" : "text-red-600",
                      )}
                    />
                    <div>
                      <p className="font-semibold text-slate-900">{s.dispositivo.nome}</p>
                      <p className="text-xs text-slate-500">
                        {rotuloTipo(s.dispositivo.tipo)}
                        {s.dispositivo.ip ? ` · ${s.dispositivo.ip}` : ""}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <span
                      className={cn(
                        "rounded px-2 py-0.5 text-xs font-bold",
                        !lido
                          ? "bg-slate-200 text-slate-600"
                          : ok
                            ? "bg-emerald-600 text-white"
                            : "bg-red-600 text-white",
                      )}
                    >
                      {!lido ? "—" : ok ? "Online" : "Sem resposta"}
                    </span>
                    <button
                      type="button"
                      className="rounded p-1 text-slate-400 hover:text-slate-700"
                      onClick={() => setEditando(s.dispositivo)}
                      aria-label="Editar"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                {s.dispositivo.mac && (
                  <p className="mt-1 font-mono text-[11px] text-slate-400">{s.dispositivo.mac}</p>
                )}
                {lido && s.aviso && (
                  <p className="mt-1 text-xs font-medium text-amber-700">{s.aviso}</p>
                )}
                {lido && s.cliente?.sinalDbm !== null && s.cliente?.sinalDbm !== undefined && (
                  <p className="mt-1 text-xs text-slate-600">
                    Sinal {s.cliente.sinalDbm} dBm ({qualidadeSinal(s.cliente.sinalDbm)?.rotulo})
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
      {editando && (
        <DispositivoDialog
          unidade={unidade}
          inicial={editando}
          sugestoes={sugestoes}
          fechar={() => setEditando(null)}
          remover={editando.id ? () => remover.mutate(editando.id as string) : undefined}
        />
      )}
    </div>
  );
}

function DispositivoDialog({
  unidade,
  inicial,
  sugestoes,
  fechar,
  remover,
}: {
  unidade: string;
  inicial: Partial<DispositivoFixo & { observacao: string | null }>;
  sugestoes: ClienteRede[];
  fechar: () => void;
  remover?: () => void;
}) {
  const qc = useQueryClient();
  const [nome, setNome] = useState(inicial.nome ?? "");
  const [tipo, setTipo] = useState(inicial.tipo ?? "camera");
  const [ip, setIp] = useState(inicial.ip ?? "");
  const [mac, setMac] = useState(inicial.mac ?? "");
  const [obs, setObs] = useState(inicial.observacao ?? "");
  const salvar = useMutation({
    mutationFn: async () => {
      const ipLimpo = ip.trim() || null;
      if (ipLimpo && !/^(\d{1,3}\.){3}\d{1,3}$/.test(ipLimpo))
        throw new Error("IP inválido (ex.: 192.168.0.50)");
      const macLimpo = mac.trim() ? normalizarMac(mac) : null;
      if (mac.trim() && !macLimpo) throw new Error("MAC inválido (ex.: AA-BB-CC-DD-EE-FF)");
      if (!nome.trim()) throw new Error("Dê um nome");
      const linha = {
        unidade,
        nome: nome.trim(),
        tipo,
        ip: ipLimpo,
        mac: macLimpo,
        observacao: obs.trim() || null,
      };
      const { error } = inicial.id
        ? await db.from("rede_dispositivos").update(linha).eq("id", inicial.id)
        : await db.from("rede_dispositivos").insert(linha);
      if (error) {
        if (/rede_dispositivos_ip_unico/.test(error.message))
          throw new Error("Já existe outro dispositivo com esse IP");
        if (/rede_dispositivos_mac_unico/.test(error.message))
          throw new Error("Já existe outro dispositivo com esse MAC");
        throw new Error(error.message);
      }
    },
    onSuccess: () => {
      toast.success("Dispositivo salvo");
      qc.invalidateQueries({ queryKey: ["rede-dispositivos"] });
      fechar();
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Falha ao salvar"),
  });
  const [busca, setBusca] = useState("");
  const lista = sugestoes
    .filter(
      (c) => !busca || `${c.nome} ${c.ip} ${c.mac}`.toLowerCase().includes(busca.toLowerCase()),
    )
    .slice(0, 8);

  return (
    <Dialog open onOpenChange={(v) => !v && fechar()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{inicial.id ? "Editar dispositivo" : "Novo dispositivo fixo"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          {sugestoes.length > 0 && !inicial.id && (
            <div className="rounded-lg border bg-slate-50 p-2">
              <Label className="text-xs">Pegar de um aparelho conectado agora</Label>
              <div className="relative mt-1">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  className="pl-8"
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                  placeholder="Nome, IP ou MAC"
                />
              </div>
              <div className="mt-1 max-h-40 overflow-y-auto">
                {lista.map((c) => (
                  <button
                    key={c.mac}
                    type="button"
                    className="flex w-full justify-between rounded px-2 py-1 text-left text-xs hover:bg-white"
                    onClick={() => {
                      setIp(c.ip ?? "");
                      setMac(c.mac);
                      if (!nome) setNome(c.nome);
                    }}
                  >
                    <span>{c.nome}</span>
                    <span className="font-mono text-slate-500">{c.ip}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
          <div>
            <Label>Nome</Label>
            <Input
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Câmera portaria"
            />
          </div>
          <div>
            <Label>Tipo</Label>
            <Select value={tipo} onValueChange={setTipo}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TIPOS_DISPOSITIVO.map((t) => (
                  <SelectItem key={t.valor} value={t.valor}>
                    {t.rotulo}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label>IP fixo</Label>
              <Input
                value={ip}
                onChange={(e) => setIp(e.target.value)}
                placeholder="192.168.0.50"
              />
            </div>
            <div>
              <Label>MAC</Label>
              <Input
                value={mac}
                onChange={(e) => setMac(e.target.value)}
                placeholder="AA-BB-CC-DD-EE-FF"
              />
            </div>
          </div>
          <div>
            <Label>Observação</Label>
            <Input
              value={obs}
              onChange={(e) => setObs(e.target.value)}
              placeholder="Onde fica, porta do switch…"
            />
          </div>
        </div>
        <DialogFooter className="gap-2 sm:justify-between">
          {remover ? (
            <Button
              variant="ghost"
              className="text-red-600"
              onClick={() => {
                remover();
                fechar();
              }}
            >
              <Trash2 className="mr-1 h-4 w-4" /> Apagar
            </Button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <Button variant="outline" onClick={fechar}>
              Cancelar
            </Button>
            <Button onClick={() => salvar.mutate()} disabled={salvar.isPending}>
              {salvar.isPending && <Loader2 className="mr-1 h-4 w-4 animate-spin" />}
              Salvar
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Conectados({ clientes, fixos }: { clientes: ClienteRede[]; fixos: DispositivoFixo[] }) {
  const [busca, setBusca] = useState("");
  const nomesFixos = useMemo(() => {
    const m = new Map<string, string>();
    for (const f of fixos) {
      const mac = normalizarMac(f.mac);
      if (mac) m.set(mac, f.nome);
    }
    return m;
  }, [fixos]);
  const lista = clientes.filter(
    (c) =>
      !busca ||
      `${c.nome} ${c.ip} ${c.mac} ${c.fabricante ?? ""}`
        .toLowerCase()
        .includes(busca.toLowerCase()),
  );
  const ultima = (ms: number | null) =>
    ms ? duracaoCurta(Math.max(0, Math.round((Date.now() - ms) / 1000))) : null;
  return (
    <div className="space-y-2">
      <div className="relative max-w-sm">
        <Search className="absolute left-2 top-2.5 h-4 w-4 text-slate-400" />
        <Input
          className="pl-8"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar nome, IP ou MAC"
        />
      </div>
      <div className="overflow-x-auto rounded-xl border bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs text-slate-500">
            <tr>
              <th className="px-3 py-2">Aparelho</th>
              <th className="px-3 py-2">IP</th>
              <th className="px-3 py-2">MAC</th>
              <th className="px-3 py-2">Ligação</th>
              <th className="px-3 py-2 text-right">Download agora</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {lista.map((c) => {
              const q = qualidadeSinal(c.sinalDbm);
              const fixo = nomesFixos.get(c.mac);
              return (
                <tr key={c.mac}>
                  <td className="px-3 py-2">
                    <p className="font-medium text-slate-900">{fixo ?? c.nome}</p>
                    <p className="text-xs text-slate-400">
                      {fixo ? `${c.nome} · ` : ""}
                      {c.fabricante ?? ""}
                      {ultima(c.ultimaVez) ? ` · visto há ${ultima(c.ultimaVez)}` : ""}
                    </p>
                  </td>
                  <td className="px-3 py-2 font-mono text-xs">{c.ip ?? "—"}</td>
                  <td className="px-3 py-2 font-mono text-xs text-slate-500">{c.mac}</td>
                  <td className="px-3 py-2 text-xs">
                    {c.wireless ? (
                      <span
                        className={cn(
                          q?.nivel === "ruim"
                            ? "text-red-600"
                            : q?.nivel === "medio"
                              ? "text-amber-600"
                              : "text-emerald-700",
                        )}
                      >
                        Wi-Fi{c.ssid ? ` ${c.ssid}` : ""}
                        {c.ap ? ` · ${c.ap}` : ""}
                        {c.sinalDbm !== null ? ` · ${c.sinalDbm} dBm (${q?.rotulo})` : ""}
                      </span>
                    ) : (
                      "Cabo / Wi-Fi Intelbras"
                    )}
                  </td>
                  <td className="px-3 py-2 text-right text-xs">
                    {c.downloadMbps ? `${c.downloadMbps.toLocaleString("pt-BR")} Mbps` : "—"}
                  </td>
                </tr>
              );
            })}
            {!lista.length && (
              <tr>
                <td colSpan={5} className="px-3 py-4 text-center text-sm text-slate-500">
                  Nenhum aparelho.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-slate-500">
        Os APs Intelbras não são da TP-Link, então o Omada vê os aparelhos Wi-Fi deles como "cabo" e
        não sabe o sinal de cada um. O sinal aparece só para quem está num AP TP-Link.
      </p>
    </div>
  );
}
