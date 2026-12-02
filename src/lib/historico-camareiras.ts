// Área do Gestor › Histórico das Camareiras.
//  - Recados entre Recepção e Camareiras (tabela recados_camareiras, os dois sentidos).
//  - Tela das camareiras em qualquer horário: remontada a partir de room_housekeeping_log (migração 0110), que
//    grava cada mudança dos campos da tela (quem, quando, antes/depois) e um "marco" no início do dia.
//  - Serviços feitos no dia (room_housekeeping_history) — existe desde antes da 0110.

export type EstadoTela = {
  assigned_task?: string | null;
  assigned_camareira?: string | null;
  status?: string | null;
  service_status?: string | null;
  condition?: string | null;
  is_dnd?: boolean | null;
  blink_troca?: boolean | null;
  room_type?: string | null;
  guest_name?: string | null;
  pax?: number | null;
  guest_checkout_date?: string | null;
  departing_guest_name?: string | null;
  arrival_time?: string | null;
  next_guest_name?: string | null;
  next_pax?: number | null;
  next_arrival_time?: string | null;
  has_eci?: boolean | null;
  eci_time?: string | null;
  has_lco?: boolean | null;
  lco_time?: string | null;
  block_kind?: string | null;
  block_reason?: string | null;
  room_comment?: string | null;
  has_pending_payment?: boolean | null;
  has_pending_docs?: boolean | null;
};

export type LogTela = {
  id: number;
  property: string;
  room_number: string;
  changed_at: string;
  origem: "sistema" | "usuario" | "marco";
  changed_by_name: string | null;
  changed_by_papel: string | null;
  changed_fields: string[];
  antes: EstadoTela | null;
  depois: EstadoTela;
};

export type Recado = {
  id: string;
  created_at: string;
  property: string;
  room_number: string | null;
  message: string;
  created_by_name: string;
  direction: string;
  privado?: boolean | null;
  destinatario_nome?: string | null;
  read_at: string | null;
  read_by: string | null;
};

export const CAMPOS_TELA: Record<keyof EstadoTela, string> = {
  assigned_task: "Tarefa",
  assigned_camareira: "Camareira",
  status: "Situação",
  service_status: "Serviço",
  condition: "Condição (Cloudbeds)",
  is_dnd: "Não perturbe",
  blink_troca: "Troca no check-out",
  room_type: "Tipo de quarto",
  guest_name: "Hóspede",
  pax: "Pax",
  guest_checkout_date: "Saída",
  departing_guest_name: "Hóspede saindo",
  arrival_time: "Chegada",
  next_guest_name: "Próximo hóspede",
  next_pax: "Pax do próximo",
  next_arrival_time: "Chegada do próximo",
  has_eci: "ECI",
  eci_time: "Hora do ECI",
  has_lco: "LCO",
  lco_time: "Hora do LCO",
  block_kind: "Bloqueio",
  block_reason: "Motivo do bloqueio",
  room_comment: "Comentário",
  has_pending_payment: "Pagamento pendente",
  has_pending_docs: "Doc. pendente",
};

const SERVICO: Record<string, string> = {
  idle: "parado",
  in_progress: "em serviço",
  done: "feito",
};

/** Texto de um valor da tela ("—" para vazio, Sim/Não, serviço em português). */
export function valorTela(campo: string, v: unknown): string {
  if (v === null || v === undefined || v === "") return "—";
  if (typeof v === "boolean") return v ? "Sim" : "Não";
  if (campo === "service_status") return SERVICO[String(v)] ?? String(v);
  return String(v);
}

/** "Tarefa: GERAL → VERIFICAÇÃO". Marco e quarto novo não têm "antes". */
export function descreverMudanca(
  l: Pick<LogTela, "changed_fields" | "antes" | "depois" | "origem">,
) {
  if (l.origem === "marco") return ["Foto da tela no início do dia"];
  return l.changed_fields
    .filter((c) => c !== "novo")
    .map((c) => {
      const k = c as keyof EstadoTela;
      const nome = CAMPOS_TELA[k] ?? c;
      return `${nome}: ${valorTela(c, l.antes?.[k])} → ${valorTela(c, l.depois?.[k])}`;
    });
}

