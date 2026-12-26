/** Gráficos do currículo, em SVG, calculados a partir dos certificados e das datas. */
import { Curriculo, Vaga } from './curriculo-tipos';

const NS = 'http://www.w3.org/2000/svg';
function svg(tag: string, a: Record<string, string | number>, texto?: string) {
  const e = document.createElementNS(NS, tag);
  Object.entries(a).forEach(([k, x]) => e.setAttribute(k, String(x)));
  if (texto) e.textContent = texto;
  return e;
}

export function rosca(n: number, total: number) {
  const s = svg('svg', { viewBox: '0 0 220 220', role: 'img', 'aria-label': `${n} de ${total} formações` }),
    r = 84,
    volta = 2 * Math.PI * r,
    arco = svg('circle', {
      cx: 110,
      cy: 110,
      r,
      class: 'arco',
      'stroke-dasharray': `${(n / total) * volta} ${volta}`,
      transform: 'rotate(-90 110 110)',
    });
  (arco as SVGElement).style.setProperty('--volta', String(volta));
  s.append(
    svg('circle', { cx: 110, cy: 110, r, class: 'trilho' }),
    arco,
    svg('text', { x: 110, y: 118, class: 'grande' }, String(n)),
    svg('text', { x: 110, y: 142, class: 'meio' }, `de ${total}`),
  );
  return s;
}

export function crescimento(anos: number[]) {
  const de = 2007,
    ate = 2026,
    L = 320,
    A = 200,
    x = (a: number) => 8 + ((a - de) / (ate - de)) * (L - 16),
    acum = Array.from({ length: ate - de + 1 }, (_, i) => anos.filter(a => a <= de + i).length),
    teto = Math.max(1, acum[acum.length - 1]),
    y = (v: number) => A - 28 - (v / teto) * (A - 62);
  const s = svg('svg', {
      viewBox: `0 0 ${L} ${A}`,
      role: 'img',
      'aria-label': `De ${acum[0]} formações em ${de} a ${teto} em ${ate}`,
    }),
    pts = acum.map((v, i) => `${x(de + i)},${y(v)}`).join(' ');
  s.append(
    svg('polygon', { points: `${x(de)},${A - 28} ${pts} ${x(ate)},${A - 28}`, class: 'area' }),
    svg('polyline', { points: pts, class: 'linha', pathLength: 1 }),
    svg('circle', { cx: x(ate), cy: y(teto), r: 6, class: 'ponta' }),
    svg('text', { x: x(ate) - 2, y: y(teto) - 13, class: 'fim' }, String(teto)),
    svg('text', { x: 8, y: A - 8 }, String(de)),
    svg('text', { x: L - 8, y: A - 8, class: 'fim' }, String(ate)),
  );
  return s;
}

export function linhaDoTempo(c: Curriculo, v: Vaga) {
  const L = 320,
    de = 2008,
    ate = 2027,
    x = (a: number) => ((a - de) / (ate - de)) * L,
    s = svg('svg', { viewBox: `0 0 ${L} 230`, role: 'img', 'aria-label': 'Linha do tempo das experiências' });
  [...c.experiencias].reverse().forEach((e, i) => {
    const y = 6 + i * 33,
      w = Math.max(9, x(e.fim) - x(e.inicio)),
      forte = e.itens.some(([, m]) => m.includes(v.focos[0])),
      letras = e.curto.length * 8 + 12,
      dentro = w > letras,
      direita = !dentro && x(e.inicio) < letras;
    const r = svg('rect', { x: x(e.inicio), y, width: w, height: 24, class: forte ? 'forte' : 'fraco' });
    (r as SVGElement).style.setProperty('--i', String(i));
    s.append(
      r,
      svg(
        'text',
        {
          x: dentro ? x(e.inicio) + 7 : direita ? x(e.fim) + 6 : x(e.inicio) - 6,
          y: y + 17,
          class: dentro ? 'dentro' + (forte ? ' claro' : '') : direita ? 'dentro' : 'fim',
        },
        e.curto,
      ),
    );
  });
  s.append(svg('text', { x: 0, y: 224 }, '2008'), svg('text', { x: L, y: 224, class: 'fim' }, 'hoje'));
  return s;
}
