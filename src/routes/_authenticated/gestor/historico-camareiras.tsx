import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { BedDouble, Download, History, Loader2, MessageSquare, Moon, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import {
  dataHoraSP,
  descreverMudanca,
  filtrarRecados,
  horaSP,
  instanteSP,
  limitesDiaSP,
  quemMudou,
  recadosCsv,
  sentidoRecado,
  telaNoHorario,
  valorTela,
  type FiltroSentido,
  type LogTela,
  type Recado,
} from "@/lib/historico-camareiras";
import { todaySP } from "@/lib/tz";
import { cn } from "@/lib/utils";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = supabase as any;

export const Route = createFileRoute("/_authenticated/gestor/historico-camareiras")({
  component: HistoricoCamareiras,
});

type Unidade = "todas" | "Botafogo" | "Ipanema";

type Servico = {
  id: string;
  property: string;
  room_number: string;
  camareira_name: string;
  task_name: string;
  action_type: string;
  started_at: string | null;
  ended_at: string | null;
  created_at: string;
  comment: string | null;
};

const ontem = () => {
  const d = new Date(`${todaySP()}T12:00:00-03:00`);
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
};
const diaAnterior = (dia: string) => {
  const d = new Date(`${dia}T12:00:00-03:00`);
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
};

/** Gestor: recados Recepção × Camareiras, a tela das camareiras em qualquer horário e os serviços do dia. */
function HistoricoCamareiras() {
  const [dia, setDia] = useState(ontem());
  const [unidade, setUnidade] = useState<Unidade>("Botafogo");

  // Garante a "foto" de hoje (o agendamento faz às 00:05; isto cobre o primeiro dia e falhas).
  useEffect(() => {
    void db.rpc("historico_camareiras_marco_do_dia").then(() => undefined);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-black">
            <History className="h-6 w-6 text-violet-600" /> Histórico das camareiras
          </h1>
          <p className="text-sm text-muted-foreground">
            Recados entre Recepção e Camareiras, a tela das camareiras em cada horário e os serviços
            do dia.
          </p>
        </div>
        <div className="ml-auto flex flex-wrap gap-2">
          <div className="space-y-1">
            <Label className="text-xs">Dia</Label>
            <Input
              type="date"
              value={dia}
              max={todaySP()}
              onChange={(e) => e.target.value && setDia(e.target.value)}
              className="w-40"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Unidade</Label>
            <Select value={unidade} onValueChange={(v) => setUnidade(v as Unidade)}>
              <SelectTrigger className="w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Botafogo">Botafogo</SelectItem>
                <SelectItem value="Ipanema">Ipanema</SelectItem>
                <SelectItem value="todas">Todas</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <Tabs defaultValue="recados">
        <TabsList className="flex-wrap">
          <TabsTrigger value="recados">
            <MessageSquare className="mr-1 h-4 w-4" /> Recados
          </TabsTrigger>
          <TabsTrigger value="tela">
            <BedDouble className="mr-1 h-4 w-4" /> Tela das camareiras
          </TabsTrigger>
          <TabsTrigger value="servicos">
            <History className="mr-1 h-4 w-4" /> Serviços do dia
          </TabsTrigger>
        </TabsList>
        <TabsContent value="recados">
          <AbaRecados dia={dia} unidade={unidade} />
        </TabsContent>
        <TabsContent value="tela">
          <AbaTela dia={dia} unidade={unidade} />
        </TabsContent>
        <TabsContent value="servicos">
          <AbaServicos dia={dia} unidade={unidade} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

// ---------------------------------------------------------------- Recados

function AbaRecados({ dia, unidade }: { dia: string; unidade: Unidade }) {
  const [ate, setAte] = useState(dia);
  const [sentido, setSentido] = useState<FiltroSentido>("todos");
  const [busca, setBusca] = useState("");
  const [quarto, setQuarto] = useState("");
  useEffect(() => setAte(dia), [dia]);

  const q = useQuery({
    queryKey: ["hist-cam-recados", dia, ate, unidade],
    queryFn: async () => {
      let sel = db
        .from("recados_camareiras")
        .select(
          "id, created_at, property, room_number, message, created_by_name, direction, privado, destinatario_nome, read_at, read_by",
        )
        .gte("created_at", limitesDiaSP(dia).inicio)
        .lte("created_at", limitesDiaSP(ate < dia ? dia : ate).fim)
        .order("created_at", { ascending: true })
        .limit(2000);
      if (unidade !== "todas") sel = sel.eq("property", unidade);
      const { data, error } = await sel;
      if (error) throw error;
      return (data ?? []) as Recado[];
    },
  });
  const lista = useMemo(
    () => filtrarRecados(q.data ?? [], { sentido, busca, quarto }),
    [q.data, sentido, busca, quarto],
  );

  const baixar = () => {
    const blob = new Blob([recadosCsv(lista)], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `recados-recepcao-camareiras_${dia}${ate > dia ? `_a_${ate}` : ""}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="space-y-3 pt-2">
      <div className="flex flex-wrap items-end gap-2">
        <div className="space-y-1">
          <Label className="text-xs">Até o dia</Label>
          <Input
            type="date"
            value={ate}
            min={dia}
            max={todaySP()}
            onChange={(e) => e.target.value && setAte(e.target.value)}
            className="w-40"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Sentido</Label>
          <Select value={sentido} onValueChange={(v) => setSentido(v as FiltroSentido)}>
            <SelectTrigger className="w-56">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Os dois sentidos</SelectItem>
              <SelectItem value="to_camareira">Recepção → Camareiras</SelectItem>
              <SelectItem value="to_recepcao">Camareiras → Recepção</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Quarto</Label>
          <Input value={quarto} onChange={(e) => setQuarto(e.target.value)} className="w-24" />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Buscar (texto ou nome)</Label>
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-slate-400" />
            <Input value={busca} onChange={(e) => setBusca(e.target.value)} className="w-56 pl-8" />
          </div>
        </div>
        <Button variant="outline" className="ml-auto" onClick={baixar} disabled={!lista.length}>
          <Download className="mr-1 h-4 w-4" /> Baixar planilha
        </Button>
      </div>

      {q.isLoading ? (
        <Carregando />
      ) : q.error ? (
        <Erro texto={(q.error as Error).message} />
      ) : !lista.length ? (
        <Vazio texto="Nenhum recado nesse período." />
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-white">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
              <tr>
                <th className="p-2">Quando</th>
                {unidade === "todas" && <th className="p-2">Unidade</th>}
                <th className="p-2">De → Para</th>
                <th className="p-2">Quarto</th>
                <th className="p-2">Mensagem</th>
                <th className="p-2">Leitura</th>
              </tr>
            </thead>
            <tbody>
              {lista.map((r) => {
                const s = sentidoRecado(r);
                const daCamareira = r.direction === "to_recepcao";
                return (
                  <tr key={r.id} className="border-t align-top">
                    <td className="whitespace-nowrap p-2 text-slate-600">
                      {dataHoraSP(r.created_at)}
                    </td>
                    {unidade === "todas" && <td className="p-2">{r.property}</td>}
                    <td className="p-2">
                      <span
                        className={cn(
                          "inline-block rounded-md px-2 py-0.5 text-xs font-bold",
                          daCamareira
                            ? "bg-amber-100 text-amber-800"
                            : r.privado
                              ? "bg-violet-100 text-violet-800"
                              : "bg-blue-100 text-blue-800",
                        )}
                      >
                        {s.de} → {s.para}
                      </span>
                      <div className="mt-0.5 text-xs text-slate-500">{r.created_by_name}</div>
                    </td>
                    <td className="p-2">{r.room_number || "—"}</td>
                    <td className="max-w-md whitespace-pre-wrap p-2">{r.message}</td>
                    <td className="whitespace-nowrap p-2 text-xs">
                      {r.read_at ? (
                        <span className="text-emerald-700">
                          Lido {dataHoraSP(r.read_at)}
                          {r.read_by ? (
                            <span className="block text-slate-500">por {r.read_by}</span>
                          ) : null}
                        </span>
                      ) : (
                        <span className="text-rose-600">Não lido</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="border-t p-2 text-xs text-slate-500">{lista.length} recado(s)</p>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- Tela das camareiras

function AbaTela({ dia, unidade }: { dia: string; unidade: Unidade }) {
  const hoje = dia === todaySP();
  const [hora, setHora] = useState(hoje ? horaSP(new Date().toISOString()) : "12:00");
  const [quarto, setQuarto] = useState<string | null>(null);
  useEffect(() => {
    setHora(dia === todaySP() ? horaSP(new Date().toISOString()) : "12:00");
    setQuarto(null);
  }, [dia]);

  const q = useQuery({
    queryKey: ["hist-cam-tela", dia, unidade],
    queryFn: async () => {
      // Um dia antes também: o estado das 00:00 vem da última mudança anterior (se o marco do dia faltar).
      let sel = db
        .from("room_housekeeping_log")
        .select(
          "id, property, room_number, changed_at, origem, changed_by_name, changed_by_papel, changed_fields, antes, depois",
        )
        .gte("changed_at", limitesDiaSP(diaAnterior(dia)).inicio)
        .lte("changed_at", limitesDiaSP(dia).fim)
        .order("changed_at", { ascending: true })
        .limit(10000);
      if (unidade !== "todas") sel = sel.eq("property", unidade);
      const { data, error } = await sel;
      if (error) throw error;
      const inicio = await db
        .from("room_housekeeping_log")
        .select("changed_at")
        .order("changed_at", { ascending: true })
        .limit(1);
      return {
        logs: (data ?? []) as LogTela[],
        comecouEm: (inicio.data?.[0]?.changed_at as string | undefined) ?? null,
      };
    },
  });

  const logs = useMemo(() => q.data?.logs ?? [], [q.data]);
  const tela = useMemo(() => telaNoHorario(logs, instanteSP(dia, hora)), [logs, dia, hora]);
  const doDia = useMemo(
    () =>
      logs.filter(
        (l) =>
          new Date(l.changed_at).getTime() >= new Date(limitesDiaSP(dia).inicio).getTime() &&
          l.origem !== "marco" &&
          (!quarto || `${l.property}|${l.room_number}` === quarto),
      ),
    [logs, dia, quarto],
  );

  if (q.isLoading) return <Carregando />;
  if (q.error) {
    const msg = (q.error as Error).message;
    return /room_housekeeping_log/.test(msg) ? (
      <Erro texto="O registro da tela ainda não está ligado (migração 0110 não aplicada)." />
    ) : (
      <Erro texto={msg} />
    );
  }

  const semRegistro = !tela.length;
  return (
    <div className="space-y-4 pt-2">
      <div className="flex flex-wrap items-end gap-3">
        <div className="space-y-1">
          <Label className="text-xs">Como estava às</Label>
          <Input
            type="time"
            value={hora}
            onChange={(e) => e.target.value && setHora(e.target.value)}
            className="w-32"
          />
        </div>
        <p className="text-xs text-slate-500">
          Clique num quarto para ver só as mudanças dele. Cada mudança mostra quem fez: Sistema
          (Cloudbeds), Recepção ou Camareira.
        </p>
      </div>

      {semRegistro ? (
        <Vazio
          texto={
            q.data?.comecouEm
              ? `Sem registro da tela nesse dia. O registro começou em ${dataHoraSP(q.data.comecouEm)} — dias antes disso não têm a tela guardada; veja os Recados e os Serviços do dia.`
              : "O registro da tela começa agora (depois da atualização). Dias anteriores não têm a tela guardada — veja os Recados e os Serviços do dia."
          }
        />
      ) : (
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {tela.map((l) => {
            const e = l.depois;
            const chave = `${l.property}|${l.room_number}`;
            const ativo = quarto === chave;
            return (
              <button
                key={chave}
                type="button"
                onClick={() => setQuarto(ativo ? null : chave)}
                className={cn(
                  "space-y-1 rounded-xl border bg-white p-3 text-left text-xs shadow-sm transition",
                  ativo ? "border-violet-500 ring-2 ring-violet-200" : "hover:border-violet-300",
                  e.block_kind && "bg-red-50",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-base font-black">
                    {unidade === "todas" ? `${l.property.slice(0, 3)} · ` : ""}
                    {l.room_number}
                  </span>
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 font-bold text-slate-700">
                    {e.assigned_task || "sem tarefa"}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1">
                  <Etiqueta>{valorTela("status", e.status)}</Etiqueta>
                  <Etiqueta>{valorTela("service_status", e.service_status)}</Etiqueta>
                  {e.is_dnd && (
                    <Etiqueta tom="violet">
                      <Moon className="mr-0.5 inline h-3 w-3" />
                      Não perturbe
                    </Etiqueta>
                  )}
                  {e.blink_troca && <Etiqueta tom="amber">Troca no check-out</Etiqueta>}
                  {e.has_eci && <Etiqueta tom="blue">ECI {e.eci_time ?? ""}</Etiqueta>}
                  {e.has_lco && <Etiqueta tom="blue">LCO {e.lco_time ?? ""}</Etiqueta>}
                  {e.block_kind && (
                    <Etiqueta tom="red">
                      {e.block_kind}
                      {e.block_reason ? `: ${e.block_reason}` : ""}
                    </Etiqueta>
                  )}
                </div>
                {e.assigned_camareira && (
                  <p>
                    Camareira: <b>{e.assigned_camareira}</b>
                  </p>
                )}
                {e.guest_name && (
                  <p>
                    Hóspede: {e.guest_name}
                    {e.pax ? ` · ${e.pax} pax` : ""}
                    {e.guest_checkout_date ? ` · sai ${e.guest_checkout_date}` : ""}
                  </p>
                )}
                {e.next_guest_name && (
                  <p className="text-blue-800">
                    Próximo: {e.next_guest_name}
                    {e.next_arrival_time ? ` · ${e.next_arrival_time}` : ""}
                  </p>
                )}
                {e.room_comment && <p className="italic text-slate-600">“{e.room_comment}”</p>}
                <p className="text-[10px] text-slate-400">
                  Última mudança: {horaSP(l.changed_at)} · {quemMudou(l)}
                </p>
              </button>
            );
          })}
        </div>
      )}

      <div className="rounded-xl border bg-white">
        <div className="flex items-center justify-between border-b p-2">
          <h2 className="text-sm font-bold">
            Mudanças do dia{quarto ? ` · quarto ${quarto.split("|")[1]}` : ""}
          </h2>
          {quarto && (
            <Button size="sm" variant="ghost" onClick={() => setQuarto(null)}>
              Ver todos os quartos
            </Button>
          )}
        </div>
        {!doDia.length ? (
          <p className="p-3 text-sm text-slate-500">Nenhuma mudança registrada.</p>
        ) : (
          <ul className="divide-y text-sm">
            {doDia.map((l) => (
              <li key={l.id} className="flex flex-wrap gap-x-3 gap-y-0.5 p-2">
                <span className="w-12 shrink-0 font-mono text-slate-500">
                  {horaSP(l.changed_at)}
                </span>
                <span className="w-16 shrink-0 font-bold">
                  {unidade === "todas" ? `${l.property.slice(0, 3)} ` : ""}
                  {l.room_number}
                </span>
                <span
                  className={cn(
                    "w-48 shrink-0 text-xs font-semibold",
                    l.origem === "sistema"
                      ? "text-slate-500"
                      : l.changed_by_papel === "camareira"
                        ? "text-amber-700"
                        : "text-blue-700",
                  )}
                >
                  {quemMudou(l)}
                </span>
                <span className="min-w-0 flex-1">
                  {l.changed_fields.includes("novo")
                    ? "Quarto entrou na tela"
                    : descreverMudanca(l).join(" · ")}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- Serviços do dia

function AbaServicos({ dia, unidade }: { dia: string; unidade: Unidade }) {
  const q = useQuery({
    queryKey: ["hist-cam-servicos", dia, unidade],
    queryFn: async () => {
      let sel = db
        .from("room_housekeeping_history")
        .select(
          "id, property, room_number, camareira_name, task_name, action_type, started_at, ended_at, created_at, comment",
        )
        .gte("created_at", limitesDiaSP(dia).inicio)
        .lte("created_at", limitesDiaSP(dia).fim)
        .order("created_at", { ascending: true })
        .limit(2000);
      if (unidade !== "todas") sel = sel.eq("property", unidade);
      const { data, error } = await sel;
      if (error) throw error;
      return (data ?? []) as Servico[];
    },
  });
  if (q.isLoading) return <Carregando />;
  if (q.error) return <Erro texto={(q.error as Error).message} />;
  const lista = q.data ?? [];
  if (!lista.length) return <Vazio texto="Nenhum serviço registrado nesse dia." />;
  return (
    <div className="overflow-x-auto rounded-xl border bg-white pt-0">
      <table className="w-full text-sm">
        <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
          <tr>
            <th className="p-2">Início</th>
            <th className="p-2">Fim</th>
            {unidade === "todas" && <th className="p-2">Unidade</th>}
            <th className="p-2">Quarto</th>
            <th className="p-2">Camareira</th>
            <th className="p-2">Tarefa</th>
            <th className="p-2">Tipo</th>
            <th className="p-2">Comentário</th>
          </tr>
        </thead>
        <tbody>
          {lista.map((s) => (
            <tr key={s.id} className="border-t align-top">
              <td className="p-2 font-mono">{s.started_at ? horaSP(s.started_at) : "—"}</td>
              <td className="p-2 font-mono">{s.ended_at ? horaSP(s.ended_at) : "—"}</td>
              {unidade === "todas" && <td className="p-2">{s.property}</td>}
              <td className="p-2 font-bold">{s.room_number}</td>
              <td className="p-2">{s.camareira_name}</td>
              <td className="p-2">{s.task_name}</td>
              <td className="p-2 text-xs">{s.action_type}</td>
              <td className="max-w-xs whitespace-pre-wrap p-2 text-xs">{s.comment || ""}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="border-t p-2 text-xs text-slate-500">{lista.length} registro(s)</p>
    </div>
  );
}

// ---------------------------------------------------------------- pedaços

function Etiqueta({
  children,
  tom = "slate",
}: {
  children: React.ReactNode;
  tom?: "slate" | "violet" | "amber" | "blue" | "red";
}) {
  const cores = {
    slate: "bg-slate-100 text-slate-700",
    violet: "bg-violet-100 text-violet-800",
    amber: "bg-amber-100 text-amber-800",
    blue: "bg-blue-100 text-blue-800",
    red: "bg-red-100 text-red-800",
  };
  return <span className={cn("rounded px-1.5 py-0.5 font-semibold", cores[tom])}>{children}</span>;
}

const Carregando = () => (
  <div className="flex items-center gap-2 p-6 text-sm text-slate-500">
    <Loader2 className="h-4 w-4 animate-spin" /> Carregando…
  </div>
);
const Vazio = ({ texto }: { texto: string }) => (
  <p className="rounded-xl border border-dashed bg-slate-50 p-6 text-center text-sm text-slate-500">
    {texto}
  </p>
);
const Erro = ({ texto }: { texto: string }) => (
  <p className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{texto}</p>
);
