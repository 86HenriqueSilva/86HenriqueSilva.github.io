/** Estudo de margem: mostra os efeitos calculados e deixa o visitante montar outro cenário. */
import { CAUSAS, Causa, Causas, Resultado, SEM_MUDANCA, efeitos, resultado } from '../calculos/margem';
import { $, el } from '../nucleo/base';
import { iniciarContato } from '../nucleo/contato';
import { iniciarNobreak } from '../nucleo/energia';
import { br } from '../componentes/graficos';

const REAL: Causas = { mix: 15, preco: 6, desconto: 5, custo: 8 };
const NOMES: Record<Causa, string> = {
  mix: 'Clientes trocaram pão por bolo',
  preco: 'Reajuste de preço',
  desconto: 'Descontos dados',
  custo: 'Alta dos ingredientes',
};

const reais = (v: number) => 'R$ ' + br(Math.abs(v)),
  sinal = (v: number) => (Math.round(v) < 0 ? '−' : '+') + reais(v),
  pct = (v: number) => br(v * 100, 1) + '%';
function tabela(c: Causas) {
  const a = resultado(SEM_MUDANCA),
    r = resultado(REAL),
    x = resultado(c),
    linha = (nome: string, f: (o: Resultado) => string) => {
      const tr = el('tr');
      tr.append(el('th', nome), el('td', f(a)), el('td', f(r)), el('td', f(x), 'meu'));
      return tr;
    };
  $('dre').replaceChildren(
    linha('Receita', o => reais(o.receita)),
    linha('Custos', o => reais(o.custos)),
    linha('Lucro bruto', o => reais(o.lucro)),
    linha('Margem', o => pct(o.margem)),
    linha(
      'Lucro em relação a antes',
      o => (o.lucro >= a.lucro ? '+' : '−') + br(Math.abs(o.lucro / a.lucro - 1) * 100, 1) + '%',
    ),
  );
}
function decompor(alvo: HTMLElement, c: Causas) {
  const e = efeitos(c),
    teto = Math.max(1, ...CAUSAS.map(k => Math.abs(e[k]))),
    u = el('ul', null, 'efeitos');
  [...CAUSAS]
    .sort((a, b) => e[a] - e[b])
    .forEach(k => {
      const li = el('li'),
        i = el('i');
      i.className = e[k] < 0 ? 'neg' : 'pos';
      i.style.setProperty('--v', String(Math.abs(e[k]) / teto));
      li.append(el('span', NOMES[k]), i, el('b', Math.abs(e[k]) < 0.5 ? 'R$ 0' : sinal(e[k])));
      u.append(li);
    });
  alvo.replaceChildren(u);
  return e;
}

iniciarContato();
iniciarNobreak();
decompor($('g-real'), REAL);
const total = resultado(REAL).lucro - resultado(SEM_MUDANCA).lucro;
$('total-real').textContent = `Soma dos efeitos: ${sinal(total)}, igual à queda total do lucro.`;
const campos = Object.fromEntries(CAUSAS.map(k => [k, $<HTMLInputElement>('c-' + k)])) as Record<
  Causa,
  HTMLInputElement
>;
const ver = () => {
  const c = Object.fromEntries(CAUSAS.map(k => [k, +campos[k].value])) as unknown as Causas;
  CAUSAS.forEach(k => {
    $('v-' + k).textContent = k === 'mix' ? `${c[k]} pontos` : `${c[k]}%`;
  });
  tabela(c);
  decompor($('g-cenario'), c);
  const d = resultado(c).lucro - resultado(REAL).lucro;
  $('m-cenario').textContent =
    Math.abs(d) < 1
      ? 'Este é o que aconteceu. Mude os controles para montar outro cenário.'
      : `Neste cenário, a padaria lucraria ${reais(d)} a ${d > 0 ? 'mais' : 'menos'} por mês do que lucrou.`;
};
CAUSAS.forEach(k => {
  campos[k].oninput = ver;
});
document.querySelectorAll<HTMLButtonElement>('[data-cenario]').forEach(b => {
  b.onclick = () => {
    const n = JSON.parse(b.dataset.cenario!) as Partial<Causas>;
    CAUSAS.forEach(k => {
      campos[k].value = String({ ...REAL, ...n }[k]);
    });
    ver();
  };
});
ver();
