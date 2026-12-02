import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowLeft, Gavel, History, Loader2, Paperclip, Plus, Printer } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { useMe } from "@/lib/store";
import { useUnidade } from "@/lib/unidade-context";
import { cn } from "@/lib/utils";
import { abrirAnexo, dataBR, MEDIDA_TEXTO, CIENCIA_TEXTO, useDisciplinar, type Ocorrencia } from "@/lib/disciplinar";
import { pdfAdvertencia, pdfOcorrencia, pdfSuspensao } from "@/lib/disciplinar-pdf";
import { OcorrenciaDialog } from "@/components/gestao/disciplinar/ocorrencia-dialog";
import { ComunicadosAba } from "@/components/gestao/disciplinar/comunicados-aba";
import { HistoricoDialog, HistoricoGeral } from "@/components/gestao/disciplinar/historico";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/gestor/disciplinar")({
  component: DisciplinarPage,
});

const COR_MEDIDA: Record<string, string> = {
  registro: "bg-slate-100 text-slate-700",
  advertencia: "bg-amber-100 text-amber-800",
  suspensao: "bg-rose-100 text-rose-800",
};

function DisciplinarPage() {
  const q = useDisciplinar();
  const { unidade } = useUnidade();
  const me = useMe();
  const responsavel = me.data?.funcionario?.nome ?? "";
  const [filtroPessoa, setFiltroPessoa] = useState("");
  const [todasUnidades, setTodasUnidades] = useState(false);
  const [editar, setEditar] = useState<Ocorrencia | "nova" | null>(null);
  const [historico, setHistorico] = useState<string | null>(null);

  const lista = useMemo(() => {
    const d = q.data;
    if (!d) return [];
    return d.ocorrencias.filter((o) => (todasUnidades || o.unidade === unidade) && (!filtroPessoa || o.funcionario_id === filtroPessoa));
  }, [q.data, unidade, todasUnidades, filtroPessoa]);

  function dadosDe(o: Ocorrencia) {
    const d = q.data!;
    const comunicado = d.comunicados.find((c) => c.id === o.comunicado_id);
    const ciencia = d.ciencias.find((c) => c.comunicado_id === o.comunicado_id && c.funcionario_id === o.funcionario_id);
    return {
      o,
      pessoa: d.pessoas.find((p) => p.id === o.funcionario_id),
      comunicado,
      cienciaEm: ciencia?.assinado_em ?? null,
      anteriores: d.ocorrencias.filter((x) => x.funcionario_id === o.funcionario_id && x.id !== o.id && x.data_fato <= o.data_fato),
      responsavel,
    };
  }

  function imprimir(o: Ocorrencia, tipo: "medida" | "registro") {
    try {
      const dados = dadosDe(o);
      if (tipo === "registro" || o.medida === "registro") pdfOcorrencia(dados);
      else if (o.medida === "advertencia") pdfAdvertencia(dados);
      else pdfSuspensao(dados);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não foi possível gerar o PDF.");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link to="/gestor" className="grid h-9 w-9 place-items-center rounded-lg border bg-white" aria-label="Voltar">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h2 className="flex items-center gap-2 text-xl font-black text-slate-900">
              <Gavel className="h-5 w-5" /> Medidas disciplinares
            </h2>
            <p className="text-xs text-slate-500">Comunicados assinados, ocorrências, advertências e suspensões, com histórico de toda alteração.</p>
          </div>
        </div>
      </div>

      {q.isLoading && <Loader2 className="h-5 w-5 animate-spin text-slate-400" />}
      {q.error && <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-800">{(q.error as Error).message}</p>}

      {q.data && (
        <Tabs defaultValue="ocorrencias">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="ocorrencias">Ocorrências</TabsTrigger>
            <TabsTrigger value="comunicados">Comunicados</TabsTrigger>
            <TabsTrigger value="historico">Histórico</TabsTrigger>
          </TabsList>

          <TabsContent value="ocorrencias" className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Button onClick={() => setEditar("nova")}>
                <Plus className="h-4 w-4" /> Nova ocorrência
              </Button>
              <select
                className="h-9 rounded-md border bg-white px-2 text-sm"
                value={filtroPessoa}
                onChange={(e) => setFiltroPessoa(e.target.value)}
                aria-label="Filtrar por funcionária"
              >
                <option value="">Todas as funcionárias</option>
                {q.data.pessoas.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nome}
                  </option>
                ))}
              </select>
              <label className="flex items-center gap-1.5 text-sm text-slate-600">
                <input type="checkbox" checked={todasUnidades} onChange={(e) => setTodasUnidades(e.target.checked)} />
                Ver as duas unidades
              </label>
            </div>

            {!lista.length && <p className="rounded-lg border bg-white p-6 text-center text-sm text-slate-500">Nenhuma ocorrência em {todasUnidades ? "nenhuma unidade" : unidade}.</p>}

            <ul className="space-y-2">
              {lista.map((o) => {
                const p = q.data.pessoas.find((x) => x.id === o.funcionario_id);
                return (
                  <li key={o.id} className={cn("rounded-xl border bg-white p-3 shadow-sm", o.cancelada && "opacity-60")}>
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="font-bold text-slate-900">
                          {p?.nome ?? "—"} <span className="font-normal text-slate-500">· {o.funcao ?? p?.funcao ?? ""} · {o.unidade}</span>
                        </p>
                        <p className="text-xs text-slate-500">
                          Fato em {dataBR(o.data_fato)}
                          {o.turno ? ` · ${o.turno}` : ""}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        <span className={cn("rounded-full px-2 py-0.5 text-xs font-bold", COR_MEDIDA[o.medida])}>
                          {MEDIDA_TEXTO[o.medida]}
                          {o.medida === "suspensao" ? ` · ${o.dias_suspensao} dia(s)` : ""}
                        </span>
                        {o.medida !== "registro" && (
                          <span className={cn("rounded-full px-2 py-0.5 text-xs font-bold", o.ciencia === "pendente" ? "bg-rose-50 text-rose-700 ring-1 ring-rose-200" : "bg-emerald-100 text-emerald-800")}>
                            {CIENCIA_TEXTO[o.ciencia]}
                          </span>
                        )}
                        {o.cancelada && <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-bold text-slate-700">Cancelada</span>}
                      </div>
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-sm text-slate-700">{o.aconteceu}</p>
                    {o.medida === "suspensao" && (
                      <p className="mt-1 text-xs text-slate-500">
                        De {dataBR(o.suspensao_inicio)}, retorno em {dataBR(o.retorno_em)}
                      </p>
                    )}
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <Button size="sm" variant="outline" onClick={() => setEditar(o)}>
                        Abrir / editar
                      </Button>
                      {o.medida !== "registro" && (
                        <Button size="sm" variant="outline" onClick={() => imprimir(o, "medida")}>
                          <Printer className="h-3.5 w-3.5" /> {MEDIDA_TEXTO[o.medida]}
                        </Button>
                      )}
                      <Button size="sm" variant="outline" onClick={() => imprimir(o, "registro")}>
                        <Printer className="h-3.5 w-3.5" /> Registro
                      </Button>
                      {o.via_assinada_path && (
                        <Button size="sm" variant="outline" onClick={() => abrirAnexo(o.via_assinada_path!).catch((e) => toast.error(e.message))}>
                          <Paperclip className="h-3.5 w-3.5" /> Via assinada
                        </Button>
                      )}
                      <Button size="sm" variant="ghost" onClick={() => setHistorico(o.id)}>
                        <History className="h-3.5 w-3.5" /> Histórico
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </TabsContent>

          <TabsContent value="comunicados">
            <ComunicadosAba dados={q.data} unidade={unidade} responsavel={responsavel} onHistorico={setHistorico} />
          </TabsContent>

          <TabsContent value="historico">
            <HistoricoGeral dados={q.data} />
          </TabsContent>
        </Tabs>
      )}

      {editar && q.data && (
        <OcorrenciaDialog
          dados={q.data}
          ocorrencia={editar === "nova" ? null : editar}
          unidadePadrao={unidade}
          onClose={() => setEditar(null)}
          onImprimir={(o) => imprimir(o, "medida")}
        />
      )}
      {historico && <HistoricoDialog registroId={historico} dados={q.data} onClose={() => setHistorico(null)} />}
    </div>
  );
}
