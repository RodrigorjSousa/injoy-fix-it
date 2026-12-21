import { describe, expect, it } from "vitest";
import {
  duracaoCurta,
  kbpsParaMbps,
  mudancasDeLinks,
  normalizarClientes,
  normalizarMac,
  normalizarWans,
  situacaoDispositivos,
  textoMudanca,
  usoPct,
} from "./rede-tecnico";

// Formato de GET .../gateways/{mac}/wan-status (Omada Open API).
const wanClaro = {
  name: "WAN1",
  mode: 0,
  status: 1,
  internetState: 1,
  ip: "177.10.0.2",
  isp: "",
  latency: 12,
  loss: 0,
  rxRate: 25_000, // KB/s → 200 Mbps
  txRate: 2_500, // → 20 Mbps
  speed: 3,
};
const wanVivoFora = {
  name: "WAN2",
  mode: 0,
  status: 1,
  internetState: 0,
  latency: 0,
  loss: 100,
  rxRate: 0,
  txRate: 0,
};
const lan = { name: "LAN1", mode: 1, status: 1 };

describe("links WAN", () => {
  it("lê só portas WAN, converte KB/s em Mbps e usa a operadora configurada", () => {
    const l = normalizarWans(
      [wanVivoFora, lan, wanClaro],
      [
        { porta: "WAN1", operadora: "Claro", contratada_mbps: 500 },
        { porta: "wan2", operadora: "Vivo", contratada_mbps: null },
      ],
    );
    expect(l.map((x) => x.porta)).toEqual(["WAN1", "WAN2"]);
    expect(l[0]).toMatchObject({
      operadora: "Claro",
      situacao: "ok",
      downloadMbps: 200,
      uploadMbps: 20,
      cabeMbps: 1000,
      contratadaMbps: 500,
    });
    expect(usoPct(l[0])).toBe(40);
    // Cabo ligado mas sem internet: FORA, sem latência/velocidade enganosas.
    expect(l[1]).toMatchObject({
      operadora: "Vivo",
      online: false,
      situacao: "fora",
      downloadMbps: 0,
      latenciaMs: null,
    });
  });

  it("sem cabo = fora; latência ou perda altas = instável", () => {
    const [semCabo] = normalizarWans([{ ...wanClaro, status: 0 }]);
    expect(semCabo.situacao).toBe("fora");
    const [lento] = normalizarWans([{ ...wanClaro, latency: 220 }]);
    expect(lento.situacao).toBe("instavel");
    const [perda] = normalizarWans([{ ...wanClaro, loss: 5 }]);
    expect(perda.situacao).toBe("instavel");
  });

  it("aceita onlineDetection no lugar de internetState e cai para o nome da porta", () => {
    const [l] = normalizarWans([{ name: "SFP WAN", mode: 0, status: 1, onlineDetection: 1 }]);
    expect(l).toMatchObject({ operadora: "SFP WAN", online: true, situacao: "ok" });
  });

  it("conversões", () => {
    expect(kbpsParaMbps(125)).toBe(1);
    expect(kbpsParaMbps(null)).toBe(0);
    expect(usoPct({ downloadMbps: 900, contratadaMbps: 500 })).toBe(100);
    expect(usoPct({ downloadMbps: 10, contratadaMbps: null })).toBeNull();
  });
});

