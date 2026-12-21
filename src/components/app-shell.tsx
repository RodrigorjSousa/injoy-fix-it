import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { AvisoNovaVersao } from "@/components/aviso-nova-versao";
import { PlusCircle, LayoutGrid, Snowflake, LogOut, MessageSquare, ConciergeBell, BedDouble, Wrench, LayoutDashboard, ShieldCheck, ChevronDown, BarChart3, Building2, MoreHorizontal, ClipboardList, Package, GlassWater, Cog, Trophy, Key, CalendarDays, Fingerprint, TabletSmartphone, Gauge, CreditCard, Star, MessageCircle, History, HandCoins, Network } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import injoyLogo from "@/assets/injoy-logo.png.asset.json";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { useMe } from "@/lib/store";
import { usePermissaoBonificacao } from "@/lib/bonificacao";
import { usePermissaoPrevisao } from "@/lib/previsao-reforco";
import { usePermissaoEscalaRecepcao } from "@/lib/escala-recepcao";
import { usePermissaoReservas } from "@/lib/reservas/use-reservas";
import { ContadorReservas, usePiscaReservas } from "@/components/reservas/pisca-reservas";
import { PwaInstallPrompt } from "@/components/pwa-install-prompt";
import { BotaoVoltar } from "@/components/botao-voltar";
import { PushNotificationsButton } from "@/components/push-notifications-button";
import { useUnidade } from "@/lib/unidade-context";
import { TELA_BY_KEY } from "@/lib/telas-catalog";
import type { Unidade } from "@/lib/store";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";

type Me = ReturnType<typeof useMe>["data"];
type NavChild = { to: string; label: string; icon: typeof PlusCircle; exact?: boolean };
type NavItem = {
  to?: string;
  label: string;
  icon: typeof PlusCircle;
  exact?: boolean;
  show?: (me: Me) => boolean;
  children?: NavChild[];
};

// admin = gestor OR admin role (mantém acesso dos gestores existentes)
const isAdmin = (me: Me) => !!me && (me.isGestor || me.isAdmin);
const isTecnicoAC = (me: Me) =>
  !!me && me.isFuncionario && !!me.funcionario?.categorias?.includes("Ar condicionado");

// Permissões individuais por funcionário (definidas em EQUIPE).
// Se o funcionário tiver `telasPermitidas` configurado, ele passa a valer sobre as regras de papel.
type TelaKey = "servicos" | "manutencao" | "recepcao" | "camareiras" | "preventiva" | "painel";
const ALWAYS_ALLOWED_TELAS: TelaKey[] = ["painel", "servicos", "preventiva", "manutencao", "recepcao", "camareiras"];
const MOBILE_PRIORITY: Record<string, number> = {
  ponto: -1,
  gestor: 0,
  painel: 1,
  servicos: 2,
  preventiva: 3,
  manutencao: 4,
  recepcao: 5,
  reservas: 5,
  camareiras: 6,
  chat: 7,
};

