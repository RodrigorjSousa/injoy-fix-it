// PDFs para imprimir: comunicado (com lista de ciência), advertência, suspensão e registro de ocorrência.
// Tudo que o app sabe já sai preenchido; o que falta sai com linha pontilhada para preencher à mão.
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { dataBR, diasPorExtenso, type Comunicado, type Ocorrencia, type Pessoa } from "@/lib/disciplinar";

export const EMPRESA = "IN.JOY HOSTEL DESIGN POUSADA LTDA – EPP";
const LINHA = "..................................................";

class Folha {
  doc = new jsPDF({ unit: "mm", format: "a4" });
  y = 18;
  readonly x = 20;
  readonly largura = 170;

  quebra(alt: number) {
    if (this.y + alt > 282) {
      this.doc.addPage();
      this.y = 18;
    }
  }
  titulo(texto: string, tam = 13) {
    this.quebra(10);
    this.doc.setFont("helvetica", "bold").setFontSize(tam);
    this.doc.text(texto, 105, this.y, { align: "center" });
    this.y += tam * 0.55;
  }
  texto(t: string, opts: { negrito?: boolean; tam?: number; espaco?: number } = {}) {
    const tam = opts.tam ?? 10.5;
    this.doc.setFont("helvetica", opts.negrito ? "bold" : "normal").setFontSize(tam);
    for (const paragrafo of t.split("\n")) {
      const linhas = this.doc.splitTextToSize(paragrafo || " ", this.largura) as string[];
      for (const l of linhas) {
        this.quebra(tam * 0.5);
        this.doc.text(l, this.x, this.y);
        this.y += tam * 0.45;
      }
    }
    this.y += opts.espaco ?? 2.5;
  }
  campo(rotulo: string, valor: string | null | undefined) {
    this.doc.setFontSize(10.5);
    this.quebra(6);
    this.doc.setFont("helvetica", "bold").text(`${rotulo}:`, this.x, this.y);
    const w = this.doc.getTextWidth(`${rotulo}: `);
    this.doc.setFont("helvetica", "normal");
    const linhas = this.doc.splitTextToSize(valor?.trim() ? valor : LINHA, this.largura - w) as string[];
    linhas.forEach((l, i) => {
      if (i) {
        this.quebra(5);
      }
      this.doc.text(l, this.x + w, this.y);
      this.y += 4.8;
    });
    this.y += 1;
  }
  assinatura(rotulo: string) {
    this.quebra(18);
    this.y += 9;
    this.doc.setFont("helvetica", "normal").setFontSize(10).text("_______________________________________________", this.x, this.y);
    this.y += 4.5;
    this.doc.text(rotulo, this.x, this.y);
    this.y += 6;
  }
  cabecalho(titulo: string) {
    this.doc.setFont("helvetica", "bold").setFontSize(11).text(EMPRESA, 105, this.y, { align: "center" });
    this.y += 8;
    this.titulo(titulo, 14);
    this.y += 3;
  }
  testemunhas(acao: string, o?: Pick<Ocorrencia, "testemunha1" | "testemunha2"> | null) {
    this.texto(`Se a funcionária se recusar a assinar: ${acao} foi lida na presença das testemunhas abaixo, e a funcionária se recusou a assinar.`, { tam: 9.5 });
    autoTable(this.doc, {
      startY: this.y,
      margin: { left: this.x, right: 20 },
      styles: { fontSize: 9.5, minCellHeight: 11, valign: "middle" },
      headStyles: { fillColor: [230, 230, 230], textColor: 20 },
      head: [["Testemunha", "CPF", "Assinatura"]],
      body: [
        [`1. ${o?.testemunha1 ?? ""}`, "", ""],
        [`2. ${o?.testemunha2 ?? ""}`, "", ""],
      ],
    });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    this.y = ((this.doc as any).lastAutoTable?.finalY ?? this.y) + 6;
  }
}

type DadosMedida = {
  o: Ocorrencia;
  pessoa: Pessoa | undefined;
  comunicado: Comunicado | undefined;
  cienciaEm: string | null;
  anteriores: Ocorrencia[];
  responsavel: string;
};

function fatoTexto(o: Ocorrencia): string {
  const turno = o.turno ? `, no turno ${o.turno}` : "";
  return `Em ${dataBR(o.data_fato)}${turno}: ${o.aconteceu.trim()}\nO que deveria ter sido feito: ${o.deveria.trim()}`;
}

