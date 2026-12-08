import { NomeCor } from "@/components/pessoa-cor";
import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarDays, RefreshCw, Search, CheckCircle2, AlertTriangle, Hammer, User, DollarSign, FileText, Play, X, Ban, ClipboardCheck, Clock, ListChecks, Shirt, Package, MessageSquarePlus, LogOut, LogIn, ShoppingBag, Camera, Video, Send, Loader2, Film, History, Sparkles, Trash2 } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { cloudbedsCheckoutRoom } from "@/lib/cloudbeds-checkout.functions";
import { cloudbedsMarcarQuartoLimpo } from "@/lib/cloudbeds-housekeeping.functions";

import { toast } from "sonner";
import { DndModal } from "@/components/camareiras/dnd-modal";
import { ExtraTasksModal } from "@/components/camareiras/extra-tasks-modal";
import { LaundryModal } from "@/components/camareiras/laundry-modal";
import { PeriodChecklistSection } from "@/components/camareiras/period-checklist";
import { RecadosCamareirasSection, RecadosDoQuartoSection } from "@/components/camareiras/recados-recepcao";
import { RecadoRecepcaoModal } from "@/components/camareiras/recado-recepcao-modal";
import { RetiradaAlmoxarifadoModal } from "@/components/almoxarifado/retirada-modal";
import { SolicitarCompraModal } from "@/components/almoxarifado/solicitar-compra-modal";
import { VistoriaModal } from "@/components/recepcao/vistoria-modal";
import { useSouLiderCamareiras } from "@/lib/lider-camareiras";
import { AvaliarArrumacaoModal } from "@/components/camareiras/avaliar-arrumacao-modal";
import { HistoricoLimpezaModal } from "@/components/camareiras/historico-limpeza-modal";
import { EstoqueGeralModal } from "@/components/almoxarifado/estoque-geral-modal";
import { TarefasExtrasPainel } from "@/components/camareiras/tarefas-extras-painel";
import { TarefasExtrasModal, useTarefasExtrasItems, CATEGORIES as TAREFAS_EXTRAS_CATEGORIES, CATEGORIES_BY_UNIDADE as TAREFAS_EXTRAS_BY_UNIDADE, type CategoryKey as TarefaExtraKey } from "@/components/camareiras/tarefas-extras-modal";
import { InspectionImage } from "@/components/InspectionImage";
import { AvisosCloudbedsQuarto } from "@/components/recepcao/avisos-cloudbeds-quarto";
import { EciLcoBadges } from "@/components/recepcao/eci-lco-badges";
import { supabase } from "@/integrations/supabase/client";
import { sincronizarCloudbeds } from "@/lib/cloudbeds-sync";
import { AvisoSyncCloudbeds } from "@/components/aviso-sync-cloudbeds";
import { cn } from "@/lib/utils";
import { dataBR, proximoDia, resumoEstadia } from "@/lib/estadia";

// Versão mínima da função consolidar-dados que grava datas da estadia e tira o hóspede após o check-out.
const VERSAO_SYNC_ESPERADA = "2026-10-21b";
import { todaySP } from "@/lib/tz";
import { compressImage } from "@/lib/image-compression";
import { useMe } from "@/lib/store";
import { useUnidade } from "@/lib/unidade-context";
import { ChegadasCheckinCards } from "@/components/gestao/chegadas-checkin-cards";
import { formatTaskLabel, isCheckInTask } from "@/lib/task-labels";
import {
  EmptyState,
  ErrorState,
  LoadingState,
  friendlyError,
} from "@/components/ui/data-state";

export const Route = createFileRoute("/_authenticated/camareiras")({
  component: PainelCamareiras,
  errorComponent: ({ error, reset }) => (
    <div className="p-6">
      <ErrorState
        title="Falha ao carregar camareiras"
        description={friendlyError(error)}
        onRetry={reset}
      />
    </div>
  ),
});

type Unidade = "Botafogo" | "Ipanema";

type RoomRow = {
  property: Unidade;
  room_number: string;
  room_type: string | null;
  status: string | null;
  condition: string | null;
  assigned_task: string | null;
  color_code: string | null;
  guest_name: string | null;
  departing_guest_name: string | null;
  next_guest_name: string | null;
  next_arrival_time: string | null;
  next_nights?: number | null;
  guest_checkin_date?: string | null;
  guest_checkout_date?: string | null;
  next_checkout_date?: string | null;
  next_pax: number | null;
  pax: number | null;
  has_pending_payment: boolean | null;
  pending_payment_amount: number | null;
  has_pending_docs: boolean | null;
  arrival_time: string | null;
  has_eci: boolean | null;
  has_lco: boolean | null;
  eci_time: string | null;
  lco_time: string | null;
  block_kind?: "manutencao" | "bloqueado" | null;
  block_reason?: string | null;

  blink_troca: boolean | null;
  service_status: string | null;
  assigned_camareira: string | null;
  service_started_at: string | null;
  service_ended_at: string | null;
  is_dnd: boolean | null;
  dnd_photo_url: string | null;
  room_comment: string | null;
  comment_media_url: string | null;
  comment_media_type: string | null;
  updated_at: string;
};

type Funcionario = { id: string; nome: string };


type Filtro = "Todos" | "Limpo" | "Sujo" | "Manutenção";

function estiloTarefa(t: string | null) {
  switch (t) {
    case "GERAL - CHECK-IN":
      return "bg-red-600 text-white border-red-700";
    case "GERAL":
      return "bg-sky-400 text-white border-sky-500";
    case "TROCA + ARRUMAÇÃO":
      return "bg-gradient-to-r from-purple-600 to-blue-600 text-white border-purple-700";
    case "TROCA":
      return "bg-purple-600 text-white border-purple-700";
    case "ARRUMAÇÃO":
      return "bg-blue-600 text-white border-blue-700";
    case "REVISÃO CHECK IN":
      return "bg-orange-500 text-white border-orange-600";
    default:
      return "bg-emerald-600 text-white border-emerald-700";
  }
}

function corLegenda(c: string | null) {
  switch (c) {
    case "VERDE":
      return "bg-emerald-500";
    case "AZUL FORTE":
      return "bg-blue-700";
    case "AZUL FRACO":
      return "bg-sky-400";
    default:
      return "bg-slate-400";
  }
}

