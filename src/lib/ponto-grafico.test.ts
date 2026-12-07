import { describe, expect, it } from "vitest";
import { fatiasHoras, somarFatias } from "@/lib/ponto-grafico";

const base = {
  previsto: 9600,
  extra50: 90,
  extra100: 480,
  debito: 120,
  atrasoCompensado: 20,
};

describe("fatiasHoras", () => {
  it("paga extra: usa o que sobrou depois de compensar", () => {
    expect(
      fatiasHoras({
        ...base,
        modo: "pagamento",
        extra50Pagar: 0,
        debitoDescontar: 30,
        compensado: 90,
      }),
    ).toEqual({ cumprido: 9570, faltando: 30, extras: 480, saldo: 450, compensado: 110 });
  });
  it("banco: extras e débito do mês", () => {
    expect(
      fatiasHoras({ ...base, modo: "banco", extra50Pagar: 0, debitoDescontar: 0, compensado: 0 }),
    ).toEqual({ cumprido: 9480, faltando: 120, extras: 570, saldo: 450, compensado: 20 });
  });
  it("soma da equipe", () => {
    const a = { cumprido: 1, faltando: 2, extras: 3, saldo: 1, compensado: 0 };
    expect(somarFatias([a, a])).toEqual({
      cumprido: 2,
      faltando: 4,
      extras: 6,
      saldo: 2,
      compensado: 0,
    });
  });
});