export function quemMudou(l: Pick<LogTela, "origem" | "changed_by_name" | "changed_by_papel">) {
  if (l.origem === "marco") return "Início do dia";
  if (l.origem === "sistema") return "Sistema (Cloudbeds)";
  const papel =
    l.changed_by_papel === "recepcao"
      ? "Recepção"
      : l.changed_by_papel === "camareira"
        ? "Camareira"
        : l.changed_by_papel === "gestor"
          ? "Gestor"
          : "Equipe";
  return `${l.changed_by_name || "Sem nome"} (${papel})`;
}

/**
 * Tela no horário: para cada quarto, o último registro até `ate` (ISO). Quartos sem registro até lá ficam de fora.
 * `logs` pode vir em qualquer ordem.
 */
export function telaNoHorario(logs: LogTela[], ate: string) {
  const limite = new Date(ate).getTime();
  const porQuarto = new Map<string, LogTela>();
  const ordenados = [...logs].sort(
    (a, b) => new Date(a.changed_at).getTime() - new Date(b.changed_at).getTime() || a.id - b.id,
  );
  for (const l of ordenados) {
    if (new Date(l.changed_at).getTime() > limite) break;
    porQuarto.set(`${l.property}|${l.room_number}`, l);
  }
  return [...porQuarto.values()].sort(
    (a, b) =>
      a.property.localeCompare(b.property) ||
      a.room_number.localeCompare(b.room_number, "pt-BR", { numeric: true }),
  );
}

/** Início e fim de um dia (YYYY-MM-DD) no horário de São Paulo (sem horário de verão desde 2019). */
export function limitesDiaSP(dia: string) {
  return { inicio: `${dia}T00:00:00-03:00`, fim: `${dia}T23:59:59.999-03:00` };
}

/** "2026-12-01" + "14:30" → ISO do instante em SP. */
export const instanteSP = (dia: string, hora: string) => `${dia}T${hora || "23:59"}:59-03:00`;

export const horaSP = (iso: string) =>
  new Date(iso).toLocaleTimeString("pt-BR", {
    timeZone: "America/Sao_Paulo",
    hour: "2-digit",
    minute: "2-digit",
  });

export const dataHoraSP = (iso: string) =>
  new Date(iso).toLocaleString("pt-BR", {
    timeZone: "America/Sao_Paulo",
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });

/** De quem / para quem é o recado. */
export function sentidoRecado(r: Pick<Recado, "direction" | "privado" | "destinatario_nome">) {
  if (r.direction === "to_recepcao") return { de: "Camareira", para: "Recepção" };
  const para = r.destinatario_nome ? `Camareira ${r.destinatario_nome}` : "Camareiras";
  return { de: r.privado ? "Líder" : "Recepção", para };
}

export type FiltroSentido = "todos" | "to_camareira" | "to_recepcao";

export function filtrarRecados(
  lista: Recado[],
  f: { sentido: FiltroSentido; busca: string; quarto: string },
) {
  const busca = f.busca.trim().toLowerCase();
  const quarto = f.quarto.trim().replace(/^0+/, "");
  return lista.filter(
    (r) =>
      (f.sentido === "todos" || r.direction === f.sentido) &&
      (!quarto || String(r.room_number ?? "").replace(/^0+/, "") === quarto) &&
      (!busca ||
        r.message.toLowerCase().includes(busca) ||
        r.created_by_name.toLowerCase().includes(busca)),
  );
}

const csvCampo = (v: string) => `"${v.replace(/"/g, '""')}"`;

/** CSV (separador ;, abre direto no Excel em português). */
export function recadosCsv(lista: Recado[]): string {
  const linhas = [
    [
      "Data/hora",
      "Unidade",
      "De",
      "Quem escreveu",
      "Para",
      "Quarto",
      "Mensagem",
      "Lido em",
      "Lido por",
    ],
    ...lista.map((r) => {
      const s = sentidoRecado(r);
      return [
        dataHoraSP(r.created_at),
        r.property,
        s.de,
        r.created_by_name,
        s.para,
        r.room_number ?? "",
        r.message,
        r.read_at ? dataHoraSP(r.read_at) : "",
        r.read_by ?? "",
      ];
    }),
  ];
  return "﻿" + linhas.map((l) => l.map(csvCampo).join(";")).join("\r\n");
}