const telaKeyFromPath = (path: string) => path.replace(/^\//, "").split("/")[0] ?? path;

const temPermissaoIndividual = (me: Me, tela: TelaKey) => {
  const lista = me?.funcionario?.telasPermitidas;
  if (!lista) return null; // não configurado — usa fallback por papel
  return lista.includes(tela);
};

const requiredTelaKeys = (me: Me): TelaKey[] =>
  ALWAYS_ALLOWED_TELAS.filter((tela) => {
    if (tela === "servicos") return podeServicos(me);
    if (tela === "manutencao") return podeManutencao(me);
    if (tela === "recepcao") return podeRecepcao(me);
    if (tela === "camareiras") return podeCamareira(me);
    if (tela === "preventiva") return podePreventiva(me);
    if (tela === "painel") return podePainel(me);
    return false;
  });

// Abas condicionais por papel (fallback quando não há permissão individual)
const podeRecepcao = (me: Me) => {
  const ind = temPermissaoIndividual(me, "recepcao");
  if (ind !== null) return ind || isAdmin(me);
  return isAdmin(me) || !!me?.isRecepcao;
};
const podeCamareira = (me: Me) => {
  const ind = temPermissaoIndividual(me, "camareiras");
  if (ind !== null) return ind || isAdmin(me);
  return isAdmin(me) || !!me?.isCamareira;
};
const podePreventiva = (me: Me) => {
  const ind = temPermissaoIndividual(me, "preventiva");
  if (ind !== null) return ind || isAdmin(me);
  return isAdmin(me) || isTecnicoAC(me);
};
const podeServicos = (me: Me) => {
  const ind = temPermissaoIndividual(me, "servicos");
  if (ind !== null) return ind || isAdmin(me);
  return true;
};
const podeManutencao = (me: Me) => {
  const ind = temPermissaoIndividual(me, "manutencao");
  if (ind !== null) return ind || isAdmin(me);
  return isAdmin(me) || (!!me?.isFuncionario && !me?.isRecepcao && !me?.isCamareira);
};
const podePainel = (me: Me) => {
  const ind = temPermissaoIndividual(me, "painel");
  if (ind !== null) return ind && !isAdmin(me);
  return !isAdmin(me) && (!!me?.isRecepcao || !!me?.isCamareira || (!!me?.isFuncionario && !me?.isRecepcao && !me?.isCamareira));
};
// Bonificação: o item é incluído abaixo conforme a lista de acessos do banco
// (Bonificação › Acessos), e não mais pelo nome do funcionário.
const BONIFICACAO_NAV: NavItem = { to: "/bonificacao", label: "Bonificação", icon: Trophy };
const PREVISAO_NAV: NavItem = { to: "/previsao-carga", label: "Previsão de Carga", icon: Gauge };
const ESCALA_NAV: NavItem = { to: "/escala", label: "Escala", icon: CalendarDays };
const RESERVAS_NAV: NavItem = { to: "/reservas", label: "Reservas", icon: CreditCard };


const ALL_NAV: NavItem[] = [
  // Comuns a todos
  { to: "/ponto", label: "Bater Ponto", icon: Fingerprint, show: (me) => !!me },
  { to: "/minha-escala", label: "Minha Escala", icon: CalendarDays, show: (me) => !!me && !isAdmin(me) },
  { to: "/meus-adiantamentos", label: "Meus adiantamentos", icon: HandCoins, show: (me) => !!me && !isAdmin(me) },
  { to: "/servicos", label: "Serviços", icon: Wrench, show: podeServicos },
  { to: "/manutencao", label: "Manutenção", icon: Cog, show: podeManutencao },
  // Condicionais
  { to: "/recepcao", label: "Recepção", icon: ConciergeBell, show: podeRecepcao },
  { to: "/whatsapp", label: "WhatsApp (assistente)", icon: MessageCircle, show: (me) => !isAdmin(me) && podeRecepcao(me) },
  { to: "/painel", label: "PAINEL", icon: LayoutGrid, show: podePainel },
  { to: "/camareiras", label: "Camareiras", icon: BedDouble, show: podeCamareira },
  { to: "/preventiva", label: "Preventiva AC", icon: Snowflake, show: podePreventiva },
  { to: "/almoxarifado", label: "Almoxarifado", icon: Package, show: (me) => !isAdmin(me) && !!me?.isRecepcao },
  { to: "/chat", label: "Chat", icon: MessageSquare },

  // Somente admin
  {
    label: "ÁREA DO GESTOR",
    icon: ShieldCheck,
    show: isAdmin,
    children: [
      { to: "/gestor", label: "INÍCIO DA ÁREA", icon: ShieldCheck, exact: true },
      { to: "/painel", label: "PAINEL", icon: LayoutGrid },
      
      { to: "/gestao", label: "GESTÃO", icon: BarChart3 },
      { to: "/preventiva", label: "PREVENTIVA AC", icon: Snowflake },
      { to: "/relatorio-operacoes", label: "LAVANDERIA", icon: ClipboardList },
      { to: "/bonificacao", label: "BONIFICAÇÃO", icon: Trophy },
      { to: "/almoxarifado", label: "ALMOXARIFADO", icon: Package },
      { to: "/frigobar", label: "FRIGOBAR", icon: GlassWater },
      { to: "/check-in-digital", label: "CHECK IN DIGITAL", icon: Key },
      { to: "/gestor/totem", label: "TOTEM", icon: TabletSmartphone },
      { to: "/gestao-boas-vindas", label: "BOAS-VINDAS", icon: LayoutGrid },
      { to: "/configuracoes", label: "EQUIPE", icon: PlusCircle },
      { to: "/gestor/escala", label: "ESCALA", icon: CalendarDays },
      { to: "/gestor/previsao-carga", label: "PREVISÃO DE CARGA", icon: Gauge },
      { to: "/gestor/ponto", label: "PONTO FACIAL", icon: Fingerprint },

    ],
  },
];

const MENU_GESTOR: NavItem = {
  label: "ÁREA DO GESTOR",
  icon: ShieldCheck,
  children: [
    { to: "/gestor", label: "INÍCIO DA ÁREA", icon: ShieldCheck, exact: true },
    { to: "/gestor/rendimento", label: "RENDIMENTO POR UNIDADE", icon: BarChart3 },
    { to: "/gestor/qualidade-arrumacao", label: "QUALIDADE DA ARRUMAÇÃO", icon: Star },
    { to: "/gestor/historico-camareiras", label: "HISTÓRICO DAS CAMAREIRAS", icon: History },
    { to: "/gestor/tecnico", label: "TÉCNICO (REDE)", icon: Network },
  ],
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: me } = useMe();

  // Se o funcionário tem uma lista personalizada de telas em EQUIPE,
  // ela substitui a navegação de topo (o grupo ADMINISTRADOR continua só para admins).
  const listaCustom = me?.funcionario?.telasPermitidas ?? null;
  const { data: permBonif } = usePermissaoBonificacao();
  const { data: permPrevisao } = usePermissaoPrevisao();
  const { data: permEscala } = usePermissaoEscalaRecepcao();
  const { data: permReservas } = usePermissaoReservas();
  // Reserva nova na lista de cobrança: o botão Reservas pisca na cor da modalidade até ser aberto.
  const pisca = usePiscaReservas();
  const piscaEm = (to?: string) => to === "/reservas" && pisca.ativo;
  const navBase: NavItem[] = (() => {
    // Gestor/admin: a lateral fica só com ÁREA DO GESTOR › INÍCIO DA ÁREA. As demais telas
    // (inclusive Recepção, Camareiras e Manutenção) abrem pelos cards de Atalhos do Início da Área.
    // Gestor não bate ponto nem tem escala, então Bater Ponto e Minha Escala não aparecem.
    if (isAdmin(me)) return [MENU_GESTOR];
    if (listaCustom && !isAdmin(me)) {
      const keys = Array.from(new Set([...listaCustom, ...requiredTelaKeys(me), "chat"]));
      const custom: NavItem[] = keys
        .map((k) => TELA_BY_KEY[k])
        .filter((t): t is NonNullable<typeof t> => !!t)
        .map((t) => ({ to: t.path, label: t.label, icon: t.icon }));
      const minhaEscala = ALL_NAV.find((n) => n.to === "/minha-escala");
      const baterPonto = ALL_NAV.find((n) => n.to === "/ponto");
      const meusAdiant = ALL_NAV.find((n) => n.to === "/meus-adiantamentos");
       const admin = ALL_NAV.find((n) => n.label === "ÁREA DO GESTOR" && (!n.show || n.show(me)));
      return [...(baterPonto ? [baterPonto] : []), ...(minhaEscala ? [minhaEscala] : []), ...(meusAdiant ? [meusAdiant] : []), ...custom.filter((n) => n.to !== "/ponto"), ...(admin ? [admin] : [])];
    }
    return ALL_NAV.filter((n) => !n.show || n.show(me));
  })();
  // Bonificação aparece para quem o gestor liberou, mesmo com lista personalizada.
  // Previsão de Carga: Recepção ou quem o gestor liberar em Equipe (regra no banco).
  const nav: NavItem[] = (() => {
    let lista = navBase.filter((n) => n.to !== "/bonificacao" && n.to !== "/previsao-carga" && n.to !== "/reservas" && n.to !== "/escala");
    const antesDoChat = (item: NavItem) => {
      const idxChat = lista.findIndex((n) => n.to === "/chat");
      const pos = idxChat >= 0 ? idxChat : lista.length;
      lista = [...lista.slice(0, pos), item, ...lista.slice(pos)];
    };
    if (me && !isAdmin(me) && permBonif?.podeRegistrar) antesDoChat(BONIFICACAO_NAV);
    if (me && !isAdmin(me) && permPrevisao) antesDoChat(PREVISAO_NAV);
    // Escala (só ver + incluir freelancer): quem o banco libera (Recepção, ou quem tem a tela em Equipe).
    if (me && !isAdmin(me) && permEscala) antesDoChat(ESCALA_NAV);
    // Reservas: logo depois de Recepção (quem o banco libera; gestor abre pelos Atalhos).
    if (me && !isAdmin(me) && permReservas?.ve) {
      const idxRecepcao = lista.findIndex((n) => n.to === "/recepcao");
      if (idxRecepcao >= 0) lista = [...lista.slice(0, idxRecepcao + 1), RESERVAS_NAV, ...lista.slice(idxRecepcao + 1)];
      else antesDoChat(RESERVAS_NAV);
    }
    return lista;
  })();

  const isActive = (to: string, exact?: boolean) =>
    exact ? pathname === to : pathname === to || pathname.startsWith(to + "/");

  const groupActive = (item: NavItem) =>
    !!item.children?.some((c) => isActive(c.to, c.exact));

  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});
  const isGroupOpen = (item: NavItem) =>
    openGroups[item.label] ?? (groupActive(item) || item === MENU_GESTOR);

  const toggleGroup = (label: string, defaultOpen: boolean) =>
    setOpenGroups((s) => ({ ...s, [label]: !(s[label] ?? defaultOpen) }));

  // Lista plana para mobile: mostra até 4 atalhos e coloca todo o restante no "Mais".
  // Isso garante que telas liberadas individualmente (ex.: Preventiva AC) nunca fiquem escondidas.
  const mobileNavItems: NavChild[] = nav
    .flatMap((n) =>
      n.children
        ? n.children.map((child) => ({
            ...child,
            label: child.to === "/gestor" ? "Gestor" : child.label,
          }))
        : n.to
         ? [{ to: n.to, label: n.to === "/gestor" ? "Gestor" : n.label, icon: n.icon, exact: n.exact }]
        : [],
    )
    .filter(
      (item, index, items) =>
        items.findIndex((candidate) => candidate.to === item.to) === index,
    )
    .sort((a, b) => {
      const pa = MOBILE_PRIORITY[telaKeyFromPath(a.to)] ?? 99;
      const pb = MOBILE_PRIORITY[telaKeyFromPath(b.to)] ?? 99;
      return pa === pb ? 0 : pa - pb;
    });
  const mobileNav = mobileNavItems.slice(0, 4);
  const mobileMoreNav = mobileNavItems.slice(4);
  // Reservas caiu dentro do "Mais": quem pisca é o botão Mais.
  const reservasNoMais = pisca.ativo && mobileMoreNav.some((c) => c.to === "/reservas");

  // Unidade ativa vinda do contexto global
  const { unidade, setUnidade, unidades: UNIDADES } = useUnidade();

  // Sheet "Mais" (mobile) — links restantes permitidos para o usuário
  const [maisOpen, setMaisOpen] = useState(false);
  const showMais = mobileMoreNav.length > 0;
  const moreActive = mobileMoreNav.some((item) => isActive(item.to, item.exact));

  const handleSignOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  };


  return (
    <div className="min-h-screen bg-background text-foreground">
      <AvisoNovaVersao />
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 w-64 flex-col bg-sidebar text-sidebar-foreground">
        <Link
          to="/"
          className="px-6 py-6 flex items-center gap-3 border-b border-sidebar-border cursor-pointer hover:opacity-80 transition-all"
        >
          <div className="h-11 w-11 rounded-xl bg-white shadow-sm overflow-hidden grid place-items-center">
            <img src={injoyLogo.url} alt="INJOY" className="h-9 w-9 object-contain" />
          </div>
          <span className="text-xl font-bold tracking-wider text-sidebar-foreground">INJOY</span>
        </Link>

        {/* Voltar à tela anterior (fica na lateral para não cobrir o topo das telas) */}
        <div className="px-4 pt-4 empty:hidden">
          <BotaoVoltar className="w-full justify-center border-sidebar-border bg-sidebar-accent/40 text-sidebar-foreground hover:bg-sidebar-accent/70" />
        </div>

        <div className="px-4 pt-4 pb-2">
          <label className="text-[10px] font-semibold uppercase tracking-wider text-sidebar-foreground/50 mb-1.5 flex items-center gap-1.5">
            <Building2 className="h-3 w-3" />
            Unidade
          </label>
          <div className="relative">
            <select
              value={unidade}
              onChange={(e) => setUnidade(e.target.value as Unidade)}
              className="w-full appearance-none rounded-lg bg-sidebar-accent/40 border border-sidebar-border text-sidebar-foreground text-sm font-medium px-3 py-2 pr-8 cursor-pointer hover:bg-sidebar-accent/70 transition-colors focus:outline-none focus:ring-2 focus:ring-sidebar-primary/40"
            >
              {UNIDADES.map((u) => (
                <option key={u} value={u} className="bg-sidebar text-sidebar-foreground">
                  {u}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-sidebar-foreground/60" />
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {nav.map((item) => {
            const Icon = item.icon;
            if (item.children) {
              const gActive = groupActive(item);
              const open = isGroupOpen(item);
              return (
                <div key={item.label}>
                  <button
                    type="button"
                    onClick={() => toggleGroup(item.label, gActive)}
                    className={cn(
                      "w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
                      gActive
                        ? "text-sidebar-foreground"
                        : "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground text-sidebar-foreground/80",
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate flex-1 text-left">{item.label}</span>
                    <ChevronDown
                      className={cn("h-4 w-4 shrink-0 transition-transform", open && "rotate-180")}
                    />
                  </button>
                  {open && (
                    <div className="mt-1 ml-3 pl-3 border-l border-sidebar-border space-y-1">
                      {item.children.map((c) => {
                        const active = isActive(c.to, c.exact);
                        const CIcon = c.icon;
                        return (
                          <Link
                            key={c.to}
                            to={c.to}
                            className={cn(
                              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                              active
                                ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm"
                                : "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground text-sidebar-foreground/80",
                            )}
                          >
                            <CIcon className="h-4 w-4 shrink-0" />
                            <span className="truncate">{c.label}</span>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            }
            const active = isActive(item.to!, item.exact);
            const piscando = piscaEm(item.to);
            return (
              <Link
                key={item.to}
                to={item.to!}
                title={piscando ? pisca.descricao : undefined}
                style={piscando ? pisca.style : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
                  active
                    ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm"
                    : "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground text-sidebar-foreground/80",
                  piscando && cn(pisca.className, "font-bold"),
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
                {piscando && (
                  <>
                    <ContadorReservas pisca={pisca} className="ml-auto" />
                    <span className="sr-only">{pisca.descricao}</span>
                  </>
                )}
              </Link>
            );
          })}
        </nav>
        <div className="p-3 border-t border-sidebar-border space-y-2">
          <PushNotificationsButton className="w-full justify-center" />
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span>Sair</span>
          </button>
          <div className="px-3 pt-1 text-xs text-sidebar-foreground/50">v1.0</div>
        </div>

      </aside>

      {/* Mobile top bar */}
      <header className="lg:hidden sticky top-0 z-30 bg-card/95 backdrop-blur border-b border-border px-4 py-3 flex items-center gap-3">
        <BotaoVoltar compacto />
        <Link to="/" className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-all">
          <div className="h-10 w-10 rounded-lg bg-white shadow-sm overflow-hidden grid place-items-center">
            <img src={injoyLogo.url} alt="INJOY" className="h-8 w-8 object-contain" />
          </div>
          <span className="text-lg font-bold tracking-wider">INJOY</span>
        </Link>
        <div className="min-w-0 flex-1 flex items-center gap-2">

          <div className="relative">
            <select
              value={unidade}
              onChange={(e) => setUnidade(e.target.value as Unidade)}
              aria-label="Unidade"
              className="appearance-none rounded-md bg-muted/60 border border-border text-foreground text-xs font-medium pl-6 pr-6 py-1.5 cursor-pointer hover:bg-muted transition-colors focus:outline-none focus:ring-2 focus:ring-primary/40"
            >
              {UNIDADES.map((u) => (
                <option key={u} value={u}>{u}</option>
              ))}
            </select>
            <Building2 className="pointer-events-none absolute left-1.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <ChevronDown className="pointer-events-none absolute right-1 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          </div>
        </div>
        <PushNotificationsButton compact />
        <button
          onClick={handleSignOut}
          aria-label="Sair"
          className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
        >
          <LogOut className="h-5 w-5" />
        </button>

      </header>

      {/* Main */}
      <main className={cn("lg:pl-64 pb-24 lg:pb-0", pathname === "/manutencao" && "flex-1 w-full")}>
        <div className={pathname === "/manutencao" ? "flex-1 w-full" : "mx-auto max-w-6xl px-4 sm:px-6 lg:px-10 py-6 lg:py-10"}>{children}</div>
      </main>

      {/* Mobile bottom nav */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-card/95 backdrop-blur border-t border-border">
        <div
          className={cn(
            "grid",
            (() => {
              const total = mobileNav.length + (showMais ? 1 : 0);
              return total <= 2
                ? "grid-cols-2"
                : total === 3
                  ? "grid-cols-3"
                  : total === 4
                    ? "grid-cols-4"
                    : "grid-cols-5";
            })(),
          )}
        >
          {mobileNav.map((item) => {
            const active = isActive(item.to, item.exact);
            const Icon = item.icon;
            const piscando = piscaEm(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                style={piscando ? pisca.style : undefined}
                className={cn(
                  "relative flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium transition-colors",
                  active ? "text-primary" : "text-muted-foreground",
                  piscando && cn(pisca.className, "rounded-xl font-bold"),
                )}
              >
                <Icon className={cn("h-5 w-5", active && "scale-110")} />
                <span className="truncate max-w-[72px]">{item.label}</span>
                {piscando && (
                  <>
                    <ContadorReservas pisca={pisca} className="absolute right-2 top-1" />
                    <span className="sr-only">{pisca.descricao}</span>
                  </>
                )}
              </Link>
            );
          })}
          {showMais && (
            <button
              type="button"
              onClick={() => setMaisOpen(true)}
              style={reservasNoMais ? pisca.style : undefined}
              className={cn(
                "relative flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium transition-colors",
                maisOpen || moreActive ? "text-primary" : "text-muted-foreground",
                reservasNoMais && cn(pisca.className, "rounded-xl font-bold"),
              )}
              aria-label={reservasNoMais ? `Mais opções. ${pisca.descricao}` : "Mais opções"}
            >
              <MoreHorizontal className="h-5 w-5" />
              <span className="truncate max-w-[72px]">Mais</span>
              {reservasNoMais && <ContadorReservas pisca={pisca} className="absolute right-2 top-1" />}
            </button>
          )}
        </div>
      </nav>

      {/* Mais — gaveta com links restantes permitidos (mobile) */}
      {showMais && (
        <Sheet open={maisOpen} onOpenChange={setMaisOpen}>
          <SheetContent side="bottom" className="rounded-t-2xl">
            <SheetHeader className="text-left">
              <SheetTitle className="flex items-center gap-2 text-base">
                <MoreHorizontal className="h-4 w-4 text-primary" />
                Mais opções
              </SheetTitle>
              <SheetDescription>
                Acesso rápido às demais telas liberadas para este usuário.
              </SheetDescription>
            </SheetHeader>
            <div className="mt-4 space-y-1">
              {mobileMoreNav.map((c) => {
                const active = isActive(c.to, c.exact);
                const CIcon = c.icon;
                const piscando = piscaEm(c.to);
                return (
                  <Link
                    key={c.to}
                    to={c.to}
                    onClick={() => setMaisOpen(false)}
                    style={piscando ? pisca.style : undefined}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition-colors",
                      active
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted/40 hover:bg-muted text-foreground",
                      piscando && pisca.className,
                    )}
                  >
                    <CIcon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{c.label}</span>
                    {piscando && (
                      <>
                        <ContadorReservas pisca={pisca} className="ml-auto" />
                        <span className="sr-only">{pisca.descricao}</span>
                      </>
                    )}
                  </Link>
                );
              })}
            </div>
          </SheetContent>
        </Sheet>
      )}

      <PwaInstallPrompt />
    </div>
  );
}
