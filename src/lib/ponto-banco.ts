// Banco de horas e horas extras do ponto interno.
//
// Regras (definidas pelo gestor em 07/10/2026):
// * Dia de TRABALHO na escala: o que passar do previsto é extra 50%; o que
//   faltar é débito no banco. Tolerância da CLT (art. 58 §1º): variações de até
//   5 min na entrada e na saída, somando no máximo 10 min no dia, são ignoradas.
// * Trabalho em dia que NÃO é de trabalho na escala (folga, plantão extra, sem
//   escala): domingo ou feriado → tudo é extra 100%; outros dias (ex.: sábado da
//   manutenção) → tudo é extra 50%. Domingo que já é dia de trabalho na escala não gera 100%.
// * Feriado que é dia de TRABALHO na escala (07/12/2026): para quem NÃO é 12x36 (5x2, 6x1), as
//   horas trabalhadas no feriado são extra 100% e não faltar nele não gera débito (feriado é
//   descanso remunerado, Lei 605/49 art. 9º). No 12x36 o feriado já é compensado (CLT art. 59-A)
//   e o dia segue normal. Sem o tipo de escala, vale a regra antiga por setor: só a manutenção.
// * Compensação no mesmo dia (07/12/2026): o que conta é o total trabalhado contra o previsto.
//   Chegou 20 min atrasado e saiu 20 min depois: não deve nada (aparece "atraso compensado"); o
//   que passar disso é extra. No modo "Paga extra" a compensação vale no mês: o débito que
//   sobrar é abatido das extras 50% do mês e o resto é DESCONTADO na folha (não vai ao banco).
// * Atestado e férias abonam o dia. Falta (escala "falta" ou dia passado sem
//   registro) vira débito das horas previstas.
// * Por pessoa, o gestor escolhe: "banco" (extras entram no banco, 1 hora por
//   1 hora) ou "pagamento" (extras são pagas; só os débitos vão para o banco).
// * Só funcionários fixos entram no banco; freelancers são pagos por plantão.
// * Justificativa aprovada com abono (pedido do funcionário): o dia não gera débito.
// * Adicional noturno (CLT art. 73): trabalho entre 22h e 5h (horário de Brasília), sem
//   o almoço; cada 52min30s conta como 1 hora (hora reduzida). Mostrado à parte para a
//   folha (o acréscimo de 20% é calculado pelo contador); não muda extras nem banco.
// * Alertas: jornada acima de 10 h no dia e interjornada abaixo de 11 h (CLT art. 66).
import type { PontoDiaRow } from "@/lib/ponto";

export type ModoBanco = "banco" | "pagamento";
export const MODO_LABEL: Record<ModoBanco, string> = {
  banco: "Banco de horas",
  pagamento: "Paga extra",
};

export const TOLERANCIA_MARCACAO_MIN = 5;
export const TOLERANCIA_DIA_MIN = 10;
export const JORNADA_MAXIMA_MIN = 600;
export const INTERJORNADA_MINIMA_MIN = 660;
/** Início padrão do banco para quem ainda não foi configurado. */
export const BANCO_INICIO_PADRAO = "2026-10-01";

export type ClasseDia =
  | "normal"
  | "folga_trabalhada"
  | "domingo_feriado"
  | "abonado"
  | "falta"
  | "incompleto"
  | "sem_registro";

export const CLASSE_LABEL: Record<ClasseDia, string> = {
  normal: "Dia normal",
  folga_trabalhada: "Folga trabalhada (50%)",
  domingo_feriado: "Domingo/feriado (100%)",
  abonado: "Abonado",
  falta: "Falta",
  incompleto: "Batidas incompletas",
  sem_registro: "Sem registro",
};

export type ResultadoDia = {
  classe: ClasseDia;
  trabalhado: number;
  previsto: number;
  extra50: number;
  extra100: number;
  debito: number;
  toleranciaAplicada: boolean;
  aviso: string | null;
  /** Minutos reais trabalhados entre 22h e 5h. */
  noturno: number;
  /** Os mesmos minutos convertidos em hora reduzida (52min30s = 60 min). */
  noturnoReduzido: number;
  jornadaLonga: boolean;
  abonoAplicado: boolean;
  /** Descanso desde a saída do dia anterior, quando menor que 11 h. */
  interjornadaMin: number | null;
  /** Atraso ou saída antecipada compensados por ficar além do horário no mesmo dia. */
  atrasoCompensado: number;
};

