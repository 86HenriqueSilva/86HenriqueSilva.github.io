/** Estudo 1: cancelamento de clientes, com exploração por filtros sobre a base real do desafio. */
import { $, el } from '../nucleo/base';
import { iniciarContato } from '../nucleo/contato';
import { iniciarNobreak } from '../nucleo/energia';
import { iniciarModelo } from '../componentes/modelo';
import { Estudos, abrirEstudos, barras, br, mostrarSql } from '../componentes/graficos';

const TEMPOS = ['até 6 meses', '7 a 12', '13 a 24', '25 a 48', 'mais de 48'];
const FILTROS: [string, number][] = [
  ['Contrato', 0],
  ['Internet', 1],
  ['Pagamento', 2],
  ['Suporte técnico', 3],
];
/** Abaixo disso a taxa oscila demais para virar decisão. */
const MINIMO = 30;

function explorar(cubo: Estudos['cubo']) {
  const escolhas: (string | null)[] = [null, null, null, null],
    media = (cubo.reduce((s, l) => s + l[6], 0) / cubo.reduce((s, l) => s + l[5], 0)) * 100;
  FILTROS.forEach(([nome, i]) => {
    const r = el('label', nome),
      s = el('select');
    s.append(new Option('Todos', ''));
    [...new Set(cubo.map(l => l[i] as string))].forEach(v => s.append(new Option(v, v)));
    s.onchange = () => {
      escolhas[i] = s.value || null;
      ver();
    };
    r.append(s);
    $('filtros').append(r);
  });
  $('limpar').onclick = () => {
    escolhas.fill(null);
    document.querySelectorAll<HTMLSelectElement>('#filtros select').forEach(s => {
      s.value = '';
    });
    ver();
  };
  const ver = () => {
    const l = cubo.filter(c => escolhas.every((e, i) => !e || c[i] === e)),
      soma = (k: 5 | 6 | 7, f = l) => f.reduce((s, c) => s + c[k], 0),
      n = soma(5),
      taxa = n ? (soma(6) / n) * 100 : 0;
    $('e-clientes').textContent = br(n);
    $('e-taxa').textContent = n ? br(taxa, 1) + '%' : 'sem dados';
    $('e-dif').textContent = n ? (taxa >= media ? '+' : '') + br(taxa - media, 1) : '0';
    barras(
      $('e-tempo'),
      TEMPOS.map((nome, t) => {
        const f = l.filter(c => c[4] === t),
          q = soma(5, f),
          v = q ? (soma(6, f) / q) * 100 : 0;
        return {
          nome,
          valor: v,
          texto: q ? br(v, 1) + '%' : 'sem clientes',
          nota: `${br(q)} clientes${q && q < MINIMO ? ', amostra pequena' : ''}`,
          forte: q >= MINIMO,
        };
      }),
      80,
    );
    $('e-leitura').textContent = !n
      ? 'Nenhum cliente reúne essas escolhas.'
      : n < MINIMO
        ? 'Poucos clientes neste recorte. Eu não decidiria nada com ele.'
        : taxa > media * 1.3
          ? `Este grupo cancela ${br(taxa / media, 1)} vezes a média. Vale agir aqui.`
          : taxa < media * 0.7
            ? 'Este grupo cancela bem menos que a média. Serve para entender o que segura o cliente.'
            : 'Este grupo cancela perto da média. O recorte ajuda pouco a decidir.';
  };
  ver();
}
iniciarContato();
iniciarNobreak();
void iniciarModelo();
void abrirEstudos().then(({ cancelamento: c, cubo }) => {
  barras(
    $('g-contrato'),
    c.contrato.linhas.map((l, i) => ({
      nome: String(l[0]),
      nota: `${br(+l[1])} clientes`,
      valor: +l[2],
      texto: br(+l[2], 1) + '%',
      forte: !i,
    })),
  );
  mostrarSql($('s-contrato'), c.contrato);
  const t = $('g-controle');
  c.controle.linhas.forEach(l => {
    const tr = el('tr');
    tr.append(
      el('th', String(l[0])),
      el('td', br(+l[1], 1) + '%', 'alto'),
      el('td', br(+l[2], 1) + '%'),
      el('td', br(+l[3])),
    );
    t.append(tr);
  });
  mostrarSql($('s-controle'), c.controle);
  barras(
    $('g-alvo'),
    c.alvo.linhas.map((l, i) => ({
      nome: `${l[0]} ${l[0] === 1 ? 'sinal' : 'sinais'}`,
      nota: `${br(+l[3])} ainda são clientes`,
      valor: +l[2],
      texto: br(+l[2], 1) + '%',
      forte: !i,
    })),
  );
  mostrarSql($('s-alvo'), c.alvo);
  explorar(cubo);
});
