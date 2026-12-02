import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useHistoricoDisciplinar, useNomesUsuarios, type HistoricoRow, type useDisciplinar } from "@/lib/disciplinar";

type Dados = NonNullable<ReturnType<typeof useDisciplinar>["data"]>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = supabase as any;

const ROTULO: Record<string, string> = {
  funcionario_id: "Funcionária",
  unidade: "Unidade",
  funcao: "Função",
  data_fato: "Data do fato",
  turno: "Turno",
  comunicado_id: "Comunicado",
  deveria: "Deveria",
  aconteceu: "Aconteceu",
  consequencia: "Consequência",
  provas: "Provas",
  anexos: "Anexos",
  medida: "Medida",
  dias_suspensao: "Dias de suspensão",
  suspensao_inicio: "Início da suspensão",
  retorno_em: "Retorno",
  entregue_em: "Entregue em",
  ciencia: "Assinatura",
  testemunha1: "Testemunha 1",
  testemunha2: "Testemunha 2",
  via_assinada_path: "Via assinada",
  cancelada: "Cancelada",
  motivo_cancelamento: "Motivo do cancelamento",
  titulo: "Título",
  texto: "Texto",
  vigencia_desde: "Vigência",
  cancelado: "Cancelado",
  assinado_em: "Assinado em",
  situacao: "Situação",
  testemunhas: "Testemunhas",
  anexo_path: "Anexo",
};
const TABELA: Record<string, string> = { disc_ocorrencias: "Ocorrência", disc_comunicados: "Comunicado", disc_ciencias: "Ciência" };
const IGNORAR = new Set(["updated_at", "created_at", "id", "criado_por", "registrado_por"]);

function valor(v: unknown): string {
  if (v === null || v === undefined || v === "") return "—";
  if (typeof v === "boolean") return v ? "sim" : "não";
  if (Array.isArray(v)) return `${v.length} item(ns)`;
  const s = String(v);
  return s.length > 120 ? `${s.slice(0, 120)}…` : s;
}

function mudancas(h: HistoricoRow): { campo: string; de: string; para: string }[] {
  if (!h.antes || !h.depois) return [];
  return Object.keys(h.depois)
    .filter((k) => !IGNORAR.has(k) && JSON.stringify(h.antes![k]) !== JSON.stringify(h.depois![k]))
    .map((k) => ({ campo: ROTULO[k] ?? k, de: valor(h.antes![k]), para: valor(h.depois![k]) }));
}

function quemQuando(h: HistoricoRow, nomes: Record<string, string> | undefined) {
  return `${new Date(h.em).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })} · ${h.por ? (nomes?.[h.por] ?? "gestor") : "sistema"}`;
}

function Linha({ h, nomes, titulo }: { h: HistoricoRow; nomes: Record<string, string> | undefined; titulo?: string }) {
  const lista = mudancas(h);
  return (
    <li className="space-y-1 p-2 text-sm">
      <p className="text-xs text-slate-500">
        {quemQuando(h, nomes)} · {h.acao === "insert" ? "criou" : "alterou"} {titulo ? `· ${titulo}` : ""}
      </p>
      {h.acao === "update" && !lista.length && <p className="text-xs text-slate-500">Sem mudança de conteúdo.</p>}
      {lista.map((m) => (
        <p key={m.campo} className="text-xs">
          <span className="font-semibold">{m.campo}:</span> <span className="text-rose-700 line-through">{m.de}</span> → <span className="text-emerald-700">{m.para}</span>
        </p>
      ))}
    </li>
  );
}

export function HistoricoDialog({ registroId, onClose }: { registroId: string; dados?: Dados; onClose: () => void }) {
  const q = useHistoricoDisciplinar(registroId);
  const nomes = useNomesUsuarios();
  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-h-[85vh] max-w-xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Histórico</DialogTitle>
          <DialogDescription>Cada alteração, com quem fez e quando. Nada aqui pode ser apagado.</DialogDescription>
        </DialogHeader>
        {q.isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
        <ul className="divide-y rounded-lg border">
          {(q.data ?? []).map((h) => (
            <Linha key={h.id} h={h} nomes={nomes.data} />
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  );
}

export function HistoricoGeral({ dados }: { dados: Dados }) {
  const nomes = useNomesUsuarios();
  const q = useQuery({
    queryKey: ["disciplinar_historico", "geral"],
    queryFn: async (): Promise<HistoricoRow[]> => {
      const { data, error } = await db.from("disc_historico").select("*").order("em", { ascending: false }).limit(200);
      if (error) throw new Error(error.message);
      return (data ?? []) as HistoricoRow[];
    },
  });
  const nomePessoa = (id: unknown) => dados.pessoas.find((p) => p.id === id)?.nome ?? "";
  function titulo(h: HistoricoRow): string {
    const d = (h.depois ?? {}) as Record<string, unknown>;
    if (h.tabela === "disc_comunicados") return `${TABELA[h.tabela]}: ${String(d.titulo ?? "")}`;
    return `${TABELA[h.tabela] ?? h.tabela}: ${nomePessoa(d.funcionario_id)}`;
  }
  return (
    <div className="space-y-2">
      <p className="text-xs text-slate-500">Últimas 200 alterações em comunicados, ciências e ocorrências.</p>
      {q.isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
      {q.error && <p className="text-sm text-rose-700">{(q.error as Error).message}</p>}
      <ul className="divide-y rounded-xl border bg-white">
        {(q.data ?? []).map((h) => (
          <Linha key={h.id} h={h} nomes={nomes.data} titulo={titulo(h)} />
        ))}
        {q.data && !q.data.length && <li className="p-4 text-center text-sm text-slate-500">Nada registrado ainda.</li>}
      </ul>
    </div>
  );
}
