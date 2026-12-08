// "Meus adiantamentos": o trabalhador vê o que já recebeu adiantado, o que ainda será descontado
// e assina o recibo no próprio login (assinatura desenhada na tela).
import { useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FileText, HandCoins, Loader2, PenLine } from "lucide-react";
import { toast } from "sonner";
import { AssinaturaPad, type AssinaturaPadHandle } from "@/components/assinatura-pad";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { reciboPdf } from "@/lib/adiantamento-recibo";
import {
  aguardandoAssinatura, assinarAdiantamento, carregarMeusAdiantamentos, grupoDoAdiantamento, mesBR,
  recibosUnicos, resumoDoTrabalhador, somaAdiantamentos, valorPorExtenso, STATUS_ADIANTAMENTO, type Adiantamento,
} from "@/lib/adiantamentos";
import { currency, dateBR, FORMAS } from "@/lib/financeiro";
import { todaySP } from "@/lib/tz";

export function useMeusAdiantamentos() {
  return useQuery({ queryKey: ["meus-adiantamentos"], queryFn: carregarMeusAdiantamentos, staleTime: 30_000 });
}

/** Aviso curto (Início / Painel) quando há recibo esperando a assinatura. */
export function AdiantamentosAviso({ dark = false }: { dark?: boolean }) {
  const q = useMeusAdiantamentos();
  const pend = recibosUnicos(q.data ?? []).filter(aguardandoAssinatura);
  if (!pend.length) return null;
  return (
    <Link to="/meus-adiantamentos" className={"flex items-center gap-3 rounded-lg border p-3 text-sm font-semibold " + (dark ? "border-amber-400/40 bg-amber-400/10 text-amber-200" : "border-amber-300 bg-amber-50 text-amber-900")}>
      <PenLine className="h-5 w-5 shrink-0" />
      <span>Você tem {pend.length} recibo(s) de adiantamento para assinar. Toque para assinar.</span>
    </Link>
  );
}

export function MeusAdiantamentos() {
  const q = useMeusAdiantamentos();
  const [assinando, setAssinando] = useState<Adiantamento | null>(null);
  const todos = q.data ?? [];
  const mes = todaySP().slice(0, 7);
  const r = resumoDoTrabalhador(todos, mes);
  const recibos = recibosUnicos(todos);
  return (
    <div className="space-y-5">
      <header>
        <Badge variant="secondary" className="mb-2"><HandCoins className="mr-1 h-3 w-3" />Equipe</Badge>
        <h1 className="text-2xl font-bold">Meus adiantamentos</h1>
        <p className="text-sm text-muted-foreground">Valores que você recebeu adiantado e os recibos para assinar.</p>
      </header>
      <div className="grid gap-2 sm:grid-cols-3">
        <Card className="p-4"><p className="text-xs font-semibold uppercase text-muted-foreground">Adiantado em {mesBR(mes)}</p><p className="text-2xl font-black">{currency.format(r.adiantadoNoMes)}</p></Card>
        <Card className="p-4"><p className="text-xs font-semibold uppercase text-muted-foreground">A descontar</p><p className="text-2xl font-black text-amber-700">{currency.format(r.aDescontar)}</p><p className="text-[11px] text-muted-foreground">Sai do seu próximo pagamento.</p></Card>
        <Card className="p-4"><p className="text-xs font-semibold uppercase text-muted-foreground">Já descontado</p><p className="text-2xl font-black text-emerald-700">{currency.format(r.jaDescontado)}</p></Card>
      </div>
      {q.isLoading ? <p>Carregando…</p> : !recibos.length ? (
        <Card className="p-6 text-center text-sm text-muted-foreground">Você não tem adiantamentos registrados.</Card>
      ) : (
        <ul className="space-y-2">
          {recibos.map((a) => {
            const grupo = grupoDoAdiantamento(a, todos);
            const total = somaAdiantamentos(grupo);
            const pend = aguardandoAssinatura(a);
            return (
              <li key={a.grupo_id ?? a.id}>
                <Card className="flex flex-wrap items-center gap-3 p-4">
                  <div className="min-w-0 flex-1">
                    <p className="font-bold">{currency.format(total)} <span className="text-sm font-normal text-muted-foreground">· {dateBR(a.data_adiantamento)} · {FORMAS[a.forma_pagamento] ?? a.forma_pagamento}</span></p>
                    <p className="text-xs text-muted-foreground">
                      {a.unidade}{(a.parcelas ?? 1) > 1 ? ` · em ${a.parcelas} parcelas` : ""} · {grupo.every((g) => g.status === "descontado") ? "Descontado" : grupo.some((g) => g.status === "aberto") ? STATUS_ADIANTAMENTO.aberto : STATUS_ADIANTAMENTO[a.status]}
                    </p>
                    {a.observacoes && <p className="text-xs text-muted-foreground">{a.observacoes}</p>}
                  </div>
                  {pend ? (
                    <Button onClick={() => setAssinando(a)}><PenLine className="mr-2 h-4 w-4" />Assinar recibo</Button>
                  ) : (
                    <div className="flex items-center gap-2">
                      {a.assinado_em && <Badge className="bg-sky-100 text-sky-800 hover:bg-sky-100">Assinado em {dateBR(a.assinado_em.slice(0, 10))}</Badge>}
                      <Button variant="outline" size="sm" onClick={() => reciboPdf(a, grupo)}><FileText className="mr-1 h-4 w-4" />Recibo</Button>
                    </div>
                  )}
                </Card>
              </li>
            );
          })}
        </ul>
      )}
      <AssinarDialog adiantamento={assinando} todos={todos} onClose={() => setAssinando(null)} />
    </div>
  );
}

