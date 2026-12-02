// Medidas disciplinares (Área do Gestor). Tabelas da migração 0110; anexos no bucket privado "disciplinar" (0111).
// Só gestor/admin. Nada se apaga: comunicado e ocorrência são cancelados e tudo fica em disc_historico.
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = supabase as any;

export type UnidadeDisc = "Botafogo" | "Ipanema";
export type Medida = "registro" | "advertencia" | "suspensao";
export type Ciencia = "pendente" | "assinado" | "recusou_testemunhas";

export const MEDIDA_TEXTO: Record<Medida, string> = {
  registro: "Só registro",
  advertencia: "Advertência",
  suspensao: "Suspensão",
};
export const CIENCIA_TEXTO: Record<Ciencia, string> = {
  pendente: "Falta assinar",
  assinado: "Assinado",
  recusou_testemunhas: "Recusou (2 testemunhas)",
};

export type Comunicado = {
  id: string;
  unidade: UnidadeDisc | "Ambas";
  titulo: string;
  texto: string;
  vigencia_desde: string;
  cancelado: boolean;
  created_at: string;
};

export type CienciaRow = {
  id: string;
  comunicado_id: string;
  funcionario_id: string;
  assinado_em: string;
  situacao: "assinado" | "recusou_testemunhas";
  testemunhas: string | null;
  anexo_path: string | null;
};

export type Ocorrencia = {
  id: string;
  funcionario_id: string;
  unidade: UnidadeDisc;
  funcao: string | null;
  data_fato: string;
  turno: string | null;
  comunicado_id: string | null;
  deveria: string;
  aconteceu: string;
  consequencia: string | null;
  provas: string | null;
  anexos: string[];
  medida: Medida;
  dias_suspensao: number | null;
  suspensao_inicio: string | null;
  retorno_em: string | null;
  entregue_em: string | null;
  ciencia: Ciencia;
  testemunha1: string | null;
  testemunha2: string | null;
  via_assinada_path: string | null;
  cancelada: boolean;
  motivo_cancelamento: string | null;
  created_at: string;
  updated_at: string;
};

export type Pessoa = { id: string; nome: string; cpf: string | null; unidade: UnidadeDisc | null; funcao: string | null };

export type HistoricoRow = {
  id: number;
  tabela: string;
  registro_id: string;
  acao: string;
  antes: Record<string, unknown> | null;
  depois: Record<string, unknown> | null;
  por: string | null;
  em: string;
};

/* ------------------------------ regras puras ------------------------------ */

export type Sugestao = { medida: Medida; dias: number | null; texto: string; justaCausa: boolean };

/**
 * Próxima medida da escala, pelas medidas anteriores da mesma pessoa (canceladas e "só registro" não contam):
 * nenhuma → advertência; com advertência → suspensão de 1 dia; 1 suspensão → 3 dias; 2+ → 5 dias e avaliar
 * justa causa (art. 482 da CLT) com o contador/advogado.
 */
export function sugerirMedida(anteriores: Pick<Ocorrencia, "medida" | "cancelada">[]): Sugestao {
  const validas = anteriores.filter((o) => !o.cancelada);
  const adv = validas.filter((o) => o.medida === "advertencia").length;
  const susp = validas.filter((o) => o.medida === "suspensao").length;
  if (!adv && !susp) return { medida: "advertencia", dias: null, texto: "Primeira medida: advertência por escrito.", justaCausa: false };
  if (!susp) return { medida: "suspensao", dias: 1, texto: `Já tem ${adv} advertência(s): suspensão de 1 dia.`, justaCausa: false };
  if (susp === 1) return { medida: "suspensao", dias: 3, texto: "Já tem 1 suspensão: suspensão de 3 dias.", justaCausa: false };
  return {
    medida: "suspensao",
    dias: 5,
    texto: `Já tem ${susp} suspensões: avalie a dispensa por justa causa (desídia) com o contador ou advogado antes de aplicar nova medida.`,
    justaCausa: true,
  };
}