export type DiaPonto = Pick<
  PontoDiaRow,
  | "data"
  | "status_escala"
  | "feriado"
  | "entrada_prevista"
  | "saida_prevista"
  | "entrada_real"
  | "saida_real"
  | "almoco_saida"
  | "almoco_volta"
  | "minutos_trabalhados"
  | "minutos_previstos"
  | "falta_sem_registro"
  | "sem_saida"
  | "almoco_sem_volta"
>;

/** Dia da semana (0 = domingo) de uma data YYYY-MM-DD, sem depender do fuso. */
export function diaDaSemana(data: string): number {
  const [a, m, d] = data.slice(0, 10).split("-").map(Number);
  return new Date(Date.UTC(a, m - 1, d)).getUTCDay();
}

const minutosEntre = (a: string, b: string) =>
  Math.round(Math.abs(new Date(a).getTime() - new Date(b).getTime()) / 60000);

const vazio = (classe: ClasseDia, extra: Partial<ResultadoDia> = {}): ResultadoDia => ({
  classe,
  trabalhado: 0,
  previsto: 0,
  extra50: 0,
  extra100: 0,
  debito: 0,
  toleranciaAplicada: false,
  aviso: null,
  noturno: 0,
  noturnoReduzido: 0,
  jornadaLonga: false,
  abonoAplicado: false,
  interjornadaMin: null,
  atrasoCompensado: 0,
  ...extra,
});

const HORA_MS = 3600000;
const DIA_MS = 24 * HORA_MS;
/** Brasília sem horário de verão (desde 2019): UTC-3. */
const OFFSET_SP_MS = -3 * HORA_MS;

/** Minutos de [inicio, fim] que caem entre 22h e 5h no horário de Brasília. */
function minutosNoturnosIntervalo(inicio: string, fim: string): number {
  const a = new Date(inicio).getTime() + OFFSET_SP_MS;
  const b = new Date(fim).getTime() + OFFSET_SP_MS;
  if (!(b > a)) return 0;
  let total = 0;
  for (let d = Math.floor(a / DIA_MS) * DIA_MS - DIA_MS; d <= b; d += DIA_MS) {
    const ini = d + 22 * HORA_MS;
    const fimJanela = d + 29 * HORA_MS;
    total += Math.max(0, Math.min(b, fimJanela) - Math.max(a, ini));
  }
  return Math.round(total / 60000);
}

/** Noturno do dia: da entrada à saída, sem o intervalo de almoço. */
export function minutosNoturnos(
  r: Pick<DiaPonto, "entrada_real" | "saida_real" | "almoco_saida" | "almoco_volta">,
): { real: number; reduzido: number } {
  if (!r.entrada_real || !r.saida_real) return { real: 0, reduzido: 0 };
  let real = minutosNoturnosIntervalo(r.entrada_real, r.saida_real);
  if (r.almoco_saida && r.almoco_volta)
    real -= minutosNoturnosIntervalo(r.almoco_saida, r.almoco_volta);
  real = Math.max(0, real);
  return { real, reduzido: Math.round((real * 60) / 52.5) };
}

export type OpcoesDia = {
  abonado?: boolean;
  /** Feriado em dia de trabalho paga 100% (quem não é 12x36). */
  feriado100?: boolean;
};

export function calcularDia(r: DiaPonto, opcoes: OpcoesDia = {}): ResultadoDia {
  const base = calcularDiaBase(r, !!opcoes.feriado100);
  if (!opcoes.abonado) return base;
  if (base.classe === "falta")
    return { ...base, classe: "abonado", debito: 0, abonoAplicado: true, aviso: null };
  if (base.debito > 0) return { ...base, debito: 0, abonoAplicado: true };
  return base;
}

