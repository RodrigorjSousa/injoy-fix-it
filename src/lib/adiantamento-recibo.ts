import jsPDF from "jspdf";
import { currency, dateBR, FORMAS } from "@/lib/financeiro";
import { mesBR, normNome, somaAdiantamentos, valorPorExtenso, type Adiantamento } from "@/lib/adiantamentos";

/** Recibo para a pessoa assinar ao receber o adiantamento (total do adiantamento, com as parcelas). */
export function reciboPdf(a: Adiantamento, grupo: Adiantamento[]) {
  const itens = (grupo.length ? grupo : [a])
    .slice()
    .sort((x, y) => (x.descontar_a_partir ?? "").localeCompare(y.descontar_a_partir ?? ""));
  const total = somaAdiantamentos(itens);
  const nParc = Math.max(a.parcelas ?? 1, 1);
  const meses = [
    ...new Set(itens.map((i) => i.descontar_a_partir?.slice(0, 7)).filter(Boolean)),
  ] as string[];
  const doc = new jsPDF();
  const valor = currency.format(total);
  doc.setFontSize(16);
  doc.text("RECIBO DE ADIANTAMENTO", 105, 25, { align: "center" });
  doc.setFontSize(12);
  doc.text(valor, 190, 40, { align: "right" });
  const desconto =
    nParc > 1
      ? `descontado em ${nParc} parcelas mensais` +
        (meses.length ? `, de ${mesBR(meses[0])} a ${mesBR(meses[meses.length - 1])}` : "") +
        `, dos meus pagamentos (salário ou plantões), conforme abaixo.`
      : `descontado do meu pagamento (salário ou plantões)` +
        (meses.length ? ` a partir de ${mesBR(meses[0])}.` : ".");
  const texto =
    `Eu, ${a.pessoa_nome}, declaro que recebi de IN.JOY Hostel Design Pousada (unidade ${a.unidade}) ` +
    `a quantia de ${valor} (${valorPorExtenso(total)}), em ${dateBR(a.data_adiantamento)}, por ` +
    `${FORMAS[a.forma_pagamento] ?? a.forma_pagamento}, a título de ADIANTAMENTO, e autorizo que este valor seja ` +
    desconto +
    (a.observacoes ? `\n\nObservação: ${a.observacoes}` : "");
  doc.text(doc.splitTextToSize(texto, 170), 20, 55);
  let y = 110;
  if (nParc > 1) {
    doc.setFontSize(10);
    for (const i of itens) {
      doc.text(
        `Parcela ${i.parcela}/${i.parcelas} · ${mesBR(i.descontar_a_partir)} · ${currency.format(i.valor)}`,
        25,
        y,
      );
      y += 6;
    }
    doc.setFontSize(12);
    y += 6;
  }
  doc.text(`Rio de Janeiro, ${dateBR(a.data_adiantamento)}.`, 20, y + 10);
  if (a.assinatura_png && a.assinado_em) {
    try {
      doc.addImage(a.assinatura_png, "PNG", 22, y + 18, 60, 22);
    } catch {
      /* assinatura ilegível: o recibo sai sem a imagem */
    }
  }
  doc.line(20, y + 40, 110, y + 40);
  doc.text(a.pessoa_nome, 20, y + 47);
  doc.setFontSize(9);
  doc.text("Assinatura de quem recebeu", 20, y + 53);
  if (a.assinado_em)
    doc.text(
      `Assinado digitalmente no aplicativo INJOY, com o login da própria pessoa, em ${new Date(a.assinado_em).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })}.`,
      20,
      y + 60,
    );
  doc.save(
    `recibo-adiantamento-${normNome(a.pessoa_nome).replace(/\s+/g, "-")}-${a.data_adiantamento}.pdf`,
  );
}
