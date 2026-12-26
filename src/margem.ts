/**
 * Ponte de margem de uma padaria fictícia.
 * Cada causa é aplicada em sequência, e o efeito é a diferença antes e depois.
 * Por isso a soma dos efeitos fecha exatamente com a variação total.
 */
import { $, el } from './base';

interface Causas { mix: number; preco: number; desconto: number; custo: number }
const PAES = { parte: .5, custo: .45 }, BOLOS = { custo: .75 }; // custo por real vendido

function margem(c: Causas): number {
  const parte = PAES.parte - c.mix / 100, custo = (parte * PAES.custo + (1 - parte) * BOLOS.custo) * (1 + c.custo / 100);
  return 1 - custo / ((1 + c.preco / 100) * (1 - c.desconto / 100));
}
const NOMES: [keyof Causas, string][] = [['mix', 'Venda mudou'], ['preco', 'Preço'], ['desconto', 'Descontos'], ['custo', 'Farinha']];
const pct = (v: number, sinal = false) => (sinal && v > 0 ? '+' : '') + (v * 100).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export function iniciarMargem() {
  const ponte = $('ponte'), colunas = ['Antes', ...NOMES.map(n => n[1]), 'Agora'].map(n => { const d = el('div'), b = el('i'), v = el('b'); d.append(v, b, el('span', n)); ponte.append(d); return { b, v }; });
  const ler = (): Causas => Object.fromEntries(NOMES.map(([k]) => [k, +$<HTMLInputElement>('c-' + k).value])) as unknown as Causas;
  const barra = (i: number, de: number, ate: number, texto: string, classe: string) => { const { b, v } = colunas[i], escala = 170, base = Math.max(0, Math.min(de, ate)), topo = Math.max(0, de, ate); b.style.bottom = `${base * escala + 9}%`; b.style.height = `${Math.max(.6, (topo - base) * escala)}%`; b.className = classe; v.textContent = texto; v.style.bottom = `${topo * escala + 11}%`; };
  const desenhar = () => { const alvo = ler(), feito: Causas = { mix: 0, preco: 0, desconto: 0, custo: 0 }; let m = margem(feito); const inicio = m, efeitos: [string, number][] = [];
    barra(0, 0, m, pct(m) + '%', 'total');
    NOMES.forEach(([k, nome], i) => { feito[k] = alvo[k]; const n = margem(feito); barra(i + 1, m, n, pct(n - m, true), n >= m ? 'sobe' : 'desce'); efeitos.push([nome, n - m]); m = n; $('v-' + k).textContent = (k === 'mix' ? alvo[k] + ' pontos' : alvo[k] + '%'); });
    barra(5, 0, m, pct(m) + '%', 'total'); const pior = efeitos.sort((a, b) => a[1] - b[1])[0];
    $('leitura').textContent = pior[1] < -.0005 ? `De cada R$ 100 vendidos, sobravam R$ ${pct(inicio)} e agora sobram R$ ${pct(m)}. O que mais pesou: ${pior[0].toLowerCase()}.` : `Nada puxou a margem para baixo. Sobram R$ ${pct(m)} de cada R$ 100.`; };
  NOMES.forEach(([k]) => { $<HTMLInputElement>('c-' + k).oninput = desenhar; }); desenhar();
}
