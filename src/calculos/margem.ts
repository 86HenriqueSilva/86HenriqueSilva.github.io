/**
 * Decomposição de margem de uma loja fictícia. Só matemática: nada aqui conhece a página.
 *
 * Aplicar as causas em sequência faz o efeito de cada uma depender da ordem.
 * Por isso o efeito oficial é a média entre todas as ordens possíveis (valor de Shapley),
 * e a soma continua fechando exatamente com a variação total.
 */
export interface Causas {
  mix: number;
  preco: number;
  desconto: number;
  custo: number;
}
export type Causa = keyof Causas;

export const CAUSAS: Causa[] = ['mix', 'preco', 'desconto', 'custo'];
export const SEM_MUDANCA: Causas = { mix: 0, preco: 0, desconto: 0, custo: 0 };

/** Venda mensal de referência, em reais, e custo por real vendido de cada produto. */
const VENDA = 100000;
const PAO = { parte: 0.5, custo: 0.45 };
const BOLO = { custo: 0.75 };

export function resultado(c: Causas) {
  const partePao = PAO.parte - c.mix / 100;
  const custoMedio = partePao * PAO.custo + (1 - partePao) * BOLO.custo;
  const receita = VENDA * (1 + c.preco / 100) * (1 - c.desconto / 100);
  const custos = VENDA * custoMedio * (1 + c.custo / 100);
  const lucro = receita - custos;
  return { receita, custos, lucro, margem: lucro / receita };
}
export type Resultado = ReturnType<typeof resultado>;

/** Todas as ordens possíveis de uma lista. */
export function ordens<T>(itens: T[]): T[][] {
  if (itens.length < 2) return [itens];
  return itens.flatMap((item, i) =>
    ordens([...itens.slice(0, i), ...itens.slice(i + 1)]).map(resto => [item, ...resto]),
  );
}

const TODAS_AS_ORDENS = ordens(CAUSAS);

/** Efeito de cada causa no lucro, em reais, médio entre as 24 ordens. */
export function efeitos(c: Causas): Causas {
  const soma = { ...SEM_MUDANCA };
  for (const ordem of TODAS_AS_ORDENS) {
    const parcial = { ...SEM_MUDANCA };
    let antes = resultado(parcial).lucro;
    for (const causa of ordem) {
      parcial[causa] = c[causa];
      const depois = resultado(parcial).lucro;
      soma[causa] += (depois - antes) / TODAS_AS_ORDENS.length;
      antes = depois;
    }
  }
  return soma;
}