/** Data de retorno da suspensão (mesma conta do servidor): início + dias. */
export function dataRetorno(inicio: string, dias: number): string {
  const d = new Date(`${inicio}T12:00:00`);
  d.setDate(d.getDate() + dias);
  return d.toISOString().slice(0, 10);
}

export function dataBR(iso: string | null | undefined): string {
  if (!iso) return "...... / ...... / ............";
  const [a, m, d] = iso.slice(0, 10).split("-");
  return `${d}/${m}/${a}`;
}

export function hojeISO(): string {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}

const NUMEROS = ["zero", "um", "dois", "três", "quatro", "cinco", "seis", "sete", "oito", "nove", "dez"];
export function diasPorExtenso(n: number): string {
  return n >= 0 && n <= 10 ? NUMEROS[n] : String(n);
}

export const SETOR_FUNCAO: Record<string, string> = {
  recepcao: "Recepcionista",
  camareiras: "Camareira",
  camareira: "Camareira",
  manutencao: "Manutenção",
  lavanderia: "Lavanderia",
};

/** Texto padrão do comunicado da recepção → camareiras (o gestor edita antes de salvar). */
export const MODELO_COMUNICADO_RECEPCAO = {
  titulo: "Procedimento de comunicação entre Recepção e Camareiras",
  texto: `A partir da data de vigência, toda a equipe da recepção deve seguir este procedimento.

O QUE A RECEPÇÃO DEVE AVISAR ÀS CAMAREIRAS
- Check-ins e check-outs do dia, com o número do quarto e o horário previsto.
- Mudanças de última hora: chegada antecipada, saída tardia, troca de quarto, cancelamento, no-show e prorrogação de estadia.
- Pedidos especiais do hóspede: berço, cama extra, separar camas, toalhas a mais, decoração e outros.
- Quartos bloqueados para manutenção e quartos liberados.
- Qualquer reclamação do hóspede sobre limpeza ou arrumação.

COMO E ATÉ QUANDO AVISAR
- Por onde: pelo grupo de WhatsApp da equipe (ou pelo app INJOY). Aviso só verbal não vale.
- Lista do dia: enviada até as 09h, todos os dias.
- Mudanças: avisadas assim que a recepção souber, no máximo 15 minutos depois.
- Confirmação: a camareira responde "ok". Sem resposta em 15 minutos, a recepção liga ou vai até ela.
- Troca de turno: quem sai passa as pendências para quem entra e registra no grupo.

MEDIDAS EM CASO DE DESCUMPRIMENTO
Deixar de seguir este procedimento é falta no serviço, porque prejudica o hóspede e o trabalho das colegas.
- 1ª ocorrência: advertência por escrito.
- 2ª ocorrência: suspensão disciplinar.
- Repetições: novas suspensões e, conforme a gravidade, dispensa por justa causa, nos termos da CLT.`,
};

/* --------------------------------- leitura -------------------------------- */

export function useDisciplinar() {
  return useQuery({
    queryKey: ["disciplinar"],
    queryFn: async () => {
      const [com, cie, oco, func, colab] = await Promise.all([
        db.from("disc_comunicados").select("*").order("vigencia_desde", { ascending: false }),
        db.from("disc_ciencias").select("*"),
        db.from("disc_ocorrencias").select("*").order("data_fato", { ascending: false }).order("created_at", { ascending: false }),
        supabase.from("funcionarios").select("id, nome, cpf").order("nome"),
        db.from("escala_colaboradores").select("funcionario_id, unidade, setor, cpf, ativo, vinculo").eq("ativo", true),
      ]);
      const erro = [com, cie, oco, func].find((r) => r.error)?.error;
      if (erro) {
        if (/disc_|schema cache|does not exist/i.test(erro.message))
          throw new Error("O banco ainda não recebeu as Medidas disciplinares (migração 0110). Aplique a migração e publique o app.");
        throw new Error(erro.message);
      }
      const colabs = (colab.data ?? []) as { funcionario_id: string | null; unidade: string; setor: string; cpf: string | null; vinculo: string }[];
      const pessoas: Pessoa[] = ((func.data ?? []) as { id: string; nome: string; cpf: string | null }[]).map((f) => {
        const c = colabs.filter((x) => x.funcionario_id === f.id).sort((a, b) => Number(b.vinculo === "fixo") - Number(a.vinculo === "fixo"))[0];
        return {
          id: f.id,
          nome: f.nome,
          cpf: f.cpf ?? c?.cpf ?? null,
          unidade: c && (c.unidade === "Botafogo" || c.unidade === "Ipanema") ? (c.unidade as UnidadeDisc) : null,
          funcao: c ? (SETOR_FUNCAO[c.setor] ?? c.setor) : null,
        };
      });
      return {
        comunicados: (com.data ?? []) as Comunicado[],
        ciencias: (cie.data ?? []) as CienciaRow[],
        ocorrencias: (oco.data ?? []) as Ocorrencia[],
        pessoas,
      };
    },
  });
}