function AssinarDialog({ adiantamento: a, todos, onClose }: { adiantamento: Adiantamento | null; todos: Adiantamento[]; onClose: () => void }) {
  const pad = useRef<AssinaturaPadHandle>(null);
  const [tem, setTem] = useState(false);
  const qc = useQueryClient();
  const assinar = useMutation({
    mutationFn: async () => {
      const png = pad.current?.png();
      if (!a || !png) throw new Error("Faça a assinatura no quadro antes de confirmar.");
      return assinarAdiantamento(a.id, png);
    },
    onSuccess: () => {
      toast.success("Recibo assinado. Obrigado!");
      void qc.invalidateQueries({ queryKey: ["meus-adiantamentos"] });
      void qc.invalidateQueries({ queryKey: ["fin_adiantamentos"] });
      onClose();
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const grupo = a ? grupoDoAdiantamento(a, todos) : [];
  const total = somaAdiantamentos(grupo);
  const parcelas = Math.max(a?.parcelas ?? 1, 1);
  return (
    <Dialog open={!!a} onOpenChange={(v) => { if (!v) { setTem(false); onClose(); } }}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Recibo de adiantamento</DialogTitle>
          <DialogDescription>Leia e assine abaixo.</DialogDescription>
        </DialogHeader>
        {a && (
          <p className="rounded-md bg-muted/50 p-3 text-sm leading-relaxed">
            Eu, <b>{a.pessoa_nome}</b>, declaro que recebi de IN.JOY Hostel Design Pousada (unidade {a.unidade}) a quantia de{" "}
            <b>{currency.format(total)}</b> ({valorPorExtenso(total)}), em {dateBR(a.data_adiantamento)}, por {FORMAS[a.forma_pagamento] ?? a.forma_pagamento}, a título de ADIANTAMENTO, e autorizo que este valor seja descontado do meu pagamento (salário ou plantões)
            {parcelas > 1 ? `, em ${parcelas} parcelas mensais.` : "."}
          </p>
        )}
        {a && <AssinaturaPad ref={pad} onChange={setTem} />}
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button disabled={!tem || assinar.isPending} onClick={() => assinar.mutate()}>
            {assinar.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <PenLine className="mr-2 h-4 w-4" />}Confirmar assinatura
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