function regraTexto(d: DadosMedida): string {
  if (!d.comunicado) return "A falta abaixo descumpre as normas de trabalho da empresa.";
  return `A falta abaixo descumpre o comunicado "${d.comunicado.titulo}", do qual tomou ciência em ${dataBR(d.cienciaEm)}.`;
}

function blocoFuncionaria(f: Folha, d: DadosMedida) {
  f.campo("Funcionária", d.pessoa?.nome);
  f.campo("CPF", d.pessoa?.cpf);
  f.campo("Função", d.o.funcao ?? d.pessoa?.funcao);
  f.campo("Unidade", d.o.unidade);
  f.y += 2;
}

function blocoFinal(f: Folha, d: DadosMedida, nome: string) {
  f.texto(`Rio de Janeiro, ${dataBR(d.o.entregue_em)}.`, { espaco: 1 });
  f.assinatura(`${d.responsavel || "Responsável"} – pela empresa`);
  f.texto(`Ciência da funcionária: declaro que recebi uma via desta ${nome}.`, { negrito: true, espaco: 0 });
  f.assinatura(`${d.pessoa?.nome ?? "Funcionária"}      Data: ...... / ...... / ............`);
  f.testemunhas(`a ${nome}`, d.o);
}

export function montarAdvertencia(d: DadosMedida) {
  const f = new Folha();
  f.cabecalho("ADVERTÊNCIA DISCIPLINAR");
  blocoFuncionaria(f, d);
  f.texto(`Pela presente, fica V.Sa. advertida pela falta descrita abaixo. ${regraTexto(d)}`);
  f.campo("Fato", fatoTexto(d.o));
  f.campo("Consequência", d.o.consequencia);
  f.y += 2;
  f.texto(
    "Esta advertência tem caráter educativo. A repetição desta ou de outra falta poderá levar a suspensão disciplinar e, conforme a gravidade, à dispensa por justa causa, nos termos do art. 482 da CLT.",
  );
  blocoFinal(f, d, "advertência");
  return { doc: f.doc, nome: `advertencia-${(d.pessoa?.nome ?? "funcionaria").split(" ")[0].toLowerCase()}-${d.o.data_fato}.pdf` };
}

export function montarSuspensao(d: DadosMedida) {
  const f = new Folha();
  const dias = d.o.dias_suspensao ?? 0;
  f.cabecalho("SUSPENSÃO DISCIPLINAR");
  blocoFuncionaria(f, d);
  f.texto(
    `Pela presente, fica V.Sa. suspensa do trabalho por ${dias} (${diasPorExtenso(dias)}) dia(s), a partir de ${dataBR(d.o.suspensao_inicio)}, devendo retornar ao serviço em ${dataBR(d.o.retorno_em)}, no seu horário normal.`,
  );
  f.campo("Motivo", fatoTexto(d.o));
  f.campo("Consequência", d.o.consequencia);
  const antes = d.anteriores.filter((a) => !a.cancelada && a.medida !== "registro");
  const lista = antes.length
    ? antes.map((a) => `${a.medida === "suspensao" ? `suspensão de ${a.dias_suspensao} dia(s)` : "advertência"} em ${dataBR(a.entregue_em ?? a.data_fato)}`).join("; ")
    : "nenhuma medida anterior registrada no app";
  f.y += 2;
  f.texto(`${regraTexto(d)} Medidas anteriores: ${lista}.`);
  f.texto(
    "Os dias de suspensão não serão remunerados e serão descontados do salário, junto com o descanso semanal remunerado correspondente. A repetição poderá levar a nova suspensão ou à dispensa por justa causa, nos termos dos arts. 474 e 482 da CLT.",
  );
  blocoFinal(f, d, "suspensão");
  return { doc: f.doc, nome: `suspensao-${(d.pessoa?.nome ?? "funcionaria").split(" ")[0].toLowerCase()}-${d.o.data_fato}.pdf` };
}

