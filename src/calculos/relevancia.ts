/** Regras que decidem o que aparece primeiro no currículo de cada vaga. */
export type Item = [texto: string, marcas: string[]];

/** Quanto mais cedo o foco aparece na vaga, mais o item pesa. Sem foco em comum, vale zero. */
export function peso(marcas: string[], focos: string[]): number {
  return Math.max(0, ...marcas.map(m => (focos.includes(m) ? focos.length - focos.indexOf(m) : 0)));
}

/** Os itens mais relevantes, até o limite. O primeiro sempre fica, para nenhum emprego sair vazio. */
export function escolherItens(itens: Item[], focos: string[], limite: number): string[] {
  return itens
    .map(([texto, marcas]) => ({ texto, valor: peso(marcas, focos) }))
    .sort((a, b) => b.valor - a.valor)
    .slice(0, limite)
    .filter((item, i) => i === 0 || item.valor > 0)
    .map(item => item.texto);
}

/** Atribuições escolhidas a dedo para a vaga. O nome é a primeira marca de cada item. */
export function atribuicoes(itens: Item[], nomes: string[]): string[] {
  return nomes.flatMap(nome => itens.filter(([, marcas]) => marcas[0] === nome).map(([texto]) => texto));
}
