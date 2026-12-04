import { describe, expect, it } from "vitest";
import { ascii, montarEscPos, paraBase64, quebrar, textoQrWifi } from "./escpos";
import { LOGO_ESCPOS_B64 } from "./logo-escpos";
import { TEXTOS } from "./i18n";
import type { Comprovante } from "@/lib/totem.functions";

const comprovante: Comprovante = {
  tipo: "checkin",
  unidade: "Botafogo",
  hospede: "María José da Silva",
  quartos: ["005"],
  emitidoEm: "2026-10-08T18:30:00Z",
  senha: "482917",
  portas: [
    { label: "Quarto 005", tipo: "quarto", senha: "482917", mesma: true },
    { label: "Portão Principal", tipo: "portao", senha: "1357", mesma: false },
    { label: "Porta de Vidro", tipo: "vidro", senha: null, mesma: true },
  ],
  validaAte: "2026-10-10T15:00:00Z",
  wifiRede: "INJOY-Hospedes",
  wifiSenha: "bemvindo2026",
  telefone: "(21) 99999-0000",
  mensagem: "Café da manhã das 7h às 10h.",
  pagamento: { valor: 180.5, metodo: "credito", bandeira: "Visa", autorizacao: "A1B2C3", pagoEm: "2026-10-08T18:29:00Z" },
};

const fmt = {
  dataHora: (iso: string) => iso.slice(0, 16).replace("T", " "),
  valor: (v: number) => `R$ ${v.toFixed(2).replace(".", ",")}`,
  metodo: (m: "credito" | "debito" | "pix") => ({ credito: "Credito", debito: "Debito", pix: "Pix" })[m],
};

describe("comprovante ESC/POS", () => {
  const bytes = montarEscPos(comprovante, TEXTOS.pt.rc, fmt);
  const texto = String.fromCharCode(...bytes);

  it("começa inicializando e termina cortando o papel", () => {
    expect([...bytes.slice(0, 2)]).toEqual([0x1b, 0x40]);
    expect([...bytes.slice(-4)]).toEqual([0x1d, 0x56, 0x42, 0x00]);
  });

  it("traz senha, portas, Wi-Fi, pagamento e mensagem, sem acentos", () => {
    expect(texto).toContain("4 8 2 9 1 7  #");
    expect(texto).toContain("Portao Principal");
    expect(texto).toContain("1357 #");
    expect(texto).toContain("mesma senha");
    expect(texto).toContain("INJOY-Hospedes");
    expect(texto).toContain("R$ 180,50");
    expect(texto).toContain("Cafe da manha das 7h as 10h.");
    expect(texto).toContain("Maria Jose da Silva");
    // Fora a imagem da logo, só texto sem acento.
    const logo = atob(LOGO_ESCPOS_B64).length;
    expect([...bytes.slice(2 + 3 + logo)].every((b) => b < 0x80)).toBe(true);
  });

  it("começa com a logo (GS v 0) e traz o QR Code do Wi-Fi", () => {
    // ESC @, ESC a 1 (centro) e então a imagem.
    expect([...bytes.slice(5, 9)]).toEqual([0x1d, 0x76, 0x30, 0x00]);
    const qr = textoQrWifi("INJOY-Hospedes", "bemvindo2026");
    expect(qr).toBe("WIFI:T:WPA;S:INJOY-Hospedes;P:bemvindo2026;;");
    const i = texto.indexOf(qr);
    expect(i).toBeGreaterThan(0);
    // Cabeçalho do bloco de dados do QR: GS ( k pL pH 31 50 30
    const n = qr.length + 3;
    expect([...bytes.slice(i - 8, i)]).toEqual([0x1d, 0x28, 0x6b, n & 0xff, n >> 8, 0x31, 0x50, 0x30]);
    expect(texto).toContain("Aponte a camera do celular para conectar");
  });

  it("check-out sem senha não imprime bloco de porta", () => {
    const t = String.fromCharCode(...montarEscPos({ ...comprovante, tipo: "checkout", senha: null, portas: [], wifiRede: null }, TEXTOS.en.rc, fmt));
    expect(t).toContain("CHECK-OUT RECEIPT");
    expect(t).not.toContain("WIFI:");
    expect(t).not.toContain("DOOR CODE");
  });

  it("imprime só a direção do quarto do hóspede", () => {
    const um = String.fromCharCode(...montarEscPos({ ...comprovante, quartos: ["APT 109"] }, TEXTOS.pt.rc, fmt));
    expect(um).toContain("Como chegar: Escada atras da recepcao");
    expect(um).not.toContain("cozinha");
    const en = String.fromCharCode(...montarEscPos({ ...comprovante, quartos: ["APT SUP 005"] }, TEXTOS.en.rc, fmt));
    expect(en).toContain("How to get there: Behind the kitchen");
    const dois = String.fromCharCode(...montarEscPos({ ...comprovante, quartos: ["APT 301", "APT 113"] }, TEXTOS.pt.rc, fmt));
    expect(dois).toContain("Como chegar (APT 301): No final do corredor da");
    expect(dois).toContain("Como chegar (APT 113): Atras da cozinha");
    const sem = String.fromCharCode(...montarEscPos({ ...comprovante, quartos: ["APT 001"] }, TEXTOS.pt.rc, fmt));
    expect(sem).not.toContain("Como chegar");
    const ipa = String.fromCharCode(...montarEscPos({ ...comprovante, unidade: "Ipanema", quartos: ["109"] }, TEXTOS.pt.rc, fmt));
    expect(ipa).not.toContain("Como chegar");
  });

  it("utilitários", () => {
    expect(ascii("Ação — “ok”…")).toBe('Acao - "ok"...');
    expect(quebrar("a ".repeat(30).trim(), 10).every((l) => l.length <= 10)).toBe(true);
    expect(paraBase64(Uint8Array.from([0x1b, 0x40]))).toBe("G0A=");
    expect(textoQrWifi('Casa;1', 'a:b"c')).toBe('WIFI:T:WPA;S:Casa\\;1;P:a\\:b\\"c;;');
    expect(textoQrWifi("Aberta", null)).toBe("WIFI:T:nopass;S:Aberta;;");
  });
});
