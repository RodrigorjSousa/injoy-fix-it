import { useState } from "react";
import { History, Loader2, Paperclip, Plus, Printer, Upload } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  abrirAnexo,
  dataBR,
  enviarAnexo,
  hojeISO,
  MODELO_COMUNICADO_RECEPCAO,
  useSalvarCiencia,
  useSalvarComunicado,
  type CienciaRow,
  type Comunicado,
  type Pessoa,
  type UnidadeDisc,
  type useDisciplinar,
} from "@/lib/disciplinar";
import { pdfComunicado } from "@/lib/disciplinar-pdf";

type Dados = NonNullable<ReturnType<typeof useDisciplinar>["data"]>;
const sel = "h-9 w-full rounded-md border bg-white px-2 text-sm";

/** Quem precisa assinar o comunicado: as pessoas da(s) unidade(s) dele. */
function pessoasDoComunicado(c: Comunicado, pessoas: Pessoa[]): Pessoa[] {
  return pessoas.filter((p) => p.unidade && (c.unidade === "Ambas" || p.unidade === c.unidade));
}

export function ComunicadosAba({
  dados,
  unidade,
  responsavel,
  onHistorico,
}: {
  dados: Dados;
  unidade: UnidadeDisc;
  responsavel: string;
  onHistorico: (id: string) => void;
}) {
  const [editar, setEditar] = useState<Comunicado | "novo" | null>(null);
  const [ciencia, setCiencia] = useState<{ c: Comunicado; p: Pessoa; atual?: CienciaRow } | null>(null);
  const lista = dados.comunicados.filter((c) => c.unidade === "Ambas" || c.unidade === unidade);

  return (
    <div className="space-y-3">
      <Button onClick={() => setEditar("novo")}>
        <Plus className="h-4 w-4" /> Novo comunicado
      </Button>
      {!lista.length && (
        <p className="rounded-lg border bg-white p-6 text-center text-sm text-slate-500">
          Nenhum comunicado em {unidade}. Comece pelo procedimento da recepção: "Novo comunicado" › "Usar modelo".
        </p>
      )}
      {lista.map((c) => {
        const alvo = pessoasDoComunicado(c, dados.pessoas);
        const assinaram = dados.ciencias.filter((x) => x.comunicado_id === c.id);
        return (
          <div key={c.id} className={cn("space-y-2 rounded-xl border bg-white p-3 shadow-sm", c.cancelado && "opacity-60")}>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-bold text-slate-900">{c.titulo}</p>
                <p className="text-xs text-slate-500">
                  {c.unidade === "Ambas" ? "Botafogo e Ipanema" : c.unidade} · vigência {dataBR(c.vigencia_desde)}
                  {c.cancelado ? " · cancelado" : ""}
                </p>
              </div>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-700">
                {assinaram.length} de {alvo.length} com ciência
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <Button size="sm" variant="outline" onClick={() => setEditar(c)}>
                Abrir / editar
              </Button>
              <Button size="sm" variant="outline" onClick={() => pdfComunicado(c, alvo, responsavel)}>
                <Printer className="h-3.5 w-3.5" /> Imprimir com lista de ciência
              </Button>
              <Button size="sm" variant="ghost" onClick={() => onHistorico(c.id)}>
                <History className="h-3.5 w-3.5" /> Histórico
              </Button>
            </div>
            <ul className="divide-y rounded-lg border">
              {alvo.map((p) => {
                const atual = assinaram.find((x) => x.funcionario_id === p.id);
                return (
                  <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 p-2 text-sm">
                    <span>
                      {p.nome} <span className="text-xs text-slate-500">· {p.funcao ?? ""}</span>
                    </span>
                    <span className="flex items-center gap-2">
                      {atual ? (
                        <span className="text-xs font-semibold text-emerald-700">
                          {atual.situacao === "assinado" ? "Assinou" : "Recusou (testemunhas)"} em {dataBR(atual.assinado_em)}
                        </span>
                      ) : (
                        <span className="text-xs font-semibold text-rose-700">Falta assinar</span>
                      )}
                      {atual?.anexo_path && (
                        <button type="button" className="text-sky-700" onClick={() => abrirAnexo(atual.anexo_path!).catch((e) => toast.error(e.message))} aria-label="Ver via assinada">
                          <Paperclip className="h-3.5 w-3.5" />
                        </button>
                      )}
                      <Button size="sm" variant="outline" className="h-7" onClick={() => setCiencia({ c, p, atual })}>
                        {atual ? "Editar" : "Registrar ciência"}
                      </Button>
                    </span>
                  </li>
                );
              })}
              {!alvo.length && <li className="p-2 text-xs text-slate-500">Ninguém cadastrado na escala desta unidade.</li>}
            </ul>
          </div>
        );
      })}

      {editar && <ComunicadoDialog comunicado={editar === "novo" ? null : editar} unidade={unidade} onClose={() => setEditar(null)} />}
      {ciencia && <CienciaDialog {...ciencia} onClose={() => setCiencia(null)} />}
    </div>
  );
}

