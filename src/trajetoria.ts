/**
 * Trajetória: uma linha contínua atravessa a carreira.
 * Cada fase tem uma forma de onda própria, e a linha é desenhada com a rolagem.
 */
import { $, calmo } from './base';

/** Formas de onda de cada fase. Recebem de 0 a 1 e devolvem o desvio lateral. */
const FORMAS: Record<string, (u: number) => number> = {
  circuito: u => [0, .8, .8, -.5, -.5, .5, .5, 0][Math.min(7, Math.floor(u * 8))],
  senoide: u => Math.sin(u * Math.PI * 6),
  pulso: u => { const v = (u * 3) % 1; return v > .42 && v < .48 ? -.45 : v >= .48 && v < .54 ? 1 : v >= .54 && v < .6 ? -.7 : 0; },
  quadrada: u => (Math.floor(u * 6) % 2 ? .75 : -.75) * (u > .02 && u < .98 ? 1 : 0),
  soma: u => Math.sin(u * Math.PI * 4) * .55 + Math.sin(u * Math.PI * 14) * .35,
  dente: u => ((u * 4) % 1) * 1.5 - .75,
  dados: u => [0, .2, .1, .45, .3, .6, .5, .95][Math.min(7, Math.floor(u * 8))] };

export function iniciarTrajetoria() {
  const area = $('fases'), caminho = $<SVGPathElement>('fio'), sombra = $<SVGPathElement>('fio-fundo'), svg = caminho.ownerSVGElement!, fases = [...area.querySelectorAll<HTMLElement>('.fase')]; let total = 0;
  const montar = () => { const topo = area.getBoundingClientRect().top, alto = area.offsetHeight, larg = svg.clientWidth, meio = larg / 2, amp = larg * .36; svg.setAttribute('viewBox', `0 0 ${larg} ${alto}`); let d = `M${meio} 0`;
    fases.forEach(f => { const r = f.getBoundingClientRect(), y0 = r.top - topo, faixa = Math.min(r.height * .72, 330), forma = FORMAS[f.dataset.onda!]; d += `L${meio} ${y0.toFixed(1)}`; const n = 150; for (let i = 0; i <= n; i++) d += `L${(meio + forma(i / n) * amp * Math.min(1, i / 6, (n - i) / 6)).toFixed(1)} ${(y0 + 14 + i / n * faixa).toFixed(1)}`; });
    d += `L${meio} ${alto}`; caminho.setAttribute('d', d); sombra.setAttribute('d', d); total = caminho.getTotalLength(); caminho.style.strokeDasharray = `${total}`; rolar(); };
  const rolar = () => { const r = area.getBoundingClientRect(), p = calmo ? 1 : Math.max(0, Math.min(1, (innerHeight * .62 - r.top) / r.height)); 
    // A linha acompanha a altura na tela, e não o comprimento: ondas longas não atrasam o desenho.
    let a = 0, b = total; const alvo = p * r.height; for (let i = 0; i < 16; i++) { const m = (a + b) / 2; if (caminho.getPointAtLength(m).y < alvo) a = m; else b = m; } caminho.style.strokeDashoffset = String(total - (p >= 1 ? total : a));
    fases.forEach(f => f.classList.toggle('acesa', f.getBoundingClientRect().top < innerHeight * .62)); };
  let marcado = false; addEventListener('scroll', () => { if (marcado) return; marcado = true; requestAnimationFrame(() => { marcado = false; const r = area.getBoundingClientRect(); if (r.bottom > -200 && r.top < innerHeight + 200) rolar(); }); }, { passive: true });
  new ResizeObserver(montar).observe(area); montar();
}