export function montarOcorrencia(d: DadosMedida) {
  const f = new Folha();
  f.cabecalho("REGISTRO DE OCORRÊNCIA");
  autoTable(f.doc, {
    startY: f.y,
    margin: { left: f.x, right: 20 },
    styles: { fontSize: 9.5, cellPadding: 2.2 },
    columnStyles: { 0: { fontStyle: "bold", cellWidth: 58 } },
    body: [
      ["Funcionária", `${d.pessoa?.nome ?? ""}${d.pessoa?.cpf ? ` (CPF ${d.pessoa.cpf})` : ""}`],
      ["Função / unidade", `${d.o.funcao ?? d.pessoa?.funcao ?? ""} · ${d.o.unidade}`],
      ["Data e turno", `${dataBR(d.o.data_fato)}${d.o.turno ? ` · ${d.o.turno}` : ""}`],
      ["Regra descumprida", d.comunicado ? `${d.comunicado.titulo} (ciência em ${dataBR(d.cienciaEm)})` : ""],
      ["O que deveria ter sido feito", d.o.deveria],
      ["O que aconteceu", d.o.aconteceu],
      ["Consequência", d.o.consequencia ?? ""],
      ["Provas", `${d.o.provas ?? ""}${d.o.anexos.length ? `\n${d.o.anexos.length} anexo(s) guardado(s) no app` : ""}`],
      [
        "Ocorrências anteriores",
        d.anteriores.length
          ? d.anteriores.map((a) => `${dataBR(a.data_fato)} – ${a.medida === "suspensao" ? `suspensão ${a.dias_suspensao}d` : a.medida === "advertencia" ? "advertência" : "registro"}${a.cancelada ? " (cancelada)" : ""}`).join("\n")
          : "Nenhuma",
      ],
      ["Medida aplicada", d.o.medida === "suspensao" ? `Suspensão de ${d.o.dias_suspensao} dia(s), de ${dataBR(d.o.suspensao_inicio)}, retorno ${dataBR(d.o.retorno_em)}` : d.o.medida === "advertencia" ? "Advertência por escrito" : "Só registro"],
      ["Entregue em", d.o.entregue_em ? dataBR(d.o.entregue_em) : ""],
      ["Registrado por", d.responsavel],
    ],
  });
  return { doc: f.doc, nome: `ocorrencia-${(d.pessoa?.nome ?? "funcionaria").split(" ")[0].toLowerCase()}-${d.o.data_fato}.pdf` };
}

export function montarComunicado(c: Comunicado, pessoas: Pessoa[], responsavel: string) {
  const f = new Folha();
  f.cabecalho("COMUNICADO INTERNO");
  f.titulo(c.titulo.toUpperCase(), 11.5);
  f.y += 2;
  f.campo("Unidade", c.unidade === "Ambas" ? "Botafogo e Ipanema" : c.unidade);
  f.campo("Vigência a partir de", dataBR(c.vigencia_desde));
  f.y += 2;
  // Linha toda em MAIÚSCULAS = título de bloco (negrito).
  const ehTitulo = (l: string) => l.trim().length >= 6 && /\p{L}/u.test(l) && l.trim() === l.trim().toLocaleUpperCase("pt-BR");
  let paragrafo: string[] = [];
  const solta = () => {
    if (paragrafo.length) f.texto(paragrafo.join("\n"), { espaco: 1.5 });
    paragrafo = [];
  };
  for (const linha of c.texto.split("\n")) {
    if (ehTitulo(linha)) {
      solta();
      f.y += 1.5;
      f.texto(linha.trim(), { negrito: true, espaco: 0.5 });
    } else if (!linha.trim()) solta();
    else paragrafo.push(linha);
  }
  solta();
  f.y += 1.5;
  f.texto("CIÊNCIA", { negrito: true, espaco: 0.5 });
  f.texto("Declaro que recebi uma via deste comunicado, li e entendi o procedimento e as medidas em caso de descumprimento.");
  autoTable(f.doc, {
    startY: f.y,
    margin: { left: f.x, right: 20 },
    styles: { fontSize: 9.5, minCellHeight: 11, valign: "middle" },
    headStyles: { fillColor: [230, 230, 230], textColor: 20 },
    head: [["Nome da funcionária", "CPF", "Assinatura", "Data"]],
    body: (pessoas.length ? pessoas : Array.from({ length: 5 }, () => null)).map((p) => [p?.nome ?? "", p?.cpf ?? "", "", ""]),
  });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  f.y = ((f.doc as any).lastAutoTable?.finalY ?? f.y) + 4;
  f.assinatura(`${responsavel || "Responsável"} – pela empresa`);
  return { doc: f.doc, nome: `comunicado-${c.vigencia_desde}.pdf` };
}

type Montado = { doc: jsPDF; nome: string };
const baixar = ({ doc, nome }: Montado) => doc.save(nome);
export const pdfAdvertencia = (d: DadosMedida) => baixar(montarAdvertencia(d));
export const pdfSuspensao = (d: DadosMedida) => baixar(montarSuspensao(d));
export const pdfOcorrencia = (d: DadosMedida) => baixar(montarOcorrencia(d));
export const pdfComunicado = (c: Comunicado, pessoas: Pessoa[], responsavel: string) => baixar(montarComunicado(c, pessoas, responsavel));