function calcularDiaBase(r: DiaPonto, feriado100 = false): ResultadoDia {
  const trabalhou = !!r.entrada_real;
  const previsto = Math.max(0, Math.round(r.minutos_previstos ?? 0));
  const domingoOuFeriado = r.feriado || diaDaSemana(r.data) === 0;
  const feriadoPago = feriado100 && !!r.feriado && r.status_escala === "trabalho";

  if (!trabalhou) {
    if (feriadoPago) return vazio("sem_registro", { aviso: "Feriado" });
    if (r.status_escala === "atestado" || r.status_escala === "ferias")
      return vazio("abonado", { previsto });
    if (r.status_escala === "falta" || (r.status_escala === "trabalho" && r.falta_sem_registro))
      return vazio("falta", {
        previsto,
        debito: previsto,
        aviso: previsto ? null : "Falta sem horário previsto na escala",
      });
    return vazio("sem_registro", { previsto: r.status_escala === "trabalho" ? previsto : 0 });
  }

  if (r.sem_saida || r.almoco_sem_volta || r.minutos_trabalhados == null)
    return vazio("incompleto", {
      previsto,
      aviso: r.almoco_sem_volta ? "Falta a volta do almoço" : "Falta a saída",
    });

  const trabalhado = Math.max(0, Math.round(r.minutos_trabalhados));
  const not = minutosNoturnos(r);
  const comuns = {
    noturno: not.real,
    noturnoReduzido: not.reduzido,
    jornadaLonga: trabalhado > JORNADA_MAXIMA_MIN,
  };
  const diaDeTrabalho = r.status_escala === "trabalho" || r.status_escala === "falta";

  if (feriadoPago) return vazio("domingo_feriado", { trabalhado, extra100: trabalhado, ...comuns });

  if (!diaDeTrabalho) {
    return domingoOuFeriado
      ? vazio("domingo_feriado", { trabalhado, extra100: trabalhado, ...comuns })
      : vazio("folga_trabalhada", { trabalhado, extra50: trabalhado, ...comuns });
  }

  let diff = trabalhado - previsto;
  let toleranciaAplicada = false;
  if (diff !== 0) {
    const dEnt =
      r.entrada_prevista && r.entrada_real
        ? minutosEntre(r.entrada_real, r.entrada_prevista)
        : null;
    const dSai =
      r.saida_prevista && r.saida_real ? minutosEntre(r.saida_real, r.saida_prevista) : null;
    const marcacoesOk =
      dEnt == null || dSai == null
        ? true
        : dEnt <= TOLERANCIA_MARCACAO_MIN &&
          dSai <= TOLERANCIA_MARCACAO_MIN &&
          dEnt + dSai <= TOLERANCIA_DIA_MIN;
    if (marcacoesOk && Math.abs(diff) <= TOLERANCIA_DIA_MIN) {
      diff = 0;
      toleranciaAplicada = true;
    }
  }
  // Atraso/saída antecipada compensados por ficar além do horário (ou chegar antes) no mesmo dia.
  const passou = (a: string | null, b: string | null) =>
    a && b ? Math.max(0, Math.round((new Date(a).getTime() - new Date(b).getTime()) / 60000)) : 0;
  const faltou =
    passou(r.entrada_real, r.entrada_prevista) + passou(r.saida_prevista, r.saida_real);
  const sobrou =
    passou(r.entrada_prevista, r.entrada_real) + passou(r.saida_real, r.saida_prevista);
  const atrasoCompensado =
    !toleranciaAplicada && faltou > TOLERANCIA_MARCACAO_MIN ? Math.min(faltou, sobrou) : 0;
  return vazio("normal", {
    trabalhado,
    previsto,
    extra50: diff > 0 ? diff : 0,
    debito: diff < 0 ? -diff : 0,
    toleranciaAplicada,
    atrasoCompensado,
    ...comuns,
  });
}

/**
 * Quanto o dia mexe no banco, conforme o modo da pessoa. "Paga extra": extras são pagas e o
 * débito é compensado no mês e descontado na folha — nada vai para o banco.
 */
export function movimentoBanco(r: ResultadoDia, modo: ModoBanco) {
  if (modo !== "banco") return { credito: 0, debito: 0, saldo: 0 };
  const credito = r.extra50 + r.extra100;
  return { credito, debito: r.debito, saldo: credito - r.debito };
}