function PainelCamareiras() {
  const { data: me } = useMe();
  const { data: souLider = false } = useSouLiderCamareiras(me?.userId);
  const podeVistoriar = souLider || !!me?.isGestor || !!me?.isAdmin;
  // Remover "Não Perturbe" é exclusivo da gestão/administração.
  const podeRemoverDnd = !!me && (me.isGestor || me.isAdmin);
  const nomeAutomatico = useMemo(() => {
    if (!me?.isCamareira) return null;
    return me.funcionario?.nome ?? null;
  }, [me]);
  const { unidade: unidadeAtiva } = useUnidade();
  const [filtro, setFiltro] = useState<Filtro>("Todos");
  const [busca, setBusca] = useState("");
  const [quartos, setQuartos] = useState<RoomRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [funcionarios, setFuncionarios] = useState<Funcionario[]>([]);
  const [selecionarPara, setSelecionarPara] = useState<RoomRow | null>(null);
  const [dndPara, setDndPara] = useState<RoomRow | null>(null);
  const [vistoriaPara, setVistoriaPara] = useState<RoomRow | null>(null);
  const [avaliarPara, setAvaliarPara] = useState<RoomRow | null>(null);
  const [comentarios, setComentarios] = useState<Record<string, string>>({});
  const [selectedMedia, setSelectedMedia] = useState<
    Record<string, { file: File; kind: "foto" | "video"; preview: string } | null>
  >({});
  const [enviandoComentario, setEnviandoComentario] = useState<Record<string, boolean>>({});
  const [midiaSignedUrls, setMidiaSignedUrls] = useState<Record<string, string>>({});
  const [extraTasksOpen, setExtraTasksOpen] = useState(false);
  const [laundryOpen, setLaundryOpen] = useState(false);
  const [almoxarifadoOpen, setAlmoxarifadoOpen] = useState(false);
  const [compraOpen, setCompraOpen] = useState(false);
  const [recadoRecepcaoOpen, setRecadoRecepcaoOpen] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState<string | null>(null);
  const [historicoOpen, setHistoricoOpen] = useState(false);
  const [estoqueGeralOpen, setEstoqueGeralOpen] = useState(false);
  const [tarefasExtrasOpen, setTarefasExtrasOpen] = useState(false);
  const [tarefasExtrasInitial, setTarefasExtrasInitial] = useState<TarefaExtraKey | null>(null);
  // Situação das Tarefas Extras agora fica no TarefasExtrasPainel.

  const doCheckout = useServerFn(cloudbedsCheckoutRoom);
  const marcarLimpoCloudbeds = useServerFn(cloudbedsMarcarQuartoLimpo);

  const fazerCheckoutCloudbeds = useCallback(async (q: RoomRow) => {
    const chave = `${q.property}-${q.room_number}`;
    const ok = window.confirm(
      `Confirmar CHECK-OUT no Cloudbeds do quarto ${q.room_number}?\n\nHóspede que sai: ${q.departing_guest_name ?? q.guest_name ?? "—"}\n\nEsta ação é irreversível no PMS.`,
    );
    if (!ok) return;
    setCheckoutLoading(chave);
    const t = toast.loading("Fazendo check-out no Cloudbeds...");
    try {
      const r = await doCheckout({ data: { property: q.property, roomNumber: q.room_number } });
      if (r?.confirmado) toast.success("Check-out confirmado no Cloudbeds. A recepção foi avisada.", { id: t });
      else toast.warning("Check-out enviado, mas o Cloudbeds ainda não confirmou. A recepção vai conferir.", { id: t, duration: 10000 });
      await sincronizar();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Falha ao fazer check-out", { id: t });
    } finally {
      setCheckoutLoading(null);
    }
  }, [doCheckout]);

  const handleMediaSelect = useCallback(
    async (q: RoomRow, kind: "foto" | "video", file: File | null) => {
      const chave = `${q.property}-${q.room_number}`;
      if (!file) return;
      // Limite de 15 MB (aprox. 15s de vídeo)
      if (file.size > 15 * 1024 * 1024) {
        toast.error("O vídeo é muito grande. Grave no máximo 15 segundos.");
        return;
      }
      try {
        const finalFile = kind === "foto" ? await compressImage(file) : file;
        setSelectedMedia((prev) => {
          const old = prev[chave];
          if (old) URL.revokeObjectURL(old.preview);
          return {
            ...prev,
            [chave]: { file: finalFile, kind, preview: URL.createObjectURL(finalFile) },
          };
        });
      } catch (err) {
        console.error("[camareiras] falha ao processar mídia", err);
        toast.error("Não foi possível processar o arquivo.");
      }
    },
    [],
  );

  const removeMedia = useCallback((q: RoomRow) => {
    const chave = `${q.property}-${q.room_number}`;
    setSelectedMedia((prev) => {
      const old = prev[chave];
      if (old) URL.revokeObjectURL(old.preview);
      return { ...prev, [chave]: null };
    });
  }, []);

  const enviarComentario = useCallback(
    async (q: RoomRow) => {
      const chave = `${q.property}-${q.room_number}`;
      const texto = (comentarios[chave] ?? q.room_comment ?? "").trim();
      const midia = selectedMedia[chave] ?? null;
      if (!texto && !midia) return;
      setEnviandoComentario((p) => ({ ...p, [chave]: true }));
      try {
        let media_url: string | null = q.comment_media_url;
        let media_type: string | null = q.comment_media_type;
        if (midia) {
          const ext =
            midia.file.name.split(".").pop()?.toLowerCase() ||
            (midia.kind === "foto" ? "jpg" : "mp4");
          const path = `${q.property}/${q.room_number}/${Date.now()}-${Math.random()
            .toString(36)
            .slice(2, 8)}.${ext}`;
          const { error: upErr } = await supabase.storage
            .from("housekeeping-media")
            .upload(path, midia.file, {
              contentType: midia.file.type,
              upsert: false,
            });
          if (upErr) throw upErr;
          media_url = path;
          media_type = midia.kind;
        }
        const { error } = await supabase
          .from("room_housekeeping")
          // biome-ignore lint/suspicious/noExplicitAny: colunas novas ainda não estão no types.ts gerado
          .update({
            room_comment: texto,
            comment_media_url: media_url,
            comment_media_type: media_type,
            updated_at: new Date().toISOString(),
          } as any)
          .eq("property", q.property)
          .eq("room_number", q.room_number);
        if (error) throw error;
        toast.success("Comentário salvo");
        setSelectedMedia((prev) => {
          const old = prev[chave];
          if (old) URL.revokeObjectURL(old.preview);
          return { ...prev, [chave]: null };
        });
      } catch (err) {
        console.error("[camareiras] falha ao enviar comentário", err);
        toast.error(err instanceof Error ? err.message : "Falha ao salvar comentário");
      } finally {
        setEnviandoComentario((p) => ({ ...p, [chave]: false }));
      }
    },
    [comentarios, selectedMedia],
  );

  // Gera signed URL para mídias salvas (bucket privado)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const pending = quartos.filter(
        (q) => q.comment_media_url && !midiaSignedUrls[q.comment_media_url],
      );
      if (pending.length === 0) return;
      const updates: Record<string, string> = {};
      await Promise.all(
        pending.map(async (q) => {
          const path = q.comment_media_url as string;
          const { data } = await supabase.storage
            .from("housekeeping-media")
            .createSignedUrl(path, 60 * 60);
          if (data?.signedUrl) updates[path] = data.signedUrl;
        }),
      );
      if (!cancelled && Object.keys(updates).length > 0) {
        setMidiaSignedUrls((prev) => ({ ...prev, ...updates }));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [quartos, midiaSignedUrls]);


  const carregarCamareiras = useCallback(async () => {
    // biome-ignore lint/suspicious/noExplicitAny: RPC ainda não presente no types.ts gerado
    const { data, error } = await (supabase as any).rpc("list_camareiras");
    if (error) {
      console.error("[camareiras] load list error", error);
      return;
    }
    setFuncionarios((data ?? []) as Funcionario[]);
  }, []);

  useEffect(() => {
    carregarCamareiras();
  }, [carregarCamareiras]);

  useEffect(() => {
    const channel = supabase
      .channel("camareiras_lista_changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "user_roles" },
        () => carregarCamareiras(),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "funcionarios" },
        () => carregarCamareiras(),
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [carregarCamareiras]);


  const iniciarServico = useCallback(async (q: RoomRow, nome: string) => {
    const { error } = await supabase
      .from("room_housekeeping")
      // biome-ignore lint/suspicious/noExplicitAny: colunas novas ainda não estão no types.ts gerado
      .update({
        service_status: "in_progress",
        assigned_camareira: nome,
        service_started_at: new Date().toISOString(),
        service_ended_at: null,
        status: "cleaning",
      } as any)
      .eq("property", q.property)
      .eq("room_number", q.room_number);
    if (error) {
      toast.error("Falha ao iniciar serviço");
      return;
    }
    toast.success(`Serviço iniciado por ${nome}`);
    setSelecionarPara(null);
  }, []);

  const finalizarServico = useCallback(async (q: RoomRow) => {
    const nowIso = new Date().toISOString();
    const { error } = await supabase
      .from("room_housekeeping")
      // biome-ignore lint/suspicious/noExplicitAny: colunas novas ainda não estão no types.ts gerado
      .update({
        service_status: "done",
        service_ended_at: nowIso,
        status: "clean",
        condition: "normal",
      } as any)
      .eq("property", q.property)
      .eq("room_number", q.room_number);
    if (error) {
      toast.error("Falha ao finalizar serviço");
      return;
    }

    // Grava histórico cumulativo da limpeza
    const { error: histErr } = await supabase
      .from("room_housekeeping_history")
      // biome-ignore lint/suspicious/noExplicitAny: tabela nova ainda não está no types.ts gerado
      .insert({
        property: q.property,
        room_number: q.room_number,
        camareira_name: q.assigned_camareira ?? nomeAutomatico ?? "—",
        action_type: "LIMPEZA",
        task_name: q.assigned_task ?? "ARRUMAÇÃO",
        started_at: q.service_started_at,
        ended_at: nowIso,
        photo_url: null,
        comment: q.room_comment ?? null,
        media_url: q.comment_media_url ?? null,
        media_type: q.comment_media_type ?? null,
      } as any);
    if (histErr) console.error("[camareiras] falha ao gravar histórico", histErr);

    toast.success("Serviço finalizado — quarto liberado");

    // Marca como "pendente" para o Cloudbeds: se o envio abaixo não chegar (sem sinal, app fechado),
    // a sincronização a cada 5 min manda de novo. Separado do update acima para não travar a camareira
    // se a migração 0055 ainda não estiver aplicada.
    await supabase
      .from("room_housekeeping")
      // biome-ignore lint/suspicious/noExplicitAny: colunas novas ainda não estão no types.ts gerado
      .update({ cloudbeds_limpo_status: "pendente", cloudbeds_limpo_erro: null, cloudbeds_limpo_tentativas: 0 } as any)
      .eq("property", q.property)
      .eq("room_number", q.room_number)
      .then(({ error: e }) => e && console.warn("[camareiras] pendente Cloudbeds", e.message));

    // Marca o quarto como LIMPO no Cloudbeds e confere (não bloqueia a camareira se o Cloudbeds falhar).
    try {
      const r = await marcarLimpoCloudbeds({ data: { property: q.property, roomNumber: q.room_number } });
      if (r.confirmado) toast.success(`Quarto ${q.room_number} confirmado como limpo no Cloudbeds`);
      else
        toast.warning(
          `Quarto liberado no app. O Cloudbeds ainda não confirmou (${r.erro ?? "sem resposta"}); o sistema tenta de novo sozinho a cada 5 minutos.`,
          { duration: 10000 },
        );
    } catch (err) {
      console.error("[camareiras] Cloudbeds limpo", err);
      toast.warning(
        `Quarto liberado no app. O envio ao Cloudbeds falhou (${err instanceof Error ? err.message : "erro"}); o sistema tenta de novo sozinho a cada 5 minutos.`,
        { duration: 10000 },
      );
    }
  }, [nomeAutomatico, marcarLimpoCloudbeds]);


  const carregar = useCallback(async () => {
    setLoading(true);
    setErro(null);
    try {
      const { data, error } = await supabase
        .from("room_housekeeping")
        .select("*")
        .order("room_number", { ascending: true });
      if (error) throw error;
      setQuartos((data ?? []) as RoomRow[]);
    } catch (err) {
      const msg = friendlyError(err, "Falha ao carregar quartos");
      console.error("[camareiras] fetch error", err);
      setErro(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  useEffect(() => {
    const channel = supabase
      .channel("room_housekeeping_changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "room_housekeeping" },
        () => carregar(),
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [carregar]);

  const sincronizar = useCallback(async () => {
    if (syncing) return;
    setSyncing(true);
    const t = toast.loading("Sincronizando com Cloudbeds...");
    try {
      const r = (await sincronizarCloudbeds()) as {
        versao?: string;
        avisos?: string[];
        resumo?: { unidade: string; bloqueio: string | null; eci: unknown; lco: unknown }[];
      } | null;
      await carregar();
      const daUnidade = (r?.resumo ?? []).filter((x) => x.unidade === unidadeAtiva);
      const n = (f: (x: (typeof daUnidade)[number]) => unknown) => daUnidade.filter(f).length;
      const partes = [
        n((x) => x.bloqueio === "manutencao") && `${n((x) => x.bloqueio === "manutencao")} em manutenção`,
        n((x) => x.bloqueio === "bloqueado") && `${n((x) => x.bloqueio === "bloqueado")} bloqueado(s)`,
        n((x) => x.eci) && `${n((x) => x.eci)} entrada antecipada`,
        n((x) => x.lco) && `${n((x) => x.lco)} saída atrasada`,
      ].filter(Boolean);
      toast.success(`Mapa atualizado${partes.length ? ` · Cloudbeds: ${partes.join(", ")}` : ""}`, { id: t });
      if (r?.avisos?.length) toast.warning(`Uma unidade não respondeu agora: ${r.avisos.join(" | ")}`);
      // Servidor com a função antiga (datas de saída e check-out não atualizam): avisa para publicar de novo.
      if (r && (!r.versao || r.versao < VERSAO_SYNC_ESPERADA))
        toast.warning("A sincronização do Cloudbeds no servidor está desatualizada. Avise o gestor para publicar de novo.", {
          duration: 10000,
        });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Falha ao sincronizar", { id: t });
    } finally {
      setSyncing(false);
    }
  }, [carregar, syncing, unidadeAtiva]);

  const resetarServicosTurno = useCallback(async () => {
    const senha = window.prompt("Digite a senha para resetar os serviços do turno:");
    if (senha === null) return;
    if (!senha.trim()) {
      toast.error("Senha obrigatória para resetar os serviços");
      return;
    }
    const { data: cfg, error: cfgErr } = await supabase
      .from("app_settings" as never)
      .select("value")
      .eq("key", "reset_turno_password")
      .maybeSingle();
    if (cfgErr) {
      toast.error("Falha ao validar senha");
      return;
    }
    const senhaCorreta = (cfg as { value?: string } | null)?.value ?? "Injoy2014";
    if (senha !== senhaCorreta) {
      toast.error("Senha incorreta");
      return;
    }
    const t = toast.loading("Resetando serviços do turno...");
    const { error } = await supabase
      .from("room_housekeeping")
      // biome-ignore lint/suspicious/noExplicitAny: colunas novas ainda não estão no types.ts gerado
      .update({
        service_status: "idle",
        assigned_camareira: null,
        service_started_at: null,
        service_ended_at: null,
        is_dnd: false,
        dnd_photo_url: null,
        updated_at: new Date().toISOString(),
      } as any)
      .eq("property", unidadeAtiva);
    if (error) {
      toast.error("Falha ao resetar serviços", { id: t });
      return;
    }
    toast.success("Serviços liberados — todos os quartos prontos para iniciar", { id: t });
    await carregar();
  }, [carregar, unidadeAtiva]);

  // Desfazer um "Iniciar Serviço" feito por engano: só gestão/administração, um quarto por vez.
  const cancelarInicio = useCallback(
    async (q: RoomRow) => {
      if (!podeRemoverDnd) {
        toast.error("Somente a gestão pode cancelar um serviço iniciado.");
        return;
      }
      if (
        !window.confirm(
          `Cancelar o serviço iniciado no quarto ${q.room_number}? Ele volta para "Iniciar Serviço".`,
        )
      )
        return;
      const t = toast.loading("Cancelando início do serviço...");
      const { error } = await supabase
        .from("room_housekeeping")
        // biome-ignore lint/suspicious/noExplicitAny: colunas novas ainda não estão no types.ts gerado
        .update({
          service_status: "idle",
          assigned_camareira: null,
          service_started_at: null,
          service_ended_at: null,
          status: "dirty",
          updated_at: new Date().toISOString(),
        } as any)
        .eq("property", q.property)
        .eq("room_number", q.room_number)
        .eq("service_status", "in_progress");
      if (error) {
        toast.error("Falha ao cancelar o início do serviço", { id: t });
        return;
      }
      toast.success(`Quarto ${q.room_number} voltou para "Iniciar Serviço"`, { id: t });
      await carregar();
    },
    [carregar, podeRemoverDnd],
  );

  const removerDnd = useCallback(
    async (q: RoomRow) => {
      if (!podeRemoverDnd) {
        toast.error("Somente a gestão pode remover o Não Perturbe.");
        return;
      }
      if (!window.confirm(`Remover o "Não Perturbe" e a foto do quarto ${q.room_number}?`)) return;
      const t = toast.loading("Removendo Não Perturbe...");
      const { error } = await supabase
        .from("room_housekeeping")
        // biome-ignore lint/suspicious/noExplicitAny: colunas novas ainda não estão no types.ts gerado
        .update({
          is_dnd: false,
          dnd_photo_url: null,
          service_status: "idle",
          service_ended_at: null,
          updated_at: new Date().toISOString(),
        } as any)
        .eq("property", q.property)
        .eq("room_number", q.room_number);
      if (error) {
        toast.error("Falha ao remover Não Perturbe", { id: t });
        return;
      }
      toast.success(`Não Perturbe removido do quarto ${q.room_number}`, { id: t });
      await carregar();
    },
    [carregar, podeRemoverDnd],
  );


  const filtrados = useMemo(() => {
    return quartos.filter((q) => {
      if (q.property !== unidadeAtiva) return false;
      if (filtro === "Limpo" && q.status !== "clean") return false;
      if (filtro === "Sujo" && q.status !== "dirty") return false;
      if (filtro === "Manutenção" && q.condition !== "maintenance") return false;
      const alvo = `${q.room_number} ${q.room_type ?? ""} ${q.guest_name ?? ""}`.toLowerCase();
      if (busca && !alvo.includes(busca.toLowerCase())) return false;
      return true;
    });
  }, [quartos, unidadeAtiva, filtro, busca]);

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      <div className="bg-slate-900 text-white p-4 flex justify-between items-center shadow-sm">
        <div>
          <h1 className="text-xl font-bold">Camareiras</h1>
          <p className="text-xs text-slate-400">Mapa de tarefas diárias sincronizado ao Cloudbeds</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setRecadoRecepcaoOpen(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full font-bold text-xs sm:text-sm text-white bg-gradient-to-br from-blue-500 to-indigo-600 shadow-md shadow-indigo-500/40 hover:brightness-110 active:scale-95 transition-all"
          >
            <MessageSquarePlus size={16} />
            <span className="hidden xs:inline sm:inline">Recado recepção</span>
          </button>
          <button
            onClick={sincronizar}
            disabled={syncing}
            className="p-2 bg-slate-800 rounded-lg disabled:opacity-60"
            aria-label="Sincronizar"
          >
            <RefreshCw size={18} className={syncing ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      <div className="px-4 pt-4 space-y-3">
        <AvisoSyncCloudbeds unidade={unidadeAtiva} sincronizando={syncing} onSincronizar={sincronizar} />
      </div>





      <div className="p-4 bg-white border-b space-y-3">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar quarto, tipo ou hóspede..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2.5 text-sm outline-none focus:border-blue-500"
          />
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <button
            onClick={() => setLaundryOpen(true)}
            className="flex-1 min-w-[160px] px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider bg-gradient-to-br from-sky-500 to-sky-600 hover:from-sky-600 hover:to-sky-700 text-white flex items-center justify-center gap-2 shadow-md shadow-sky-500/20 transition-all"
          >
            <Shirt size={16} />
            Lavanderia
          </button>
          <button
            onClick={() => setAlmoxarifadoOpen(true)}
            className="flex-1 min-w-[160px] px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider bg-gradient-to-br from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white flex items-center justify-center gap-2 shadow-md shadow-purple-500/20 transition-all"
          >
            <Package size={16} />
            Almoxarifado
          </button>
          <button
            onClick={() => setEstoqueGeralOpen(true)}
            title="Consultar estoque geral do almoxarifado"
            className="flex-1 min-w-[160px] px-4 py-2.5 rounded-full text-xs font-black uppercase tracking-wider bg-gradient-to-br from-[#8A2BE2] to-[#6A0DAD] hover:from-[#7B22C9] hover:to-[#5A0C93] active:translate-y-px text-white flex items-center justify-center gap-2 shadow-lg shadow-purple-900/30 ring-1 ring-white/10 transition-all"
          >
            <Package size={16} />
            Estoque Geral
          </button>
          <button
            onClick={() => setCompraOpen(true)}
            className="flex-1 min-w-[160px] px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider bg-gradient-to-br from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white flex items-center justify-center gap-2 shadow-md shadow-amber-500/20 transition-all"
          >
            <ShoppingBag size={16} />
            Solicitar Compra
          </button>
          <button
            onClick={() => setHistoricoOpen(true)}
            className="px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap bg-slate-700 hover:bg-slate-800 text-white flex items-center gap-1.5 shadow-sm"
            title="Consultar histórico de limpeza do dia"
          >
            <History size={12} />
            Histórico
          </button>
          <button
            onClick={resetarServicosTurno}
            className="px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap bg-amber-500 hover:bg-amber-600 text-white flex items-center gap-1.5 shadow-sm"
            title="Resetar serviços concluídos para 'Iniciar Serviço'"
          >
            <RefreshCw size={12} />
            Resetar Turno
          </button>
        </div>
      </div>

      {/* Tarefas Extras — sempre visível para lembrar as camareiras das áreas comuns */}
      <div className="px-4 pt-4">
        <TarefasExtrasPainel
          unidade={unidadeAtiva}
          podeEditar={!!me && (me.isGestor || me.isAdmin)}
          onAbrir={(key) => {
            setTarefasExtrasInitial(key);
            setTarefasExtrasOpen(true);
          }}
        />
      </div>



      <PeriodChecklistSection unidade={unidadeAtiva} camareiraName={nomeAutomatico} />

      <RecadosCamareirasSection unidade={unidadeAtiva} camareiraName={nomeAutomatico ?? ""} />

      <ChegadasCheckinCards unidade={unidadeAtiva} showLimpeza recolhivel title="Chegadas de Hoje" />


      <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">

        {loading && quartos.length === 0 ? (
          <div className="col-span-2">
            <LoadingState label="Sincronizando tarefas com a agenda do Cloudbeds..." />
          </div>
        ) : erro && quartos.length === 0 ? (
          <div className="col-span-2">
            <ErrorState
              title="Não foi possível carregar as tarefas"
              description={erro}
              onRetry={carregar}
              retrying={loading}
            />
          </div>
        ) : filtrados.length === 0 ? (
          <div className="col-span-2">
            <EmptyState
              title={`Nenhum quarto encontrado em INJOY ${unidadeAtiva}`}
              description={
                busca || filtro !== "Todos"
                  ? "Ajuste os filtros ou a busca para ver mais quartos."
                  : "Toque em sincronizar para buscar tarefas do Cloudbeds."
              }
            />
          </div>
        ) : (
          filtrados.map((q) => {
            const bloqueado = q.condition === "maintenance";
            const motivoBloqueio =
              (q.block_reason && q.block_reason.trim()) ||
              (q.room_comment && q.room_comment.trim()) ||
              null;
            return (
            <div
              key={`${q.property}-${q.room_number}`}
              className={cn(
                "relative bg-white rounded-2xl p-5 shadow-sm space-y-4",
                bloqueado
                  ? "border-2 border-red-500 ring-2 ring-red-200 shadow-red-100"
                  : "border border-slate-100",
              )}
            >
              {bloqueado && (
                <div
                  aria-hidden
                  className="pointer-events-none absolute -top-3 -right-3 sm:-top-4 sm:-right-4 z-10"
                >
                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-red-600 border-4 border-white shadow-lg flex items-center justify-center animate-pulse">
                    <Ban size={28} strokeWidth={3} className="text-white" />
                  </div>
                </div>
              )}

              <div className="flex justify-between items-start gap-3">
                <div>
                  <h2 className="text-xl font-black text-slate-800 tracking-tight">
                    Quarto {/^apt/i.test(q.room_number) ? "" : "APT "}{q.room_number}
                  </h2>
                  <p className="text-xs text-slate-400 font-medium mt-0.5">{q.room_type || "—"}</p>
                </div>
                <div className={cn("flex items-center gap-2", bloqueado && "pr-10 sm:pr-12")}>
                  <span
                    className={cn("w-3 h-3 rounded-full", corLegenda(q.color_code))}
                    title={`Estado Cloudbeds: ${q.color_code ?? "—"}`}
                  />
                  {(() => {
                    const tarefaExibida = formatTaskLabel(q.assigned_task);
                    return (
                      <span
                        className={cn(
                          "text-[10px] font-black px-3 py-1 rounded-lg uppercase tracking-wide border-2",
                          estiloTarefa(tarefaExibida),
                        )}
                      >
                        {tarefaExibida}
                      </span>
                    );
                  })()}
                </div>
              </div>

              <AvisosCloudbedsQuarto
                bloqueado={bloqueado}
                tipoBloqueio={q.block_kind ?? "manutencao"}
                motivo={motivoBloqueio}
                eci={q.has_eci}
                lco={q.has_lco}
                eciTime={q.eci_time}
                lcoTime={q.lco_time}
              />

              <RecadosDoQuartoSection
                unidade={q.property}
                roomNumber={q.room_number}
                camareiraName={nomeAutomatico ?? ""}
              />

              {q.blink_troca && (
                <span className="w-full text-center inline-flex items-center justify-center gap-1 text-xs font-black bg-red-600 text-white py-2 rounded-xl animate-pulse tracking-widest border-2 border-white shadow-md">
                  ⚠️ TROCA NO CHECK-OUT! (ATENÇÃO)
                </span>
              )}


              <div className="border-t border-b border-dashed border-slate-200 py-3 space-y-2">
                {(() => {
                  // Mesmo formato do card da Recepção: hóspede do quarto + Chegada | Saída, e o
                  // próximo hóspede (chega hoje) em destaque. Depois do check-out o nome sai na hora.
                  const temHospede = !!q.guest_name && q.guest_name !== "Quarto Vazio";
                  const estadia = resumoEstadia(q.guest_checkin_date, q.guest_checkout_date, todaySP());
                  const soChegada = temHospede && !!q.next_guest_name && q.next_guest_name === q.guest_name;
                  const saiHoje = temHospede && !soChegada && (estadia?.quando === "hoje" || q.departing_guest_name === q.guest_name);
                  const saiAmanha = temHospede && !soChegada && estadia?.quando === "amanha";
                  // Toda chegada de hoje vai para o destaque tracejado azul (igual à Recepção), mesmo com o
                  // quarto já vazio (check-out feito): aí o card mostra "Quarto Vazio" + o próximo hóspede.
                  const proximo = !!q.next_guest_name;
                  const noites = estadia?.noites ?? (soChegada ? q.next_nights ?? null : null);
                  const chegada = (soChegada ? q.next_arrival_time : q.arrival_time) || "A definir";
                  return (
                    <>
                      <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
                        <User size={15} className="text-slate-400" />
                        <span className="truncate">{temHospede && !soChegada ? q.guest_name : "Quarto Vazio"}</span>
                        {temHospede && !soChegada && q.pax && q.pax > 0 ? (
                          <span className="text-[11px] font-normal text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md shrink-0">
                            {q.pax} pax{noites ? ` · ${noites} ${noites === 1 ? "noite" : "noites"}` : ""}
                          </span>
                        ) : null}
                        {saiHoje ? (
                          <span className="text-[10px] font-black text-orange-700 bg-orange-100 border border-orange-200 px-2 py-0.5 rounded-md shrink-0 uppercase tracking-wide">
                            Sai hoje
                          </span>
                        ) : saiAmanha ? (
                          <span className="text-[10px] font-black text-amber-700 bg-amber-100 border border-amber-200 px-2 py-0.5 rounded-md shrink-0 uppercase tracking-wide">
                            Sai amanhã
                          </span>
                        ) : temHospede && !soChegada ? (
                          <span className="text-[10px] font-black text-emerald-700 bg-emerald-100 border border-emerald-200 px-2 py-0.5 rounded-md shrink-0 uppercase tracking-wide">
                            Hospedado
                          </span>
                        ) : null}
                        <EciLcoBadges eci={q.has_eci} lco={q.has_lco} eciTime={q.eci_time} lcoTime={q.lco_time} compact />
                      </div>

                      {temHospede && !soChegada && (
                        <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                          <p className="flex items-center gap-1">
                            <Clock size={14} className="text-slate-400" />
                            Chegada: <span className="font-semibold text-slate-800">{chegada}</span>
                          </p>
                          <p className="flex items-center gap-1">
                            <CalendarDays size={14} className="text-slate-400" />
                            Saída:{" "}
                            <span className="font-semibold text-slate-800">
                              {dataBR(soChegada ? q.next_checkout_date ?? q.guest_checkout_date : q.guest_checkout_date) || "—"}
                            </span>
                          </p>
                        </div>
                      )}

                      {proximo && (
                        <div className="rounded-xl border-2 border-dashed border-blue-300 bg-blue-50/70 p-3 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-[10px] font-black text-blue-700 uppercase tracking-widest">
                              ➡️ Próximo hóspede (chega hoje)
                            </p>
                            <span
                              className={cn(
                                "text-[10px] font-bold px-2 py-0.5 rounded-md border",
                                temHospede && !soChegada
                                  ? "text-blue-700 bg-blue-100 border-blue-200"
                                  : "text-emerald-700 bg-emerald-50 border-emerald-200",
                              )}
                            >
                              {temHospede && !soChegada ? "Após check-out" : "Quarto livre"}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-blue-900 font-bold text-sm">
                            <User size={15} className="text-blue-500" />
                            <span className="truncate">{q.next_guest_name}</span>
                            {q.next_pax ? (
                              <span className="text-[11px] font-normal text-blue-700 bg-white/70 px-2 py-0.5 rounded-md shrink-0 border border-blue-100">
                                {q.next_pax} pax{q.next_nights ? ` · ${q.next_nights} ${q.next_nights === 1 ? "noite" : "noites"}` : ""}
                              </span>
                            ) : null}
                          </div>
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-blue-800">
                            <span className="flex items-center gap-1">
                              <Clock size={13} className="text-blue-500" />
                              Chegada prevista: <span className="font-semibold">{q.next_arrival_time || "A definir"}</span>
                            </span>
                            {q.next_checkout_date ? (
                              <span className="flex items-center gap-1">
                                <CalendarDays size={13} className="text-blue-500" />
                                Saída: <span className="font-semibold">{dataBR(q.next_checkout_date)}</span>
                              </span>
                            ) : null}
                          </div>
                        </div>
                      )}
                    </>
                  );
                })()}

                {(q.has_pending_payment || q.has_pending_docs) &&
                q.guest_name &&
                q.guest_name !== "Quarto Vazio" ? (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {q.has_pending_payment && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-extrabold bg-red-50 text-red-700 px-2 py-1 rounded-md border border-red-200">
                        <DollarSign size={12} />
                        RECEBER NO BALCÃO
                        {q.pending_payment_amount && q.pending_payment_amount > 0 ? (
                          <span className="ml-1 bg-red-600 text-white px-1.5 py-0.5 rounded font-black tracking-wide">
                            {q.pending_payment_amount.toLocaleString("pt-BR", {
                              style: "currency",
                              currency: "BRL",
                            })}
                          </span>
                        ) : null}
                      </span>
                    )}
                    {q.has_pending_docs && q.has_pending_payment && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-extrabold bg-amber-50 text-amber-700 px-2 py-1 rounded-md border border-amber-200">
                        <FileText size={12} /> DOC PENDENTE
                      </span>
                    )}
                  </div>
                ) : null}
              </div>


              <div className="flex justify-between items-center text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="flex items-center gap-1 font-semibold">
                  {q.status === "clean" ? (
                    <CheckCircle2 size={16} className="text-emerald-500" />
                  ) : (
                    <AlertTriangle size={16} className="text-amber-500" />
                  )}
                  Quarto {q.status === "clean" ? "Limpo" : "Sujo"}
                </span>
                <span className="flex items-center gap-1 font-semibold">
                  <Hammer
                    size={16}
                    className={q.condition === "maintenance" ? "text-red-500" : "text-slate-400"}
                  />
                  Condição: {q.condition === "maintenance" ? "Em Manutenção" : "Normal"}
                </span>
              </div>

              {q.service_status === "in_progress" && q.assigned_camareira && (
                <div className="flex items-center justify-center gap-2 bg-yellow-50 border-2 border-yellow-400 rounded-xl py-2 px-3">
                  <span className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse" />
                  <span className="text-[10px] font-bold text-yellow-700 uppercase tracking-wider">Serviço em andamento —</span>
                  <span className="text-sm font-black text-yellow-900">
                    {q.assigned_camareira}
                  </span>
                </div>
              )}

              {q.service_status === "in_progress" && podeRemoverDnd && (
                <button
                  onClick={() => cancelarInicio(q)}
                  className="w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-white border border-amber-400 text-amber-700 hover:bg-amber-50 font-bold text-xs uppercase tracking-wider transition-colors"
                  title="Desfazer o início do serviço deste quarto"
                >
                  <RefreshCw size={14} />
                  Cancelar início (iniciado por engano)
                </button>
              )}

              {q.service_status === "done" && q.assigned_camareira && (
                <div className="flex items-center justify-center gap-2 bg-emerald-50 border border-emerald-200 rounded-xl py-2 px-3">
                  <CheckCircle2 size={14} className="text-emerald-600" />
                  <span className="text-xs font-bold text-emerald-800">
                    Concluído por {q.assigned_camareira}
                  </span>
                </div>
              )}

              {q.is_dnd ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-3 bg-red-50 border-2 border-red-500 rounded-xl p-3">
                    {q.dnd_photo_url ? (
                      <InspectionImage
                        stored={q.dnd_photo_url}
                        alt="Placa Não Perturbe"
                        className="w-14 h-14 rounded-lg object-cover border border-red-200"
                      />
                    ) : null}
                    <div className="flex-1">
                      <p className="text-[11px] font-black text-red-700 uppercase tracking-wider">
                        🚫 Não Perturbe Ativado
                      </p>
                      <p className="text-xs text-red-600 mt-0.5">
                        Faxina bloqueada para este quarto hoje.
                      </p>
                    </div>
                    {podeRemoverDnd && (
                    <button
                      onClick={() => removerDnd(q)}
                      className="p-2 rounded-lg bg-white border border-red-300 text-red-600 hover:bg-red-100 transition-colors"
                      aria-label="Remover Não Perturbe e apagar foto"
                      title="Remover Não Perturbe e apagar foto"
                    >
                      <Trash2 size={16} />
                    </button>
                    )}
                  </div>
                  {podeRemoverDnd ? (
                  <button
                    onClick={() => removerDnd(q)}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-white border-2 border-red-500 text-red-600 hover:bg-red-50 font-black text-sm uppercase tracking-wider transition-colors"
                  >
                    <Trash2 size={16} />
                    Remover Não Perturbe
                  </button>
                  ) : (
                    <p className="text-center text-[11px] text-red-600/80">
                      Somente a gestão pode remover o Não Perturbe.
                    </p>
                  )}

                </div>
              ) : (
                <>
                  {q.service_status === "done" ? (
                    <div className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-emerald-600 text-white font-black text-sm shadow-sm uppercase tracking-wider">
                      <CheckCircle2 size={16} />
                      Serviço Feito
                    </div>
                  ) : q.service_status === "in_progress" ? (
                    <div className="flex gap-2">
                      <button
                        onClick={() => finalizarServico(q)}
                        className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm shadow-sm transition-colors"
                      >
                        <CheckCircle2 size={16} />
                        Finalizar Serviço
                      </button>
                      <button
                        onClick={() => setDndPara(q)}
                        className="px-3 py-3 rounded-xl bg-white border-2 border-red-500 text-red-600 hover:bg-red-50 font-black text-xs shadow-sm transition-colors flex items-center gap-1"
                        aria-label="Não Perturbe"
                      >
                        <Ban size={16} />
                        Não Perturbe
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          if (nomeAutomatico) {
                            iniciarServico(q, nomeAutomatico);
                          } else {
                            setSelecionarPara(q);
                          }
                        }}
                        className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-sm transition-colors"
                      >
                        <Play size={16} />
                        Iniciar Serviço
                      </button>
                      <button
                        onClick={() => setDndPara(q)}
                        className="px-3 py-3 rounded-xl bg-white border-2 border-red-500 text-red-600 hover:bg-red-50 font-black text-xs shadow-sm transition-colors flex items-center gap-1"
                        aria-label="Não Perturbe"
                      >
                        <Ban size={16} />
                        Não Perturbe
                      </button>
                    </div>
                  )}
                  {(() => {
                    // Hóspede que chegou hoje já fez check-in: o serviço mostrado é o de amanhã.
                    const hoje = todaySP();
                    const entrouHoje =
                      !!q.guest_name &&
                      q.guest_name !== "Quarto Vazio" &&
                      q.guest_checkin_date === hoje &&
                      !q.next_guest_name &&
                      !q.departing_guest_name;
                    if (!entrouHoje) return null;
                    return (
                      <p className="flex items-center justify-center gap-1.5 rounded-lg bg-emerald-50 border border-emerald-200 px-2 py-1.5 text-center text-[11px] font-semibold text-emerald-800">
                        <CalendarDays size={13} className="shrink-0" />
                        Hóspede entrou hoje · {formatTaskLabel(q.assigned_task)} é para amanhã ({dataBR(proximoDia(hoje)).slice(0, 5)})
                      </p>
                    );
                  })()}
                </>
              )}

              {/* Vistoria antes do check-in: Ipanema (todas) e, em qualquer unidade, a líder das camareiras e o gestor. */}
              {(q.property === "Ipanema" || podeVistoriar) && !q.is_dnd && isCheckInTask(q.assigned_task) && (
                <button
                  onClick={() => setVistoriaPara(q)}
                  className="w-full py-2.5 rounded-xl font-bold text-sm border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 flex items-center justify-center gap-2"
                >
                  <ClipboardCheck size={16} /> 🔍 Vistoriar Quarto
                </button>
              )}

              {/* Líder das camareiras (e gestor): avalia a arrumação feita em qualquer quarto. */}
              {podeVistoriar && (
                <button
                  onClick={() => setAvaliarPara(q)}
                  className="w-full py-2.5 rounded-xl font-bold text-sm border-2 border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-800 flex items-center justify-center gap-2"
                >
                  ⭐ Avaliar arrumação
                </button>
              )}

              {/* Botafogo e Ipanema: a camareira faz o check-out e a Recepção confere. */}
              {q.guest_name &&
                q.guest_name !== "Quarto Vazio" &&
                // Só quem sai hoje (GERAL ou GERAL com check-in); evita fazer check-out de hóspede que fica.
                ["GERAL", "GERAL - CHECK-IN"].includes(formatTaskLabel(q.assigned_task)) && (
                  <button
                    onClick={() => fazerCheckoutCloudbeds(q)}
                    disabled={checkoutLoading === `${q.property}-${q.room_number}`}
                    className="w-full py-3 rounded-xl font-black text-sm uppercase tracking-wider bg-gradient-to-br from-rose-600 to-red-700 hover:from-rose-700 hover:to-red-800 text-white flex items-center justify-center gap-2 shadow-md shadow-red-500/30 disabled:opacity-60 disabled:cursor-not-allowed transition-all"
                    title="Fazer check-out do hóspede diretamente no Cloudbeds"
                  >
                    <LogOut size={16} />
                    {checkoutLoading === `${q.property}-${q.room_number}`
                      ? "Fazendo check-out..."
                      : "Check-out no Cloudbeds"}
                  </button>
                )}

              {(() => {
                const chave = `${q.property}-${q.room_number}`;
                const media = selectedMedia[chave];
                const enviando = !!enviandoComentario[chave];
                const savedUrl = q.comment_media_url ? midiaSignedUrls[q.comment_media_url] : null;
                const textoAtual = comentarios[chave] ?? q.room_comment ?? "";
                return (
                  <div className="flex flex-col gap-2 w-full mt-3">
                    {/* Mídia já salva (thumbnail) */}
                    {!media && q.comment_media_url && (
                      <div className="relative w-16 h-16 rounded-md overflow-hidden border border-slate-200 bg-slate-100">
                        {q.comment_media_type === "video" ? (
                          savedUrl ? (
                            <a
                              href={savedUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="w-full h-full flex items-center justify-center text-slate-500"
                              title="Abrir vídeo"
                            >
                              <Film className="w-6 h-6" />
                            </a>
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-400">
                              <Film className="w-6 h-6" />
                            </div>
                          )
                        ) : savedUrl ? (
                          <a href={savedUrl} target="_blank" rel="noreferrer">
                            <img src={savedUrl} alt="Anexo" className="w-full h-full object-cover" />
                          </a>
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-400 text-[10px]">
                            ...
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={async () => {
                            if (!window.confirm("Deseja realmente apagar esta imagem/vídeo?")) return;
                            try {
                              const { error } = await supabase
                                .from("room_housekeeping")
                                .update({
                                  comment_media_url: null,
                                  comment_media_type: null,
                                  updated_at: new Date().toISOString(),
                                } as any)
                                .eq("property", q.property)
                                .eq("room_number", q.room_number);
                              if (error) throw error;
                              toast.success("Mídia removida com sucesso");
                            } catch (err) {
                              toast.error("Falha ao remover mídia");
                            }
                          }}
                          className="absolute top-0 right-0 bg-red-600 text-white p-1 shadow-sm hover:bg-red-700 transition-colors"
                          title="Apagar imagem/vídeo"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    )}

                    {/* Preview da mídia recém-selecionada */}
                    {media && (
                      <div className="relative w-16 h-16 rounded-md overflow-hidden border border-slate-200 bg-slate-100">
                        {media.kind === "foto" ? (
                          <img src={media.preview} alt="Prévia" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-500">
                            <Film className="w-6 h-6" />
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => removeMedia(q)}
                          className="absolute top-0 right-0 bg-red-500 text-white rounded-bl-md p-0.5"
                          aria-label="Remover mídia"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    )}

                    {/* Botões câmera / vídeo */}
                    <div className="flex items-center gap-2">
                      <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        className="hidden"
                        id={`photo-${chave}`}
                        disabled={enviando}
                        onChange={(e) => {
                          handleMediaSelect(q, "foto", e.target.files?.[0] ?? null);
                          e.target.value = "";
                        }}
                      />
                      <label
                        htmlFor={`photo-${chave}`}
                        className={cn(
                          "cursor-pointer flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium rounded-md transition-colors",
                          enviando && "opacity-50 pointer-events-none",
                        )}
                      >
                        <Camera className="w-4 h-4" />
                        Tirar Foto
                      </label>

                      <input
                        type="file"
                        accept="video/*"
                        capture="environment"
                        className="hidden"
                        id={`video-${chave}`}
                        disabled={enviando}
                        onChange={(e) => {
                          handleMediaSelect(q, "video", e.target.files?.[0] ?? null);
                          e.target.value = "";
                        }}
                      />
                      <label
                        htmlFor={`video-${chave}`}
                        className={cn(
                          "cursor-pointer flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium rounded-md transition-colors",
                          enviando && "opacity-50 pointer-events-none",
                        )}
                      >
                        <Video className="w-4 h-4" />
                        Gravar Vídeo (15s)
                      </label>
                    </div>

                    {/* Campo de comentário + botão enviar */}
                    <div className="flex items-end gap-2">
                      <textarea
                        value={textoAtual}
                        disabled={enviando}
                        onChange={(e) =>
                          setComentarios((prev) => ({
                            ...prev,
                            [chave]: e.target.value,
                          }))
                        }
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            enviarComentario(q);
                          }
                        }}
                        placeholder={
                          enviando
                            ? "Salvando..."
                            : "Adicionar comentário ou observação do quarto..."
                        }
                        rows={2}
                        className="flex-1 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-blue-400 outline-none p-3 resize-none text-slate-700 disabled:opacity-60"
                      />
                      <button
                        type="button"
                        onClick={() => enviarComentario(q)}
                        disabled={enviando || (!textoAtual.trim() && !media)}
                        className="shrink-0 h-10 w-10 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white flex items-center justify-center transition-colors"
                        aria-label="Enviar comentário"
                      >
                        {enviando ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Send className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                );
              })()}
            </div>
            );
          })
        )}
      </div>

      {selecionarPara && (
        <div
          className="fixed inset-0 bg-black/60 z-50 flex items-end sm:items-center justify-center p-4"
          onClick={() => setSelecionarPara(null)}
        >
          <div
            className="bg-white rounded-2xl w-full max-w-md max-h-[80vh] overflow-hidden flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b">
              <div>
                <h3 className="font-black text-slate-800">Quem vai fazer o serviço?</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Quarto {/^apt/i.test(selecionarPara.room_number) ? "" : "APT "}{selecionarPara.room_number} — INJOY {selecionarPara.property}
                </p>
              </div>
              <button
                onClick={() => setSelecionarPara(null)}
                className="p-2 rounded-lg hover:bg-slate-100"
                aria-label="Fechar"
              >
                <X size={18} />
              </button>
            </div>
            <div className="overflow-y-auto p-3 space-y-2">
              {funcionarios.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-6">
                  Nenhuma funcionária cadastrada.
                </p>
              ) : (
                funcionarios.map((f) => (
                  <button
                    key={f.id}
                    onClick={() => iniciarServico(selecionarPara, f.nome)}
                    className="w-full flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:border-blue-500 hover:bg-blue-50 transition-colors text-left"
                  >
                    <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                      {f.nome.charAt(0).toUpperCase()}
                    </div>
                    <span className="font-semibold text-slate-800 text-sm"><NomeCor funcionarioId={f.id} nome={f.nome} /></span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {dndPara && (
        <DndModal
          open={!!dndPara}
          onClose={() => setDndPara(null)}
          unidade={dndPara.property}
          roomNumber={dndPara.room_number}
          camareiraName={dndPara.assigned_camareira ?? nomeAutomatico}
          taskName={dndPara.assigned_task}
          startedAt={dndPara.service_started_at}
          comment={
            comentarios[`${dndPara.property}-${dndPara.room_number}`] ??
            dndPara.room_comment
          }
        />
      )}

      {avaliarPara && me?.userId && (
        <AvaliarArrumacaoModal
          open={!!avaliarPara}
          onClose={() => setAvaliarPara(null)}
          property={avaliarPara.property}
          roomNumber={avaliarPara.room_number}
          avaliadoraNome={me.funcionario?.nome ?? me.email ?? "Líder"}
          userId={me.userId}
        />
      )}

      {vistoriaPara && (
        <VistoriaModal
          open={!!vistoriaPara}
          onClose={() => setVistoriaPara(null)}
          onSuccess={() => carregar()}
          unidade={vistoriaPara.property}
          roomNumber={vistoriaPara.room_number}
        />
      )}

      <ExtraTasksModal
        open={extraTasksOpen}
        onClose={() => setExtraTasksOpen(false)}
        unidade={unidadeAtiva}
        camareiraName={nomeAutomatico ?? ""}
      />

      <LaundryModal
        open={laundryOpen}
        onClose={() => setLaundryOpen(false)}
        unidade={unidadeAtiva}
        camareiraName={nomeAutomatico ?? ""}
      />

      <RetiradaAlmoxarifadoModal
        open={almoxarifadoOpen}
        onClose={() => setAlmoxarifadoOpen(false)}
        unidade={unidadeAtiva}
        funcionarioName={nomeAutomatico ?? ""}
      />

      <SolicitarCompraModal
        open={compraOpen}
        onClose={() => setCompraOpen(false)}
        unidade={unidadeAtiva}
        origem="camareira"
      />



      <RecadoRecepcaoModal
        open={recadoRecepcaoOpen}
        onClose={() => setRecadoRecepcaoOpen(false)}
        unidade={unidadeAtiva}
        autorNome={nomeAutomatico ?? ""}
      />

      <HistoricoLimpezaModal
        open={historicoOpen}
        onClose={() => setHistoricoOpen(false)}
        unidade={unidadeAtiva}
      />

      <EstoqueGeralModal
        open={estoqueGeralOpen}
        onClose={() => setEstoqueGeralOpen(false)}
        unidade={unidadeAtiva}
      />

      <TarefasExtrasModal
        open={tarefasExtrasOpen}
        onClose={() => {
          setTarefasExtrasOpen(false);
          setTarefasExtrasInitial(null);
        }}
        unidade={unidadeAtiva}
        camareiraName={nomeAutomatico ?? ""}
        initialCategory={tarefasExtrasInitial}
      />

    </div>
  );
}

function TarefaExtraCard({
  cat,
  unidade,
  overdue,
  onClick,
}: {
  cat: (typeof TAREFAS_EXTRAS_CATEGORIES)[number];
  unidade: string;
  overdue: boolean;
  onClick: () => void;
}) {
  const Icon = cat.icon;
  const items = useTarefasExtrasItems(unidade, cat.key, cat.defaults);
  return (
    <button
      onClick={onClick}
      className={cn(
        "group relative overflow-hidden rounded-xl p-3 text-left text-white shadow-lg transition-all hover:scale-[1.03] active:scale-[0.98] ring-2 bg-gradient-to-br",
        cat.gradient,
        overdue ? "ring-red-400" : "ring-white/30",
      )}
    >
      {overdue && (
        <span
          className="absolute top-1.5 right-1.5 flex h-3 w-3"
          title="Tarefa em atraso"
          aria-label="Tarefa em atraso"
        >
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500 ring-2 ring-white" />
        </span>
      )}
      <div className="flex items-center gap-2">
        <div className="p-2 rounded-lg bg-white/20 backdrop-blur-sm shrink-0">
          <Icon size={18} />
        </div>
        <div className="min-w-0">
          <p className="text-[9px] font-bold uppercase tracking-widest opacity-90">Checklist</p>
          <p className="text-[12px] sm:text-sm font-black leading-tight break-words">{cat.label}</p>
          <p className="text-[10px] opacity-90">{items.length} {items.length === 1 ? "item" : "itens"}</p>
        </div>
      </div>
    </button>
  );
}
