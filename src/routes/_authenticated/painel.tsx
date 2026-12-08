import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { AlertTriangle, ChevronRight, MapPin, User2, Clock, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  CATEGORIAS,
  UNIDADES,
  useChamados,
  useExcluirChamado,
  useFuncionarios,
  useMe,
  type Categoria,
  type Status,
  type Unidade,
  type Chamado,
} from "@/lib/store";
import { cn } from "@/lib/utils";
import { EmptyState, ErrorState, LoadingState, friendlyError } from "@/components/ui/data-state";
import { MinhaEscalaCard } from "@/components/escala/minha-escala-card";
import { AdiantamentosAviso } from "@/components/adiantamentos/meus-adiantamentos";
import { AREA_COMUM, QUARTOS_POR_UNIDADE, filtrarChamadosPainel } from "@/lib/chamados-quarto";
import { dataHoraBR, duracaoChamado } from "@/lib/chamado-tempo";
import { PRAZO_DIAS, situacaoPrazo, textoAtrasoChamado } from "@/lib/chamado-prazo";

export const Route = createFileRoute("/_authenticated/painel")({
  validateSearch: (s: Record<string, unknown>) =>
    ({
      categoria: typeof s.categoria === "string" ? (s.categoria as string) : undefined,
      tipo: typeof s.tipo === "string" ? (s.tipo as string) : undefined,
    }) as { categoria?: string; tipo?: string },
  component: Painel,
});

const COLUNAS: { status: Status; label: string; tone: string }[] = [
  { status: "Aberto", label: "A Fazer", tone: "bg-destructive/10 text-destructive border-destructive/30" },
  { status: "Em Andamento", label: "Fazendo", tone: "bg-warning/15 text-warning-foreground border-warning/40" },
  { status: "Concluído", label: "Feito", tone: "bg-success/15 text-success border-success/30" },
];

function isUrgente(c: Chamado) {
  return /^\[URGENTE\]/i.test(c.descricao.trim()) || /urgente|emerg[êe]ncia|bloqueia|sem refriger/i.test(c.descricao);
}

