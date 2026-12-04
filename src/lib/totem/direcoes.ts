// Como chegar ao quarto, impresso no comprovante logo abaixo do quarto.
// Só a direção do quarto do hóspede (não a lista toda). Quarto sem direção
// cadastrada não imprime nada.

export type Direcao = "escada" | "cozinha" | "corredor";

const POR_UNIDADE: Record<string, Partial<Record<Direcao, number[]>>> = {
  Botafogo: {
    escada: [107, 108, 109, 110, 111, 112],
    cozinha: [2, 3, 5, 6, 113, 114, 115, 117, 118],
    corredor: [301, 401, 501],
  },
};

/** "APT 109", "APT SUP 005", "109" -> 109. */
export function numeroDoQuarto(nome: string): number | null {
  const m = nome.match(/(\d+)\s*$/) ?? nome.match(/(\d+)/);
  return m ? Number(m[1]) : null;
}

export function direcaoDoQuarto(unidade: string, quarto: string): Direcao | null {
  const n = numeroDoQuarto(quarto);
  if (n === null) return null;
  const mapa = POR_UNIDADE[unidade];
  if (!mapa) return null;
  for (const [d, lista] of Object.entries(mapa) as [Direcao, number[]][]) if (lista.includes(n)) return d;
  return null;
}