/**
 * Compensação do mês no modo "Paga extra": o débito (atrasos, saídas antes, faltas) é abatido
 * das extras 50% do mês; o que sobrar de extra é pago e o que sobrar de débito é descontado.
 * Extras 100% (domingo/feriado) não compensam débito. No modo banco, o próprio banco compensa.
 */
export function compensarMes(extra50: number, debito: number, modo: ModoBanco) {
  const compensado = modo === "pagamento" ? Math.min(extra50, debito) : 0;
  return {
    compensado,
    extra50Pagar: modo === "pagamento" ? extra50 - compensado : 0,
    debitoDescontar: modo === "pagamento" ? debito - compensado : 0,
  };
}

/** Tipo de escala por pessoa → feriado em dia de trabalho paga 100%? */
export function feriadoPaga100(tipo: string | null | undefined, setor: string): boolean {
  if (tipo) return tipo !== "12x36";
  return setor === "manutencao";
}

export type AjusteBanco = {
  id: string;
  colaborador_id: string;
  data: string;
  minutos: number;
  tipo: "saldo_inicial" | "folga_compensada" | "pagamento" | "correcao";
  motivo: string;
  created_at?: string;
};

export const AJUSTE_LABEL: Record<AjusteBanco["tipo"], string> = {
  saldo_inicial: "Saldo inicial",
  folga_compensada: "Folga compensada",
  pagamento: "Pagamento do saldo",
  correcao: "Correção",
};

export type ConfigBanco = { colaborador_id: string; modo: ModoBanco; inicio: string };
export type Abono = { colaborador_id: string; data: string };

export type DiaCalculado = DiaPonto & { resultado: ResultadoDia };

export type ResumoPessoa = {
  colaborador_id: string;
  nome: string;
  setor: string;
  modo: ModoBanco;
  inicio: string;
  configurado: boolean;
  previsto: number;
  trabalhado: number;
  extra50: number;
  extra100: number;
  debito: number;
  /** Modo "Paga extra": débito abatido das extras 50% do mês. */
  compensado: number;
  /** Modo "Paga extra": extra 50% que sobra para pagar depois da compensação. */
  extra50Pagar: number;
  /** Modo "Paga extra": débito que sobra para descontar na folha. */
  debitoDescontar: number;
  /** Atrasos compensados no mesmo dia (informativo). */
  atrasoCompensado: number;
  ajustesPeriodo: number;
  saldoAnterior: number;
  saldoPeriodo: number;
  saldoFinal: number;
  diasIncompletos: number;
  faltas: number;
  noturno: number;
  noturnoReduzido: number;
  abonos: number;
  alertasJornadaLonga: number;
  alertasInterjornada: number;
  dias: DiaCalculado[];
  ajustes: AjusteBanco[];
};

type LinhaResumo = DiaPonto & Pick<PontoDiaRow, "colaborador_id" | "nome" | "vinculo" | "setor">;

/**
 * Resume o período [inicio, fim] por pessoa fixa. `linhas` deve trazer os dias
 * desde o início do banco de cada pessoa (para o saldo anterior).
 */