export function useHistoricoDisciplinar(registroId: string | null) {
  return useQuery({
    queryKey: ["disciplinar_historico", registroId],
    enabled: !!registroId,
    queryFn: async (): Promise<HistoricoRow[]> => {
      const { data, error } = await db.from("disc_historico").select("*").eq("registro_id", registroId).order("em", { ascending: false });
      if (error) throw new Error(error.message);
      return (data ?? []) as HistoricoRow[];
    },
  });
}

/** Nomes de quem alterou (gestores), para o histórico. */
export function useNomesUsuarios() {
  return useQuery({
    queryKey: ["disciplinar_nomes_usuarios"],
    staleTime: 10 * 60_000,
    queryFn: async (): Promise<Record<string, string>> => {
      const { data } = await supabase.from("funcionarios").select("user_id, nome").not("user_id", "is", null);
      const m: Record<string, string> = {};
      for (const f of (data ?? []) as { user_id: string; nome: string }[]) m[f.user_id] = f.nome;
      return m;
    },
  });
}

/* --------------------------------- escrita -------------------------------- */

function useSalvar<T extends { id?: string }>(tabela: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (row: T) => {
      const { id, ...resto } = row;
      const q = id ? db.from(tabela).update(resto).eq("id", id).select("id").single() : db.from(tabela).insert(resto).select("id").single();
      const { data, error } = await q;
      if (error) throw new Error(error.message);
      return (data as { id: string }).id;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["disciplinar"] });
      void qc.invalidateQueries({ queryKey: ["disciplinar_historico"] });
    },
  });
}

export const useSalvarComunicado = () => useSalvar<Partial<Comunicado>>("disc_comunicados");
export const useSalvarCiencia = () => useSalvar<Partial<CienciaRow>>("disc_ciencias");
export const useSalvarOcorrencia = () => useSalvar<Partial<Ocorrencia>>("disc_ocorrencias");

/** Envia um anexo (foto, PDF) para o bucket privado e devolve o caminho. */
export async function enviarAnexo(pasta: string, arquivo: File): Promise<string> {
  if (arquivo.size > 15 * 1024 * 1024) throw new Error("Arquivo maior que 15 MB.");
  const ext = (arquivo.name.split(".").pop() || "bin").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 5) || "bin";
  const caminho = `${pasta}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from("disciplinar").upload(caminho, arquivo, { upsert: false, contentType: arquivo.type || undefined });
  if (error) {
    if (/bucket/i.test(error.message)) throw new Error('O armazenamento "disciplinar" ainda não foi criado no Lovable (veja a migração 0111).');
    throw new Error(error.message);
  }
  return caminho;
}

export async function abrirAnexo(caminho: string): Promise<void> {
  const { data, error } = await supabase.storage.from("disciplinar").createSignedUrl(caminho, 300);
  if (error || !data) throw new Error(error?.message ?? "Não foi possível abrir o anexo.");
  window.open(data.signedUrl, "_blank", "noopener");
}
