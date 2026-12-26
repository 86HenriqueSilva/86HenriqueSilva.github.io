/** Página inicial da versão B: achado em destaque, currículo por vaga e contato. */
import { $, Formacao, calmo, carregar, el, numero, semAcento } from '../nucleo/base';
import { iniciarContato } from '../nucleo/contato';
import { iniciarCurriculo } from '../componentes/curriculo';
import { iniciarNobreak } from '../nucleo/energia';
import { abrirEstudos, br } from '../componentes/graficos';

const NS = 'http://www.w3.org/2000/svg';
const no = (t: string, a: Record<string, string | number>, texto?: string) => {
  const e = document.createElementNS(NS, t);
  Object.entries(a).forEach(([k, v]) => e.setAttribute(k, String(v)));
  if (texto) e.textContent = texto;
  return e;
};

/** O fio que no site anterior era energia aqui vira resultado: a curva real de cancelamento. */
async function achado() {
  const { cancelamento } = await abrirEstudos(),
    l = cancelamento.tempo.linhas,
    s = $<SVGSVGElement>('curva'),
    L = 560,
    A = 330,
    x = (i: number) => 34 + (i * (L - 78)) / (l.length - 1),
    y = (v: number) => A - 52 - (v / 55) * (A - 110);
  const pts = l.map((r, i) => `${x(i)},${y(+r[2])}`).join(' ');
  s.setAttribute('viewBox', `0 0 ${L} ${A}`);
  s.append(
    no('line', { x1: 0, x2: L, y1: A - 52, y2: A - 52, class: 'eixo' }),
    no('polyline', { points: pts, pathLength: 1, class: calmo ? 'fio' : 'fio traca' }),
  );
  l.forEach((r, i) => {
    s.append(
      no('circle', { cx: x(i), cy: y(+r[2]), r: 9 }),
      no('text', { x: x(i), y: y(+r[2]) - 22, class: 'valor' }, `${br(+r[2])}%`),
      no('text', { x: x(i), y: A - 22, class: 'rotulo' }, String(r[0]).slice(3)),
    );
  });
}

function acervo(dados: Formacao[]) {
  const busca = $<HTMLInputElement>('busca'),
    listar = () => {
      const q = semAcento(busca.value).split(/\s+/).filter(Boolean),
        r = dados
          .filter(d => {
            const t = semAcento(`${d.titulo} ${d.instituicao} ${d.area} ${d.ano}`);
            return q.every(p => t.includes(p));
          })
          .sort((a, b) => (b.horas ?? 0) - (a.horas ?? 0));
      $('lista').replaceChildren(
        ...r.slice(0, busca.value ? 40 : 6).map(d => {
          const li = el('li');
          li.append(
            el('span', d.ano),
            el('b', d.titulo),
            el('span', d.instituicao),
            el('span', d.horas ? numero(d.horas) + ' h' : 'sem carga informada'),
          );
          return li;
        }),
      );
      $('conta').textContent = busca.value
        ? `${r.length} de ${dados.length} registros`
        : `As 6 maiores, de ${dados.length} registros`;
    };
  busca.oninput = listar;
  listar();
}

iniciarContato();
iniciarNobreak();
void achado();
void carregar<Formacao[]>('certificados').then(d => {
  acervo(d);
  return iniciarCurriculo(d);
});