export function resumirBanco(
  linhas: LinhaResumo[],
  ajustes: AjusteBanco[],
  configs: ConfigBanco[],
  periodo: { inicio: string; fim: string },
  abonos: Abono[] = [],
  /** Tipo de escala por pessoa (12x36, 5x2_fixo...), para o feriado em dia de trabalho. */
  tipos: Record<string, string | null | undefined> = {},
): ResumoPessoa[] {
  const cfgMap = new Map(configs.map((c) => [c.colaborador_id, c]));
  const abonados = new Set(abonos.map((a) => `${a.colaborador_id}|${a.data.slice(0, 10)}`));
  const ultimaSaida = new Map<string, string>();
  const pessoas = new Map<string, ResumoPessoa>();

  const obter = (l: { colaborador_id: string; nome: string; setor: string }) => {
    let p = pessoas.get(l.colaborador_id);
    if (!p) {
      const cfg = cfgMap.get(l.colaborador_id);
      p = {
        colaborador_id: l.colaborador_id,
        nome: l.nome,
        setor: l.setor,
        modo: cfg?.modo ?? "pagamento",
        inicio: cfg?.inicio ?? BANCO_INICIO_PADRAO,
        configurado: !!cfg,
        previsto: 0,
        trabalhado: 0,
        extra50: 0,
        extra100: 0,
        debito: 0,
        compensado: 0,
        extra50Pagar: 0,
        debitoDescontar: 0,
        atrasoCompensado: 0,
        ajustesPeriodo: 0,
        saldoAnterior: 0,
        saldoPeriodo: 0,
        saldoFinal: 0,
        diasIncompletos: 0,
        faltas: 0,
        noturno: 0,
        noturnoReduzido: 0,
        abonos: 0,
        alertasJornadaLonga: 0,
        alertasInterjornada: 0,
        dias: [],
        ajustes: [],
      };
      pessoas.set(l.colaborador_id, p);
    }
    return p;
  };

  const ordenadas = [...linhas].sort((a, b) => a.data.localeCompare(b.data));
  for (const l of ordenadas) {
    if (l.vinculo !== "fixo") continue;
    const p = obter(l);
    if (l.data < p.inicio || l.data > periodo.fim) continue;
    const res = calcularDia(l, {
      abonado: abonados.has(`${l.colaborador_id}|${l.data}`),
      feriado100: feriadoPaga100(tipos[l.colaborador_id], l.setor),
    });
    const anterior = ultimaSaida.get(l.colaborador_id);
    if (anterior && l.entrada_real) {
      const descanso = Math.round(
        (new Date(l.entrada_real).getTime() - new Date(anterior).getTime()) / 60000,
      );
      if (descanso > 0 && descanso < INTERJORNADA_MINIMA_MIN) res.interjornadaMin = descanso;
    }
    if (l.saida_real) ultimaSaida.set(l.colaborador_id, l.saida_real);
    const mov = movimentoBanco(res, p.modo);
    if (l.data < periodo.inicio) {
      p.saldoAnterior += mov.saldo;
      continue;
    }
    p.previsto += res.previsto;
    p.trabalhado += res.trabalhado;
    p.extra50 += res.extra50;
    p.extra100 += res.extra100;
    p.debito += res.debito;
    p.atrasoCompensado += res.atrasoCompensado;
    p.saldoPeriodo += mov.saldo;
    if (res.classe === "incompleto") p.diasIncompletos++;
    if (res.classe === "falta") p.faltas++;
    p.noturno += res.noturno;
    p.noturnoReduzido += res.noturnoReduzido;
    if (res.abonoAplicado) p.abonos++;
    if (res.jornadaLonga) p.alertasJornadaLonga++;
    if (res.interjornadaMin != null) p.alertasInterjornada++;
    p.dias.push({ ...l, resultado: res });
  }

  for (const a of ajustes) {
    const p = pessoas.get(a.colaborador_id);
    if (!p || a.data < p.inicio || a.data > periodo.fim) continue;
    if (a.data < periodo.inicio) p.saldoAnterior += a.minutos;
    else {
      p.ajustesPeriodo += a.minutos;
      p.ajustes.push(a);
    }
  }

  for (const p of pessoas.values()) {
    p.saldoFinal = p.saldoAnterior + p.saldoPeriodo + p.ajustesPeriodo;
    Object.assign(p, compensarMes(p.extra50, p.debito, p.modo));
    p.dias.sort((a, b) => a.data.localeCompare(b.data));
    p.ajustes.sort((a, b) => a.data.localeCompare(b.data));
  }
  return [...pessoas.values()].sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
}

/** "1h30" → 90; "-0:45" → -45; "2" → 120. Devolve null se não entender. */
export function lerHoras(texto: string): number | null {
  const t = texto.trim().replace(",", ".");
  const m = t.match(/^(-)?\s*(\d{1,4})\s*(?:[h:]\s*(\d{1,2})?\s*(?:min)?)?$/i);
  if (m) {
    const min = Number(m[2]) * 60 + Number(m[3] ?? 0);
    if (Number(m[3] ?? 0) >= 60) return null;
    return m[1] ? -min : min;
  }
  const dec = t.match(/^(-)?\s*(\d+(?:\.\d+)?)$/);
  if (dec) return Math.round(Number(dec[2]) * 60) * (dec[1] ? -1 : 1);
  return null;
}
