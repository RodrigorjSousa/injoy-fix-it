import { describe, expect, it } from "vitest";
import {
  descreverMudanca,
  filtrarRecados,
  quemMudou,
  recadosCsv,
  sentidoRecado,
  telaNoHorario,
  type LogTela,
  type Recado,
} from "./historico-camareiras";

const log = (o: Partial<LogTela>): LogTela => ({
  id: 1,
  property: "Botafogo",
  room_number: "112",
  changed_at: "2026-12-01T10:00:00-03:00",
  origem: "sistema",
  changed_by_name: "Sistema (Cloudbeds)",
  changed_by_papel: "sistema",
  changed_fields: [],
  antes: null,
  depois: {},
  ...o,
});

describe("histórico da tela das camareiras", () => {
  const logs = [
    log({
      id: 1,
      origem: "marco",
      changed_at: "2026-12-01T00:05:00-03:00",
      depois: { assigned_task: "GERAL" },
    }),
    log({
      id: 2,
      changed_at: "2026-12-01T09:00:00-03:00",
      changed_fields: ["assigned_task"],
      antes: { assigned_task: "GERAL" },
      depois: { assigned_task: "GERAL - CHECK-IN" },
    }),
    log({
      id: 3,
      origem: "usuario",
      changed_by_name: "Julia",
      changed_by_papel: "recepcao",
      changed_at: "2026-12-01T14:00:00-03:00",
      changed_fields: ["assigned_task", "is_dnd"],
      antes: { assigned_task: "GERAL - CHECK-IN", is_dnd: false },
      depois: { assigned_task: "VERIFICAÇÃO", is_dnd: true },
    }),
    log({
      id: 4,
      room_number: "107",
      changed_at: "2026-12-01T08:00:00-03:00",
      depois: { assigned_task: "ARRUMAÇÃO" },
    }),
  ];

  it("remonta a tela no horário pedido", () => {
    const t = telaNoHorario(logs, "2026-12-01T10:00:00-03:00");
    expect(t.map((l) => [l.room_number, l.depois.assigned_task])).toEqual([
      ["107", "ARRUMAÇÃO"],
      ["112", "GERAL - CHECK-IN"],
    ]);
    expect(telaNoHorario(logs, "2026-12-01T15:00:00-03:00")[1].depois.assigned_task).toBe(
      "VERIFICAÇÃO",
    );
    expect(telaNoHorario(logs, "2026-12-01T07:00:00-03:00").map((l) => l.room_number)).toEqual([
      "112",
    ]);
  });

  it("descreve a mudança e quem fez", () => {
    expect(descreverMudanca(logs[2])).toEqual([
      "Tarefa: GERAL - CHECK-IN → VERIFICAÇÃO",
      "Não perturbe: Não → Sim",
    ]);
    expect(descreverMudanca(logs[0])).toEqual(["Foto da tela no início do dia"]);
    expect(quemMudou(logs[2])).toBe("Julia (Recepção)");
    expect(quemMudou(logs[1])).toBe("Sistema (Cloudbeds)");
  });
});

describe("recados recepção × camareiras", () => {
  const r = (o: Partial<Recado>): Recado => ({
    id: "1",
    created_at: "2026-12-01T10:00:00-03:00",
    property: "Botafogo",
    room_number: null,
    message: "Quarto 112 precisa de toalha",
    created_by_name: "Julia",
    direction: "to_camareira",
    read_at: null,
    read_by: null,
    ...o,
  });
  const lista = [
    r({ id: "1", room_number: "112" }),
    r({
      id: "2",
      direction: "to_recepcao",
      created_by_name: "Raquel",
      message: "Hóspede pediu travesseiro",
    }),
    r({
      id: "3",
      privado: true,
      created_by_name: "Gleidiane",
      destinatario_nome: "Raquel",
      message: "Refazer cama",
    }),
  ];

  it("sentido", () => {
    expect(sentidoRecado(lista[0])).toEqual({ de: "Recepção", para: "Camareiras" });
    expect(sentidoRecado(lista[1])).toEqual({ de: "Camareira", para: "Recepção" });
    expect(sentidoRecado(lista[2])).toEqual({ de: "Líder", para: "Camareira Raquel" });
  });

  it("filtros", () => {
    expect(
      filtrarRecados(lista, { sentido: "to_recepcao", busca: "", quarto: "" }).map((x) => x.id),
    ).toEqual(["2"]);
    expect(
      filtrarRecados(lista, { sentido: "todos", busca: "", quarto: "0112" }).map((x) => x.id),
    ).toEqual(["1"]);
    expect(
      filtrarRecados(lista, { sentido: "todos", busca: "raquel", quarto: "" }).map((x) => x.id),
    ).toEqual(["2"]);
  });

  it("CSV com aspas escapadas", () => {
    const csv = recadosCsv([r({ message: 'diz "ok"' })]);
    expect(csv.split("\r\n")[1]).toContain('"diz ""ok"""');
    expect(csv.startsWith('﻿"Data/hora"')).toBe(true);
  });
});
