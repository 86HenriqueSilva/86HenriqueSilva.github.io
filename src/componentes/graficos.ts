/** Peças reutilizáveis dos estudos: barras, tabela e o SQL que gerou cada número. */
import { carregar, el } from '../nucleo/base';

export interface Consulta {
  sql: string;
  colunas: string[];
  linhas: (string | number)[][];
}
export interface Estudos {
  cancelamento: Record<string, Consulta>;
  impressao: Record<string, Consulta>;
  cubo: [string, string, string, string, number, number, number, number][];
}
export const abrirEstudos = () => carregar<Estudos>('estudos');
export const br = (n: number, casas = 0) =>
  n.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });

export interface Barra {
  nome: string;
  valor: number;
  texto: string;
  forte?: boolean;
  nota?: string;
}
/** Barras horizontais em HTML: o leitor de tela lê nome e valor, sem depender do desenho. */
export function barras(alvo: HTMLElement, itens: Barra[], teto = Math.max(...itens.map(i => i.valor))) {
  let lista = alvo.querySelector('ul');
  if (!lista || lista.children.length !== itens.length) {
    lista = el('ul', null, 'barras-h');
    itens.forEach(() => {
      const li = el('li');
      li.append(el('span'), el('i'), el('b'));
      lista!.append(li);
    });
    alvo.replaceChildren(lista);
  }
  itens.forEach((d, k) => {
    const [nome, barra, valor] = [...lista!.children[k].children] as HTMLElement[];
    nome.textContent = d.nome;
    if (d.nota) nome.append(el('small', d.nota));
    valor.textContent = d.texto;
    barra.className = d.forte === false ? 'fraca' : '';
    barra.style.setProperty('--v', String(teto ? d.valor / teto : 0));
  });
}
/** Mostra a consulta exata, guardada em um bloco que abre sob demanda. */
export function mostrarSql(alvo: HTMLElement, c: Consulta) {
  const d = el('details', null, 'sql'),
    cod = el('code', c.sql),
    pre = el('pre');
  pre.tabIndex = 0;
  pre.append(cod);
  d.append(el('summary', 'Ver o SQL desta análise'), pre);
  alvo.append(d);
}
