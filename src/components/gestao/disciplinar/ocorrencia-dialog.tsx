import { useMemo, useState } from "react";
import { AlertTriangle, Loader2, Paperclip, Upload } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  abrirAnexo,
  dataBR,
  dataRetorno,
  enviarAnexo,
  hojeISO,
  sugerirMedida,
  useSalvarOcorrencia,
  type Ciencia,
  type Medida,
  type Ocorrencia,
  type UnidadeDisc,
  type useDisciplinar,
} from "@/lib/disciplinar";

type Dados = NonNullable<ReturnType<typeof useDisciplinar>["data"]>;

const sel = "h-9 w-full rounded-md border bg-white px-2 text-sm";

function amanha(): string {
  return dataRetorno(hojeISO(), 1);
}

export function OcorrenciaDialog({
  dados,
  ocorrencia,
  unidadePadrao,
  onClose,
  onImprimir,
}: {
  dados: Dados;
  ocorrencia: Ocorrencia | null;
  unidadePadrao: UnidadeDisc;
  onClose: () => void;
  onImprimir: (o: Ocorrencia) => void;
}) {
  const salvar = useSalvarOcorrencia();
  const o = ocorrencia;
  const [funcionarioId, setFuncionarioId] = useState(o?.funcionario_id ?? "");
  const [unidade, setUnidade] = useState<UnidadeDisc>(o?.unidade ?? unidadePadrao);
  const [funcao, setFuncao] = useState(o?.funcao ?? "");
  const [dataFato, setDataFato] = useState(o?.data_fato ?? hojeISO());
  const [turno, setTurno] = useState(o?.turno ?? "");
  const [comunicadoId, setComunicadoId] = useState(o?.comunicado_id ?? "");
  const [deveria, setDeveria] = useState(o?.deveria ?? "");
  const [aconteceu, setAconteceu] = useState(o?.aconteceu ?? "");
  const [consequencia, setConsequencia] = useState(o?.consequencia ?? "");
  const [provas, setProvas] = useState(o?.provas ?? "");
  const [anexos, setAnexos] = useState<string[]>(o?.anexos ?? []);
  const [medida, setMedida] = useState<Medida>(o?.medida ?? "registro");
  const [dias, setDias] = useState(String(o?.dias_suspensao ?? 1));
  const [inicio, setInicio] = useState(o?.suspensao_inicio ?? amanha());
  const [entregue, setEntregue] = useState(o?.entregue_em ?? "");
  const [ciencia, setCiencia] = useState<Ciencia>(o?.ciencia ?? "pendente");
  const [t1, setT1] = useState(o?.testemunha1 ?? "");
  const [t2, setT2] = useState(o?.testemunha2 ?? "");
  const [via, setVia] = useState(o?.via_assinada_path ?? "");
  const [cancelar, setCancelar] = useState(o?.cancelada ?? false);
  const [motivoCanc, setMotivoCanc] = useState(o?.motivo_cancelamento ?? "");
  const [enviando, setEnviando] = useState(false);

  const pessoa = dados.pessoas.find((p) => p.id === funcionarioId);
  const anteriores = useMemo(
    () => dados.ocorrencias.filter((x) => x.funcionario_id === funcionarioId && x.id !== o?.id && x.data_fato <= dataFato),
    [dados.ocorrencias, funcionarioId, o?.id, dataFato],
  );
  const sugestao = funcionarioId ? sugerirMedida(anteriores) : null;
  const comunicados = dados.comunicados.filter((c) => !c.cancelado && (c.unidade === "Ambas" || c.unidade === unidade || c.id === comunicadoId));
  const comunicado = dados.comunicados.find((c) => c.id === comunicadoId);
  const cienciaComunicado = dados.ciencias.find((c) => c.comunicado_id === comunicadoId && c.funcionario_id === funcionarioId);

  function escolherPessoa(id: string) {
    setFuncionarioId(id);
    const p = dados.pessoas.find((x) => x.id === id);
    if (p?.unidade) setUnidade(p.unidade);
    if (p?.funcao && !o) setFuncao(p.funcao);
    if (!o && id) {
      const s = sugerirMedida(dados.ocorrencias.filter((x) => x.funcionario_id === id));
      setMedida(s.medida);
      if (s.dias) setDias(String(s.dias));
    }
  }

  async function anexar(files: FileList | null, tipo: "prova" | "via") {
    if (!files?.length) return;
    setEnviando(true);
    try {
      for (const f of Array.from(files)) {
        const caminho = await enviarAnexo(`ocorrencias/${funcionarioId || "sem-pessoa"}`, f);
        if (tipo === "via") setVia(caminho);
        else setAnexos((a) => [...a, caminho]);
      }
      toast.success("Anexo guardado. Salve a ocorrência para gravar.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Falha ao enviar o anexo.");
    } finally {
      setEnviando(false);
    }
  }

  async function onSalvar(imprimirDepois: boolean) {
    if (!funcionarioId) return toast.error("Escolha a funcionária.");
    if (aconteceu.trim().length < 3 || deveria.trim().length < 3) return toast.error("Descreva o que deveria ter sido feito e o que aconteceu.");
    const nDias = Number(dias);
    if (medida === "suspensao" && (!Number.isInteger(nDias) || nDias < 1 || nDias > 30)) return toast.error("Suspensão: de 1 a 30 dias (art. 474 da CLT).");
    if (ciencia === "recusou_testemunhas" && (!t1.trim() || !t2.trim())) return toast.error("Recusa de assinatura precisa de duas testemunhas.");
    if (cancelar && !motivoCanc.trim()) return toast.error("Informe o motivo do cancelamento.");
    const row: Partial<Ocorrencia> = {
      ...(o ? { id: o.id } : {}),
      funcionario_id: funcionarioId,
      unidade,
      funcao: funcao.trim() || null,
      data_fato: dataFato,
      turno: turno.trim() || null,
      comunicado_id: comunicadoId || null,
      deveria: deveria.trim(),
      aconteceu: aconteceu.trim(),
      consequencia: consequencia.trim() || null,
      provas: provas.trim() || null,
      anexos,
      medida,
      dias_suspensao: medida === "suspensao" ? nDias : null,
      suspensao_inicio: medida === "suspensao" ? inicio : null,
      entregue_em: entregue || null,
      ciencia,
      testemunha1: t1.trim() || null,
      testemunha2: t2.trim() || null,
      via_assinada_path: via || null,
      cancelada: cancelar,
      motivo_cancelamento: cancelar ? motivoCanc.trim() : null,
    };
    try {
      const id = await salvar.mutateAsync(row);
      toast.success(o ? "Ocorrência atualizada (alteração guardada no histórico)." : "Ocorrência registrada.");
      if (imprimirDepois && medida !== "registro") {
        onImprimir({
          ...(o ?? ({} as Ocorrencia)),
          ...(row as Ocorrencia),
          id,
          retorno_em: medida === "suspensao" ? dataRetorno(inicio, nDias) : null,
          anexos,
        });
      }
      onClose();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não foi possível salvar.");
    }
  }

  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{o ? "Ocorrência" : "Nova ocorrência"}</DialogTitle>
          <DialogDescription>O que o app já sabe vem preenchido. Toda alteração fica no histórico; nada é apagado.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1 sm:col-span-2">
              <Label htmlFor="disc-pessoa">Funcionária</Label>
              <select id="disc-pessoa" className={sel} value={funcionarioId} onChange={(e) => escolherPessoa(e.target.value)}>
                <option value="">Escolha…</option>
                {dados.pessoas.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nome}
                    {p.unidade ? ` · ${p.unidade}` : ""}
                  </option>
                ))}
              </select>
              {pessoa && <p className="text-xs text-slate-500">CPF: {pessoa.cpf ?? "não cadastrado (preencha em Equipe para sair no documento)"}</p>}
            </div>
            <div className="space-y-1">
              <Label htmlFor="disc-unidade">Unidade</Label>
              <select id="disc-unidade" className={sel} value={unidade} onChange={(e) => setUnidade(e.target.value as UnidadeDisc)}>
                <option>Botafogo</option>
                <option>Ipanema</option>
              </select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="disc-funcao">Função</Label>
              <Input id="disc-funcao" value={funcao} onChange={(e) => setFuncao(e.target.value)} maxLength={80} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="disc-data">Data do fato</Label>
              <Input id="disc-data" type="date" value={dataFato} onChange={(e) => setDataFato(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="disc-turno">Turno / horário</Label>
              <Input id="disc-turno" value={turno} onChange={(e) => setTurno(e.target.value)} placeholder="Ex.: 07h às 15h" maxLength={60} />
            </div>
          </section>

          <section className="space-y-3">
            <div className="space-y-1">
              <Label htmlFor="disc-com">Regra descumprida (comunicado)</Label>
              <select id="disc-com" className={sel} value={comunicadoId} onChange={(e) => setComunicadoId(e.target.value)}>
                <option value="">Nenhum comunicado específico</option>
                {comunicados.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.titulo} ({dataBR(c.vigencia_desde)})
                  </option>
                ))}
              </select>
              {comunicado && funcionarioId && (
                <p className={`text-xs ${cienciaComunicado ? "text-emerald-700" : "font-semibold text-rose-700"}`}>
                  {cienciaComunicado
                    ? `Ciência assinada em ${dataBR(cienciaComunicado.assinado_em)}.`
                    : "Ela ainda não assinou este comunicado: registre a ciência na aba Comunicados antes de aplicar medida."}
                </p>
              )}
            </div>
            <div className="space-y-1">
              <Label htmlFor="disc-dev">O que deveria ter sido feito</Label>
              <Textarea id="disc-dev" rows={2} value={deveria} onChange={(e) => setDeveria(e.target.value)} maxLength={4000} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="disc-ac">O que aconteceu</Label>
              <Textarea id="disc-ac" rows={3} value={aconteceu} onChange={(e) => setAconteceu(e.target.value)} maxLength={4000} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="disc-cons">Consequência (hóspede, quarto, atraso)</Label>
              <Textarea id="disc-cons" rows={2} value={consequencia} onChange={(e) => setConsequencia(e.target.value)} maxLength={4000} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="disc-prov">Provas</Label>
              <Textarea id="disc-prov" rows={2} value={provas} onChange={(e) => setProvas(e.target.value)} maxLength={2000} placeholder="Ex.: print do grupo às 10h12, reserva no Cloudbeds" />
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border bg-white px-2.5 py-1.5 text-xs font-semibold">
                  {enviando ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                  Anexar prints / fotos
                  <input type="file" accept="image/*,application/pdf" multiple className="hidden" onChange={(e) => anexar(e.target.files, "prova")} />
                </label>
                {anexos.map((a, i) => (
                  <button key={a} type="button" className="inline-flex items-center gap-1 text-xs text-sky-700 underline" onClick={() => abrirAnexo(a).catch((e) => toast.error(e.message))}>
                    <Paperclip className="h-3 w-3" /> Anexo {i + 1}
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section className="space-y-3 rounded-xl border bg-slate-50 p-3">
            <p className="text-sm font-bold text-slate-900">Medida</p>
            {sugestao && (
              <div className={`flex gap-2 rounded-lg p-2 text-xs ${sugestao.justaCausa ? "bg-rose-50 text-rose-800" : "bg-sky-50 text-sky-900"}`}>
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>
                  Escala: {sugestao.texto}
                  {anteriores.length > 0 && ` Anteriores: ${anteriores.filter((a) => !a.cancelada).map((a) => `${dataBR(a.data_fato)} ${a.medida === "registro" ? "registro" : a.medida === "advertencia" ? "advertência" : `suspensão ${a.dias_suspensao}d`}`).join("; ")}.`}
                </span>
              </div>
            )}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="space-y-1">
                <Label htmlFor="disc-medida">Tipo</Label>
                <select id="disc-medida" className={sel} value={medida} onChange={(e) => setMedida(e.target.value as Medida)}>
                  <option value="registro">Só registro</option>
                  <option value="advertencia">Advertência</option>
                  <option value="suspensao">Suspensão</option>
                </select>
              </div>
              {medida === "suspensao" && (
                <>
                  <div className="space-y-1">
                    <Label htmlFor="disc-dias">Dias (1 a 30)</Label>
                    <Input id="disc-dias" type="number" min={1} max={30} value={dias} onChange={(e) => setDias(e.target.value)} />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="disc-ini">Início</Label>
                    <Input id="disc-ini" type="date" value={inicio} onChange={(e) => setInicio(e.target.value)} />
                  </div>
                  <p className="text-xs text-slate-600 sm:col-span-3">
                    Retorno em {Number(dias) >= 1 ? dataBR(dataRetorno(inicio, Number(dias))) : "—"}. Os dias são descontados do salário junto com o descanso semanal da semana: avise o contador.
                  </p>
                </>
              )}
            </div>
            {medida !== "registro" && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label htmlFor="disc-ent">Entregue em</Label>
                  <Input id="disc-ent" type="date" value={entregue} onChange={(e) => setEntregue(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="disc-cie">Assinatura da funcionária</Label>
                  <select id="disc-cie" className={sel} value={ciencia} onChange={(e) => setCiencia(e.target.value as Ciencia)}>
                    <option value="pendente">Falta assinar</option>
                    <option value="assinado">Assinou</option>
                    <option value="recusou_testemunhas">Recusou (2 testemunhas)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="disc-t1">Testemunha 1</Label>
                  <Input id="disc-t1" value={t1} onChange={(e) => setT1(e.target.value)} maxLength={160} />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="disc-t2">Testemunha 2</Label>
                  <Input id="disc-t2" value={t2} onChange={(e) => setT2(e.target.value)} maxLength={160} />
                </div>
                <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border bg-white px-2.5 py-1.5 text-xs font-semibold">
                    {enviando ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                    {via ? "Trocar foto da via assinada" : "Anexar foto da via assinada"}
                    <input type="file" accept="image/*,application/pdf" className="hidden" onChange={(e) => anexar(e.target.files, "via")} />
                  </label>
                  {via && (
                    <button type="button" className="text-xs text-sky-700 underline" onClick={() => abrirAnexo(via).catch((e) => toast.error(e.message))}>
                      Ver via assinada
                    </button>
                  )}
                </div>
              </div>
            )}
          </section>

          {o && (
            <section className="space-y-2 rounded-xl border border-rose-200 p-3">
              <label className="flex items-center gap-2 text-sm font-semibold text-rose-800">
                <input type="checkbox" checked={cancelar} onChange={(e) => setCancelar(e.target.checked)} />
                Cancelar esta ocorrência (continua no histórico)
              </label>
              {cancelar && <Textarea rows={2} value={motivoCanc} onChange={(e) => setMotivoCanc(e.target.value)} placeholder="Motivo do cancelamento" maxLength={1000} />}
            </section>
          )}

          <div className="flex flex-col gap-2 sm:flex-row">
            <Button className="flex-1" onClick={() => onSalvar(false)} disabled={salvar.isPending || enviando}>
              {salvar.isPending ? "Salvando…" : "Salvar"}
            </Button>
            {medida !== "registro" && (
              <Button className="flex-1" variant="secondary" onClick={() => onSalvar(true)} disabled={salvar.isPending || enviando}>
                Salvar e imprimir {medida === "advertencia" ? "advertência" : "suspensão"}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