function Painel() {
  const search = Route.useSearch();
  const { data: me } = useMe();
  const { data: chamados = [], isLoading, error, refetch, isFetching } = useChamados();
  const { data: funcionarios = [] } = useFuncionarios();
  const excluir = useExcluirChamado();
  const [unidade, setUnidade] = useState<Unidade | "todas">("todas");
  const [categoria, setCategoria] = useState<Categoria | "todas">(
    (CATEGORIAS as string[]).includes(search.categoria ?? "")
      ? (search.categoria as Categoria)
      : "todas",
  );

  const [quarto, setQuarto] = useState<string | null>(null);
  const quartosDaUnidade = unidade === "todas" ? [] : QUARTOS_POR_UNIDADE[unidade] ?? [];

  const filtrados = useMemo(
    () =>
      filtrarChamadosPainel(
        chamados,
        { unidade, categoria, quarto, soUrgentes: search.tipo === "emergencia" },
        isUrgente,
      ).filter((c) => search.tipo !== "atrasados" || situacaoPrazo(c).atrasado),
    [chamados, unidade, categoria, quarto, search.tipo],
  );

  const nomePor = (id: string | null) => funcionarios.find((f) => f.id === id)?.nome ?? "—";

  const handleDelete = (id: string) => {
    excluir.mutate(id, {
      onSuccess: () => toast.success("Chamado excluído"),
      onError: (e) => toast.error(e.message),
    });
  };


  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Badge variant="secondary" className="mb-3 rounded-full">
            {me?.isGestor ? "Painel de chamados" : "Meus chamados"}
          </Badge>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            {me?.isGestor ? "Operação" : `Olá, ${me?.funcionario?.nome ?? "técnico"}`}
          </h1>
          <p className="text-muted-foreground mt-1">
            {isLoading
              ? "Carregando..."
              : quarto
                ? `${filtrados.length} chamado(s) aberto(s) · ${quarto === AREA_COMUM ? AREA_COMUM : `Quarto ${quarto}`} · ${unidade}`
                : `${filtrados.length} chamados visíveis`}
          </p>
        </div>
      </header>

      {search.tipo === "atrasados" && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-2 text-sm">
          <span className="font-semibold text-destructive">
            Mostrando só os chamados abertos há mais de {PRAZO_DIAS} dias
          </span>
          <Link to="/painel" className="text-xs font-semibold text-primary">Ver todos</Link>
        </div>
      )}

      {!me?.isGestor && !me?.isAdmin && <><AdiantamentosAviso /><MinhaEscalaCard recolhivel /></>}

      {error ? (
        <ErrorState
          title="Não foi possível carregar os chamados"
          description={friendlyError(error)}
          onRetry={() => refetch()}
          retrying={isFetching}
        />
      ) : isLoading ? (
        <LoadingState label="Carregando chamados..." />
      ) : (
      <Tabs defaultValue="kanban" className="w-full">
        <div className="flex flex-wrap items-center gap-2">
          <TabsList>
            <TabsTrigger value="kanban">Kanban</TabsTrigger>
            <TabsTrigger value="lista">Lista</TabsTrigger>
          </TabsList>
          <Select
            value={unidade}
            onValueChange={(v) => {
              setUnidade(v as Unidade | "todas");
              setQuarto(null);
            }}
          >
            <SelectTrigger className="w-[160px] bg-card"><SelectValue placeholder="Unidade" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="todas">Todas unidades</SelectItem>
              {UNIDADES.map((u) => <SelectItem key={u} value={u}>{u}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select
            value={quarto ?? "todos"}
            onValueChange={(v) => setQuarto(v === "todos" ? null : v)}
            disabled={unidade === "todas"}
          >
            <SelectTrigger
              className="w-[150px] bg-card"
              aria-label="Quartos"
              title={unidade === "todas" ? "Escolha a unidade primeiro" : "Chamados abertos do quarto"}
            >
              <SelectValue placeholder="Quartos" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">{unidade === "todas" ? "Quartos" : "Todos os quartos"}</SelectItem>
              {quartosDaUnidade.map((q) => (
                <SelectItem key={q} value={q}>{q === AREA_COMUM ? AREA_COMUM : `Quarto ${q}`}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={categoria} onValueChange={(v) => setCategoria(v as Categoria | "todas")}>
            <SelectTrigger className="w-[180px] bg-card"><SelectValue placeholder="Categoria" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="todas">Todas categorias</SelectItem>
              {CATEGORIAS.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
          {unidade === "todas" && (
            <span className="text-xs text-muted-foreground">Para ver por quarto, escolha a unidade.</span>
          )}
        </div>

        <TabsContent value="kanban" className="mt-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {COLUNAS.map((col) => {
              const itens = filtrados.filter((c) => c.status === col.status);
              return (
                <div key={col.status} className="rounded-2xl bg-muted/40 p-3 min-h-[200px]">
                  <div className="flex items-center justify-between px-2 pb-3">
                    <div className="flex items-center gap-2">
                      <span className={cn("px-2.5 py-0.5 rounded-full text-xs font-semibold border", col.tone)}>
                        {col.label}
                      </span>
                    </div>
                    <span className="text-xs text-muted-foreground font-medium">{itens.length}</span>
                  </div>
                  <div className="space-y-2">
                    {itens.length === 0 && (
                      <div className="text-xs text-muted-foreground px-2 py-6 text-center">Vazio</div>
                    )}
                    {itens.map((c) => (
                      <ChamadoCard
                        key={c.id}
                        c={c}
                        responsavel={nomePor(c.responsavelId)}
                        canDelete={!!me?.isGestor}
                        onDelete={handleDelete}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="lista" className="mt-4">
          <Card className="divide-y divide-border overflow-hidden p-0">
            {filtrados.length === 0 && (
              <div className="p-8 text-center text-sm text-muted-foreground">Nenhum chamado encontrado</div>
            )}
            {filtrados.map((c) => (
              <div key={c.id} className="flex items-center gap-2 p-2 sm:p-3 hover:bg-muted/40 transition-colors">
                <Link
                  to="/chamados/$id"
                  params={{ id: c.id }}
                  className="flex items-center gap-4 flex-1 min-w-0 p-2"
                >
                  <StatusDot status={c.status} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <MapPin className="h-3 w-3" />{c.unidade}
                      <span>·</span>
                      <span>{c.categoria}</span>
                    </div>
                    <div className="font-medium truncate">{c.descricao}</div>
                    <div className="text-xs text-muted-foreground mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5">
                      <span className="flex items-center gap-1"><User2 className="h-3 w-3" />Resp.: {nomePor(c.responsavelId)}</span>
                      {c.criadoPorNome && (
                        <span className="flex items-center gap-1">Aberto por: <span className="font-medium text-foreground">{c.criadoPorNome}</span></span>
                      )}
                      {situacaoPrazo(c).atrasado && (
                        <span className="font-semibold text-destructive">{textoAtrasoChamado(situacaoPrazo(c))}</span>
                      )}
                      {c.status === "Concluído" && c.concluidoEm && (
                        <span className="text-success">
                          Fechado {dataHoraBR(c.concluidoEm)}
                          {c.concluidoPorNome ? ` por ${c.concluidoPorNome}` : ""}
                          {duracaoChamado(c.criadoEm, c.concluidoEm) ? ` · levou ${duracaoChamado(c.criadoEm, c.concluidoEm)}` : ""}
                        </span>
                      )}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                </Link>
                {me?.isGestor && (
                  <DeleteChamadoButton descricao={c.descricao} onConfirm={() => handleDelete(c.id)} />
                )}
              </div>
            ))}
          </Card>
        </TabsContent>
      </Tabs>
      )}
    </div>
  );
}

function StatusDot({ status }: { status: Status }) {
  const cls =
    status === "Aberto" ? "bg-destructive" :
    status === "Em Andamento" ? "bg-warning" : "bg-success";
  return <span className={cn("h-2.5 w-2.5 rounded-full shrink-0", cls)} />;
}

function ChamadoCard({
  c,
  responsavel,
  canDelete,
  onDelete,
}: {
  c: Chamado;
  responsavel: string;
  canDelete: boolean;
  onDelete: (id: string) => void;
}) {
  return (
    <div
      className={cn(
        "relative group bg-card rounded-xl border hover:shadow-sm transition-all",
        situacaoPrazo(c).atrasado ? "border-destructive/60 ring-1 ring-destructive/30" : "border-border hover:border-primary/40",
      )}
    >
      <Link
        to="/chamados/$id"
        params={{ id: c.id }}
        className="block p-3"
      >
        <div className="flex items-center justify-between gap-2 mb-1 pr-7">
          <div className="flex items-center gap-1.5">
            <Badge variant="outline" className="text-[10px] font-medium">{c.categoria}</Badge>
            {isUrgente(c) && (
              <Badge variant="destructive" className="text-[10px] font-semibold">
                <AlertTriangle className="h-3 w-3 mr-1" /> Urgente
              </Badge>
            )}
            {situacaoPrazo(c).atrasado && (
              <Badge variant="destructive" className="text-[10px] font-semibold" title={textoAtrasoChamado(situacaoPrazo(c))}>
                <Clock className="h-3 w-3 mr-1" /> Atrasado
              </Badge>
            )}
          </div>
          <span
            className="text-[10px] text-muted-foreground flex items-center gap-1"
            title={c.status === "Concluído" && c.concluidoEm ? `Aberto em ${dataHoraBR(c.criadoEm)}` : undefined}
          >
            <Clock className="h-3 w-3" />
            {c.status === "Concluído" && c.concluidoEm
              ? `Fechado ${dataHoraBR(c.concluidoEm)}`
              : new Date(c.criadoEm).toLocaleDateString("pt-BR")}
          </span>
        </div>
        <div className="text-sm font-medium line-clamp-2">{c.descricao}</div>
        <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{c.unidade}</span>
          <span className="truncate max-w-[140px]">{responsavel}</span>
        </div>
        {c.criadoPorNome && (
          <div className="mt-1 text-[11px] text-muted-foreground truncate">
            Aberto por <span className="font-medium text-foreground">{c.criadoPorNome}</span>
          </div>
        )}
        {situacaoPrazo(c).atrasado && (
          <div className="mt-1 text-[11px] font-semibold text-destructive">{textoAtrasoChamado(situacaoPrazo(c))}</div>
        )}
        {c.status === "Concluído" && (c.concluidoPorNome || c.concluidoEm) && (
          <div className="mt-1 text-[11px] text-success truncate">
            {c.concluidoPorNome ? <>Fechado por <span className="font-medium">{c.concluidoPorNome}</span></> : "Fechado"}
            {duracaoChamado(c.criadoEm, c.concluidoEm) && <> · levou {duracaoChamado(c.criadoEm, c.concluidoEm)}</>}
          </div>
        )}
      </Link>
      {canDelete && (
        <div className="absolute top-1.5 right-1.5">
          <DeleteChamadoButton descricao={c.descricao} onConfirm={() => onDelete(c.id)} />
        </div>
      )}
    </div>
  );
}

function DeleteChamadoButton({
  descricao,
  onConfirm,
}: {
  descricao: string;
  onConfirm: () => void;
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
          onClick={(e) => e.stopPropagation()}
          aria-label="Excluir chamado"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Excluir chamado?</AlertDialogTitle>
          <AlertDialogDescription>
            Esta ação é permanente. O chamado "{descricao}" será removido definitivamente.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            onClick={onConfirm}
          >
            Excluir
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

