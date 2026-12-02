import { describe, expect, it } from "vitest";
import { dataBR, dataRetorno, diasPorExtenso, sugerirMedida } from "./disciplinar";

const m = (medida: "registro" | "advertencia" | "suspensao", cancelada = false) => ({ medida, cancelada });

describe("escala de medidas", () => {
  it("sem medida anterior: advertência", () => {
    expect(sugerirMedida([]).medida).toBe("advertencia");
    expect(sugerirMedida([m("registro"), m("advertencia", true)]).medida).toBe("advertencia");
  });
  it("depois da advertência: suspensão de 1 dia; depois 3; depois avaliar justa causa", () => {
    expect(sugerirMedida([m("advertencia")])).toMatchObject({ medida: "suspensao", dias: 1, justaCausa: false });
    expect(sugerirMedida([m("advertencia"), m("suspensao")])).toMatchObject({ medida: "suspensao", dias: 3 });
    expect(sugerirMedida([m("advertencia"), m("suspensao"), m("suspensao")]).justaCausa).toBe(true);
  });
  it("suspensão cancelada não conta", () => {
    expect(sugerirMedida([m("advertencia"), m("suspensao", true)]).dias).toBe(1);
  });
});

describe("datas", () => {
  it("retorno = início + dias, atravessando o mês", () => {
    expect(dataRetorno("2026-12-03", 1)).toBe("2026-12-04");
    expect(dataRetorno("2026-12-30", 3)).toBe("2027-01-02");
  });
  it("formato brasileiro e linha em branco", () => {
    expect(dataBR("2026-12-02")).toBe("02/12/2026");
    expect(dataBR(null)).toContain("......");
    expect(diasPorExtenso(3)).toBe("três");
  });
});
