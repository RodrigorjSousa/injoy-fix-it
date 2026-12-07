// Números do gráfico de pizza das horas do mês (funcionário e gestor).
import { minutosParaHoras } from "@/lib/ponto";
import type { ResumoPessoa } from "@/lib/ponto-banco";

// Cores conferidas para daltonismo: azul (sobra) × rosa (falta); cinza claro = horas cumpridas.
export const COR_EXTRAS = "#2563eb";
export const COR_FALTANDO = "#e11d48";
export const COR_CUMPRIDO = "#e2e8f0";

export const horasGrafico = (m: number) => (m ? minutosParaHoras(Math.abs(m)) : "0h00");
export const saldoTexto = (m: number) =>
  m > 0 ? `+${horasGrafico(m)}` : m < 0 ? `−${horasGrafico(m)}` : "0h00";

export type FatiasHoras = {
  /** Horas previstas já cumpridas. */
  cumprido: number;
  /** O que falta (débito que sobrou depois da compensação). */
  faltando: number;
  /** Horas extras (50% + 100%) que sobraram depois da compensação. */
  extras: number;
  /** extras − faltando. */
  saldo: number;
  /** Atrasos compensados no mesmo dia e débito abatido nas extras do mês. */
  compensado: number;
};

type Base = Pick<
  ResumoPessoa,
  | "modo"
  | "previsto"
  | "extra50"
  | "extra100"
  | "debito"
  | "extra50Pagar"
  | "debitoDescontar"
  | "compensado"
  | "atrasoCompensado"
>;

/** Modo "Paga extra": já compensado no mês. Modo banco: extras e débito do mês, como no banco. */
export function fatiasHoras(r: Base): FatiasHoras {
  const pagamento = r.modo === "pagamento";
  const faltando = pagamento ? r.debitoDescontar : r.debito;
  const extras = (pagamento ? r.extra50Pagar : r.extra50) + r.extra100;
  return {
    cumprido: Math.max(0, r.previsto - faltando),
    faltando,
    extras,
    saldo: extras - faltando,
    compensado: (pagamento ? r.compensado : 0) + r.atrasoCompensado,
  };
}

/** Soma de várias pessoas (pizza da equipe). */
export function somarFatias(lista: FatiasHoras[]): FatiasHoras {
  return lista.reduce(
    (t, f) => ({
      cumprido: t.cumprido + f.cumprido,
      faltando: t.faltando + f.faltando,
      extras: t.extras + f.extras,
      saldo: t.saldo + f.saldo,
      compensado: t.compensado + f.compensado,
    }),
    { cumprido: 0, faltando: 0, extras: 0, saldo: 0, compensado: 0 },
  );
}