function ComunicadoDialog({ comunicado, unidade, onClose }: { comunicado: Comunicado | null; unidade: UnidadeDisc; onClose: () => void }) {
  const salvar = useSalvarComunicado();
  const c = comunicado;
  const [titulo, setTitulo] = useState(c?.titulo ?? "");
  const [texto, setTexto] = useState(c?.texto ?? "");
  const [unid, setUnid] = useState<Comunicado["unidade"]>(c?.unidade ?? unidade);
  const [vig, setVig] = useState(c?.vigencia_desde ?? hojeISO());
  const [cancelado, setCancelado] = useState(c?.cancelado ?? false);

  async function onSalvar() {
    if (titulo.trim().length < 3 || texto.trim().length < 10) return toast.error("Preencha o título e o texto.");
    try {
      await salvar.mutateAsync({ ...(c ? { id: c.id } : {}), titulo: titulo.trim(), texto: texto.trim(), unidade: unid, vigencia_desde: vig, cancelado });
      toast.success(c ? "Comunicado atualizado (versão anterior guardada no histórico)." : "Comunicado criado.");
      onClose();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não foi possível salvar.");
    }
  }

  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{c ? "Comunicado" : "Novo comunicado"}</DialogTitle>
          <DialogDescription>Regra ou procedimento que a equipe assina. Escreva títulos de bloco em MAIÚSCULAS para sair em negrito no PDF.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          {!c && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setTitulo(MODELO_COMUNICADO_RECEPCAO.titulo);
                setTexto(MODELO_COMUNICADO_RECEPCAO.texto);
              }}
            >
              Usar modelo: comunicação Recepção → Camareiras
            </Button>
          )}
          <div className="space-y-1">
            <Label htmlFor="com-tit">Título</Label>
            <Input id="com-tit" value={titulo} onChange={(e) => setTitulo(e.target.value)} maxLength={160} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="com-un">Unidade</Label>
              <select id="com-un" className={sel} value={unid} onChange={(e) => setUnid(e.target.value as Comunicado["unidade"])}>
                <option value="Botafogo">Botafogo</option>
                <option value="Ipanema">Ipanema</option>
                <option value="Ambas">As duas</option>
              </select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="com-vig">Vigência a partir de</Label>
              <Input id="com-vig" type="date" value={vig} onChange={(e) => setVig(e.target.value)} />
            </div>
          </div>
          <div className="space-y-1">
            <Label htmlFor="com-txt">Texto</Label>
            <Textarea id="com-txt" rows={16} value={texto} onChange={(e) => setTexto(e.target.value)} maxLength={20000} className="font-mono text-xs" />
            <p className="text-xs text-slate-500">Confira horários e prazos (ex.: "até as 09h", "15 minutos") antes de imprimir.</p>
          </div>
          {c && (
            <label className="flex items-center gap-2 text-sm text-rose-800">
              <input type="checkbox" checked={cancelado} onChange={(e) => setCancelado(e.target.checked)} />
              Cancelar este comunicado (continua no histórico)
            </label>
          )}
          <Button className="w-full" onClick={onSalvar} disabled={salvar.isPending}>
            {salvar.isPending ? "Salvando…" : "Salvar comunicado"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function CienciaDialog({ c, p, atual, onClose }: { c: Comunicado; p: Pessoa; atual?: CienciaRow; onClose: () => void }) {
  const salvar = useSalvarCiencia();
  const [data, setData] = useState(atual?.assinado_em ?? hojeISO());
  const [situacao, setSituacao] = useState<CienciaRow["situacao"]>(atual?.situacao ?? "assinado");
  const [testemunhas, setTestemunhas] = useState(atual?.testemunhas ?? "");
  const [anexo, setAnexo] = useState(atual?.anexo_path ?? "");
  const [enviando, setEnviando] = useState(false);

  async function anexar(f: File | undefined) {
    if (!f) return;
    setEnviando(true);
    try {
      setAnexo(await enviarAnexo(`comunicados/${c.id}`, f));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Falha ao enviar.");
    } finally {
      setEnviando(false);
    }
  }

  async function onSalvar() {
    if (situacao === "recusou_testemunhas" && !testemunhas.trim()) return toast.error("Informe o nome das duas testemunhas.");
    try {
      await salvar.mutateAsync({
        ...(atual ? { id: atual.id } : {}),
        comunicado_id: c.id,
        funcionario_id: p.id,
        assinado_em: data,
        situacao,
        testemunhas: testemunhas.trim() || null,
        anexo_path: anexo || null,
      });
      toast.success("Ciência registrada.");
      onClose();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não foi possível salvar.");
    }
  }

  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Ciência · {p.nome}</DialogTitle>
          <DialogDescription>{c.titulo}</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1">
            <Label htmlFor="cie-data">Data da assinatura</Label>
            <Input id="cie-data" type="date" value={data} onChange={(e) => setData(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="cie-sit">Situação</Label>
            <select id="cie-sit" className={sel} value={situacao} onChange={(e) => setSituacao(e.target.value as CienciaRow["situacao"])}>
              <option value="assinado">Assinou</option>
              <option value="recusou_testemunhas">Recusou (2 testemunhas)</option>
            </select>
          </div>
          {situacao === "recusou_testemunhas" && (
            <div className="space-y-1">
              <Label htmlFor="cie-test">Testemunhas</Label>
              <Input id="cie-test" value={testemunhas} onChange={(e) => setTestemunhas(e.target.value)} placeholder="Nome 1 e nome 2" maxLength={300} />
            </div>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border bg-white px-2.5 py-1.5 text-xs font-semibold">
              {enviando ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
              {anexo ? "Trocar foto da folha assinada" : "Anexar foto da folha assinada"}
              <input type="file" accept="image/*,application/pdf" className="hidden" onChange={(e) => anexar(e.target.files?.[0])} />
            </label>
            {anexo && (
              <button type="button" className="text-xs text-sky-700 underline" onClick={() => abrirAnexo(anexo).catch((e) => toast.error(e.message))}>
                Ver anexo
              </button>
            )}
          </div>
          <Button className="w-full" onClick={onSalvar} disabled={salvar.isPending || enviando}>
            Salvar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
