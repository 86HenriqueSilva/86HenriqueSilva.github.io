/**
 * Estudo de margem, com uma padaria fictícia.
 *
 * Aplicar as causas em sequência faz o efeito de cada uma depender da ordem.
 * Aqui o efeito é a média entre todas as ordens possíveis (valor de Shapley).
 * A soma continua fechando exatamente com a variação total.
 */
import { $, el } from './base';
import { iniciarContato } from './contato';
import { iniciarNobreak } from './energia';
import { br } from './graficos';

interface Causas { mix: number; preco: number; desconto: number; custo: number }
type Chave = keyof Causas;
const BASE = 100000, PAO = { parte: .5, custo: .45 }, BOLO = .75, ZERO: Causas = { mix: 0, preco: 0, desconto: 0, custo: 0 }, REAL: Causas = { mix: 15, preco: 6, desconto: 5, custo: 8 };
const NOMES: Record<Chave, string> = { mix: 'Clientes trocaram pão por bolo', preco: 'Reajuste de preço', desconto: 'Descontos dados', custo: 'Alta dos ingredientes' }, CHAVES = Object.keys(NOMES) as Chave[];

function resultado(c: Causas) { const parte = PAO.parte - c.mix / 100, receita = BASE * (1 + c.preco / 100) * (1 - c.desconto / 100), custos = BASE * (parte * PAO.custo + (1 - parte) * BOLO) * (1 + c.custo / 100); return { receita, custos, lucro: receita - custos, margem: (receita - custos) / receita }; }
const ordens = (v: Chave[]): Chave[][] => v.length < 2 ? [v] : v.flatMap((x, i) => ordens([...v.slice(0, i), ...v.slice(i + 1)]).map(r => [x, ...r]));
const TODAS = ordens(CHAVES);
/** Efeito de cada causa no lucro, em reais, médio entre as 24 ordens. */
function efeitos(c: Causas): Record<Chave, number> { const s = { ...ZERO }; TODAS.forEach(o => { const p = { ...ZERO }; let antes = resultado(p).lucro; o.forEach(k => { p[k] = c[k]; const l = resultado(p).lucro; s[k] += (l - antes) / TODAS.length; antes = l; }); }); return s; }

const reais = (v: number) => 'R$ ' + br(Math.abs(v)), sinal = (v: number) => (Math.round(v) < 0 ? '−' : '+') + reais(v), pct = (v: number) => br(v * 100, 1) + '%';
function tabela(c: Causas) { const a = resultado(ZERO), r = resultado(REAL), x = resultado(c), linha = (nome: string, f: (o: typeof a) => string) => { const tr = el('tr'); tr.append(el('th', nome), el('td', f(a)), el('td', f(r)), el('td', f(x), 'meu')); return tr; };
  $('dre').replaceChildren(linha('Receita', o => reais(o.receita)), linha('Custos', o => reais(o.custos)), linha('Lucro bruto', o => reais(o.lucro)), linha('Margem', o => pct(o.margem)), linha('Lucro em relação a antes', o => (o.lucro >= a.lucro ? '+' : '−') + br(Math.abs(o.lucro / a.lucro - 1) * 100, 1) + '%')); }
function decompor(alvo: HTMLElement, c: Causas) { const e = efeitos(c), teto = Math.max(1, ...CHAVES.map(k => Math.abs(e[k]))), u = el('ul', null, 'efeitos'); [...CHAVES].sort((a, b) => e[a] - e[b]).forEach(k => { const li = el('li'), i = el('i'); i.className = e[k] < 0 ? 'neg' : 'pos'; i.style.setProperty('--v', String(Math.abs(e[k]) / teto)); li.append(el('span', NOMES[k]), i, el('b', Math.abs(e[k]) < .5 ? 'R$ 0' : sinal(e[k]))); u.append(li); }); alvo.replaceChildren(u); return e; }

iniciarContato(); iniciarNobreak();
decompor($('g-real'), REAL); const total = resultado(REAL).lucro - resultado(ZERO).lucro; $('total-real').textContent = `Soma dos efeitos: ${sinal(total)}, igual à queda total do lucro.`;
const campos = Object.fromEntries(CHAVES.map(k => [k, $<HTMLInputElement>('c-' + k)])) as Record<Chave, HTMLInputElement>;
const ver = () => { const c = Object.fromEntries(CHAVES.map(k => [k, +campos[k].value])) as unknown as Causas; CHAVES.forEach(k => { $('v-' + k).textContent = k === 'mix' ? `${c[k]} pontos` : `${c[k]}%`; }); tabela(c); decompor($('g-cenario'), c); const d = resultado(c).lucro - resultado(REAL).lucro; $('m-cenario').textContent = Math.abs(d) < 1 ? 'Este é o que aconteceu. Mude os controles para montar outro cenário.' : `Neste cenário, a padaria lucraria ${reais(d)} a ${d > 0 ? 'mais' : 'menos'} por mês do que lucrou.`; };
CHAVES.forEach(k => { campos[k].oninput = ver; });
document.querySelectorAll<HTMLButtonElement>('[data-cenario]').forEach(b => { b.onclick = () => { const n = JSON.parse(b.dataset.cenario!) as Partial<Causas>; CHAVES.forEach(k => { campos[k].value = String({ ...REAL, ...n }[k]); }); ver(); }; }); ver();