describe("dispositivos", () => {
  const clientes = normalizarClientes(
    [
      {
        mac: "aa:bb:cc:00:00:01",
        ip: "192.168.0.50",
        name: "cam-portaria",
        active: true,
        activity: 250_000,
      },
      {
        mac: "AA-BB-CC-00-00-09",
        ip: "192.168.0.99",
        hostName: "celular",
        wireless: true,
        rssi: -82,
        active: true,
      },
      { mac: "AA-BB-CC-00-00-07", ip: "192.168.0.77", active: false },
    ],
    [
      { mac: "AA-BB-CC-00-00-02", ip: "192.168.0.60" }, // NVR só na ARP
      { mac: "AA-BB-CC-00-00-01", ip: "192.168.0.50" }, // repetido: fica o do cliente
    ],
  );

  it("junta clientes ativos + ARP, sem repetir, em ordem de IP", () => {
    expect(clientes.map((c) => c.ip)).toEqual(["192.168.0.50", "192.168.0.60", "192.168.0.99"]);
    expect(clientes[0]).toMatchObject({ nome: "cam-portaria", downloadMbps: 2 });
    expect(clientes[2]).toMatchObject({ wireless: true, sinalDbm: -82 });
  });

  it("acha pelo MAC, avisa IP diferente do fixo e conflito de IP", () => {
    const s = situacaoDispositivos(
      [
        {
          id: "1",
          nome: "Câmera portaria",
          tipo: "camera",
          ip: "192.168.0.50",
          mac: "AA:BB:CC:00:00:01",
        },
        { id: "2", nome: "NVR", tipo: "nvr", ip: "192.168.0.10", mac: "AA-BB-CC-00-00-02" },
        { id: "3", nome: "Zigbee 1", tipo: "zigbee", ip: "192.168.0.99", mac: "AA-BB-CC-00-00-03" },
        { id: "4", nome: "Impressora", tipo: "impressora", ip: "192.168.0.60", mac: null },
        { id: "5", nome: "Zigbee 2", tipo: "zigbee", ip: null, mac: null },
      ],
      clientes,
    );
    expect(s[0]).toMatchObject({ online: true, aviso: null });
    expect(s[1].online).toBe(true);
    expect(s[1].aviso).toMatch(/IP 192\.168\.0\.60, não com o IP fixo 192\.168\.0\.10/);
    expect(s[2].online).toBe(false); // o MAC dele não está na rede
    expect(s[2].aviso).toMatch(/conflito de IP/);
    expect(s[3].online).toBe(true); // sem MAC: pelo IP
    expect(s[4].aviso).toMatch(/Cadastre o IP ou o MAC/);
  });

  it("normaliza MAC", () => {
    expect(normalizarMac("aa:bb:cc:dd:ee:ff")).toBe("AA-BB-CC-DD-EE-FF");
    expect(normalizarMac("aabb.ccdd.eeff")).toBe("AA-BB-CC-DD-EE-FF");
    expect(normalizarMac("xyz")).toBeNull();
  });
});

describe("histórico de quedas", () => {
  const agora = new Date("2026-12-21T15:00:00Z");
  const [claro, vivo] = normalizarWans(
    [wanClaro, wanVivoFora],
    [
      { porta: "WAN1", operadora: "Claro", contratada_mbps: null },
      { porta: "WAN2", operadora: "Vivo", contratada_mbps: null },
    ],
  );

  it("registra só o que mudou, com o tempo no estado anterior", () => {
    const m = mudancasDeLinks(
      [claro, vivo],
      [
        { porta: "WAN1", situacao: "fora", desde: "2026-12-21T14:48:00Z" },
        { porta: "WAN2", situacao: "ok", desde: "2026-12-20T10:00:00Z" },
      ],
      agora,
    );
    expect(m).toEqual([
      { porta: "WAN1", operadora: "Claro", de: "fora", para: "ok", duracaoS: 720 },
      { porta: "WAN2", operadora: "Vivo", de: "ok", para: "fora", duracaoS: 104400 },
    ]);
    expect(textoMudanca(m[0])).toBe("Link Claro voltou ao normal depois de 12 min");
    expect(textoMudanca(m[1])).toBe("Link Vivo caiu");
  });

  it("sem mudança não registra; link novo só registra se já estiver ruim", () => {
    expect(
      mudancasDeLinks([claro], [{ porta: "WAN1", situacao: "ok", desde: "x" }], agora),
    ).toEqual([]);
    expect(mudancasDeLinks([claro, vivo], [], agora)).toEqual([
      { porta: "WAN2", operadora: "Vivo", de: null, para: "fora", duracaoS: null },
    ]);
  });

  it("duração curta", () => {
    expect(duracaoCurta(45)).toBe("45 s");
    expect(duracaoCurta(3600 + 600)).toBe("1 h 10 min");
    expect(duracaoCurta(104400)).toBe("1 dia 5 h");
  });
});
