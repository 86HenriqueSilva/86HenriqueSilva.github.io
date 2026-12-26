/**
 * Palco de partículas: cada ponto é uma formação real.
 *
 * Padrão Estratégia: cada cena é uma função que devolve o DESTINO de cada ponto.
 * A física é uma só (mola com atrito), então trocar de cena é só trocar os destinos.
 */
import { $, AREAS, Formacao, ajustar, animar, calmo, numero } from './base';

interface Destino { x: number; y: number; r: number; a: number; giro?: number }
interface Rotulo { x: number; y: number; texto: string; tam: number; cor?: string; forte?: boolean }
interface Cena { destinos: Destino[]; rotulos: Rotulo[]; linhas: number[]; centro?: [number, number] }
interface Ponto { f: Formacao; x: number; y: number; vx: number; vy: number; r: number; a: number; fase: number }

const FUNDOS = [[9, 74, 214], [6, 38, 128], [8, 52, 160], [9, 74, 214], [6, 38, 128], [8, 52, 160]];
/** Letras em matriz de pontos 5 x 7, como numa impressora matricial. */
const LETRAS: Record<string, string[]> = {
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'], E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  N: ['10001', '11001', '11001', '10101', '10011', '10011', '10001'], R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  I: ['111', '010', '010', '010', '010', '010', '111'], Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'], U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'] };
const tempo = (d: string) => { const [a, m, dia] = d.split('-').map(Number); return a + (m - 1) / 12 + dia / 372; };

export class Palco {
  private pontos: Ponto[]; private cenas: Cena[] = []; private atual = 0; private mistura = 1;
  private g!: CanvasRenderingContext2D; private l = 0; private h = 0; private fundo = [...FUNDOS[0]];
  private mouse = { x: -999, y: -999 }; private alvo: Ponto | null = null; private area: string | null = null;

  constructor(private canvas: HTMLCanvasElement, dados: Formacao[]) {
    // Os maiores vêm primeiro: são posicionados antes e desenhados por baixo.
    this.pontos = [...dados].sort((a, b) => (b.horas ?? 0) - (a.horas ?? 0)).map((f, i) => ({ f, x: 0, y: 0, vx: 0, vy: 0, r: 0, a: 0, fase: i * 2.4 }));
    this.medir();
    this.pontos.forEach(p => { p.x = Math.random() * this.l; p.y = calmo ? this.h / 2 : -Math.random() * this.h; });
    new ResizeObserver(() => { if (canvas.clientWidth !== this.l || Math.abs(canvas.clientHeight - this.h) > 90) this.medir(); }).observe(canvas);
    const mover = (e: PointerEvent) => { const b = canvas.getBoundingClientRect(); this.mouse = { x: e.clientX - b.left, y: e.clientY - b.top }; this.apontar(); };
    canvas.addEventListener('pointermove', mover); canvas.addEventListener('pointerdown', mover);
    canvas.addEventListener('pointerleave', () => { this.mouse = { x: -999, y: -999 }; });
    animar(canvas, (dt, t) => this.quadro(dt, t));
  }
  irPara(i: number) { if (i === this.atual) return; this.atual = i; this.mistura = 0; }
  filtrar(a: string | null) { this.area = a; }

  private medir() {
    [this.g, this.l, this.h] = ajustar(this.canvas);
    this.cenas = [this.nome(), this.linha(2010), this.linha(2022), this.linha(2024), this.areas(), this.diplomas()];
  }
  /** Área livre para os pontos: à direita no computador, no alto no celular. */
  private regiao() { return this.l > 860 ? { x: this.l * .43, y: 90, l: this.l * .54, h: this.h - 170 } : { x: 14, y: 70, l: this.l - 28, h: this.h * .46 }; }

  /** Cena 1: o nome escrito com as próprias formações. Os pontos que sobram ficam soltos. */
  private nome(): Cena {
    const celulas: [number, number][] = []; let col = 0;
    for (const c of 'HENRIQUE') { LETRAS[c].forEach((lin, y) => [...lin].forEach((v, x) => v === '1' && celulas.push([col + x, y]))); col += LETRAS[c][0].length + 1; }
    const largo = this.l > 860, passo = Math.min((this.l * (largo ? .88 : .94)) / (col - 1), this.h * (largo ? .42 : .3) / 7);
    const x0 = (this.l - passo * (col - 2)) / 2, y0 = largo ? this.h * .15 : this.h * .16, n = this.pontos.length;
    return { linhas: [], rotulos: [], destinos: this.pontos.map((_, i) => {
      const c = celulas[(i * 37) % n]; // 37 espalha as cores pelas letras
      return c ? { x: x0 + c[0] * passo, y: y0 + c[1] * passo, r: passo * .41, a: 1 }
        : { x: (i * 97.3) % this.l, y: (i * 61.7) % this.h, r: 2 + i % 3, a: .35, giro: 26 }; }) };
  }
  /** Cenas 2 a 4: linha do tempo, acesa até o ano pedido. */
  private linha(ate: number): Cena {
    const R = this.regiao(), base = R.y + R.h, corte = R.l * .3, k = Math.min(1.15, R.l / 620);
    const x = (t: number) => R.x + (t < 2022 ? (t - 2006.8) / 15.2 * corte : corte + (t - 2022) / 5 * (R.l - corte)), feitos: Destino[] = [];
    for (const p of this.pontos) {
      const r = Math.max(k * 4, Math.sqrt(p.f.horas ?? 1) * k), cx = Math.min(R.x + R.l - r, Math.max(R.x + r, x(tempo(p.f.data)))); let y = 0;
      for (let i = 0; i < 500; i++) { y = R.y + R.h / 2 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 2.5; if (feitos.every(q => (q.x - cx) ** 2 + (q.y - y) ** 2 > (q.r + r + 1.5) ** 2)) break; }
      feitos.push({ x: cx, y, r, a: p.f.ano < ate ? 1 : .1 });
    }
    const anos = R.l < 500 ? [2007, 2022, 2024, 2026] : [2007, 2015, 2022, 2023, 2024, 2025, 2026];
    return { destinos: feitos, linhas: anos.map(x), rotulos: anos.map(a => ({ x: x(a) + 5, y: base + 22, texto: String(a), tam: 14 })) };
  }
  /** Cena 5: um grupo por área. */
  private areas(): Cena {
    const R = this.regiao(), nomes = Object.keys(AREAS), cols = R.l < 500 ? 3 : 3, k = Math.min(.95, R.l / 760), destinos: Destino[] = new Array(this.pontos.length), rotulos: Rotulo[] = [];
    nomes.forEach((nome, j) => {
      const cx = R.x + R.l * ((j % cols) + .5) / cols, cy = R.y + R.h * (Math.floor(j / cols) * .5 + .22), meus: Destino[] = []; let total = 0;
      this.pontos.forEach((p, i) => { if (p.f.area !== nome) return; total++;
        const r = Math.max(k * 4, Math.sqrt(p.f.horas ?? 1) * k); let d: Destino = { x: cx, y: cy, r, a: 1 };
        for (let s = 0; s < 900; s++) { const g = s * .5, q = s * .11; d = { x: cx + Math.cos(g) * q, y: cy + Math.sin(g) * q, r, a: 1 }; if (meus.every(m => (m.x - d.x) ** 2 + (m.y - d.y) ** 2 > (m.r + r + 1.5) ** 2)) break; }
        meus.push(d); destinos[i] = d; });
      const y = Math.max(...meus.map(m => m.y + m.r)) + 24, curto = R.l < 640 ? nome.split(/,| de | e /)[0] : nome;
      rotulos.push({ x: cx, y, texto: curto, tam: R.l < 500 ? 13 : 15, forte: true }, { x: cx, y: y + 20, texto: `${total} formações`, tam: 13 });
    });
    return { destinos, rotulos, linhas: [], centro: [0, 0] };
  }
  /** Cena 6: quatro diplomas no centro e o resto em órbita. */
  private diplomas(): Cena {
    const R = this.regiao(), cx = R.x + R.l / 2, cy = R.y + R.h / 2, m = Math.min(R.l, R.h), rot: Rotulo[] = []; let d = 0, o = 0;
    const curto = (t: string) => t.includes('Marketing') ? 'Marketing' : t.includes('Inform') ? 'Informática' : t.includes('Análise') ? 'Tecnólogo' : 'Dev. Sistemas';
    const destinos = this.pontos.map(p => {
      if (p.f.tipo === 'Diploma') { const a = d++ * Math.PI / 2 - .8, r = Math.sqrt(p.f.horas!) * m / 330, x = cx + Math.cos(a) * m * .19, y = cy + Math.sin(a) * m * .19;
        rot.push({ x, y: y - 2, texto: curto(p.f.titulo), tam: m < 420 ? 11 : 14, cor: '#071233', forte: true }, { x, y: y + 15, texto: numero(p.f.horas!) + ' h', tam: m < 420 ? 11 : 14, cor: '#071233' }); return { x, y, r, a: 1 }; }
      const i = o++, anel = i % 3, a = i * 2.39996; return { x: a, y: m * (.4 + anel * .05), r: Math.max(2.4, Math.min(m * .018, Math.sqrt(p.f.horas ?? 1) * .5)), a: .9, giro: -(.05 + anel * .025) }; });
    return { destinos, rotulos: rot, linhas: [], centro: [cx, cy] };
  }

  private apontar() {
    let melhor: Ponto | null = null, dist = 26;
    for (const p of this.pontos) { const d = Math.hypot(p.x - this.mouse.x, p.y - this.mouse.y) - p.r; if (d < dist && p.a > .3) { dist = d; melhor = p; } }
    if (melhor === this.alvo) return; this.alvo = melhor; const f = melhor?.f;
    $('agora').textContent = f ? `${f.titulo} · ${f.instituicao}, ${f.ano}${f.horas ? ' · ' + numero(f.horas) + ' h' : ''}` : 'Cada ponto é uma formação. Passe o mouse ou toque.';
  }
  private quadro(dt: number, t: number) {
    const { g, l, h } = this, cena = this.cenas[this.atual], giratoria = cena.centro && cena.centro[0] > 0 ? cena.centro : null;
    this.mistura = Math.min(1, this.mistura + dt * 1.6);
    this.fundo = this.fundo.map((v, i) => v + (FUNDOS[this.atual][i] - v) * Math.min(1, dt * 3));
    g.fillStyle = `rgb(${this.fundo.map(Math.round)})`; g.fillRect(0, 0, l, h);
    g.strokeStyle = `rgba(255,255,255,${.2 * this.mistura})`; g.lineWidth = 1;
    const R = this.regiao(); for (const x of cena.linhas) { g.beginPath(); g.moveTo(x, R.y); g.lineTo(x, R.y + R.h + 26); g.stroke(); }
    this.pontos.forEach((p, i) => {
      const d = cena.destinos[i]; let tx = d.x, ty = d.y;
      if (giratoria && d.giro) { const a = d.x + t * d.giro; tx = giratoria[0] + Math.cos(a) * d.y; ty = giratoria[1] + Math.sin(a) * d.y; }
      else if (!calmo) { const w = d.giro ?? Math.min(2.2, 9 / d.r, d.r * .22); tx += Math.sin(t * .9 + p.fase) * w; ty += Math.cos(t * .7 + p.fase * 1.3) * w; }
      const mx = p.x - this.mouse.x, my = p.y - this.mouse.y, md = Math.hypot(mx, my) || 1, empurra = md < 90 && p !== this.alvo ? (90 - md) * 16 : 0;
      if (calmo) { p.x = tx; p.y = ty; } else {
        const rig = 34 + (i % 7) * 5; p.vx += ((tx - p.x) * rig + mx / md * empurra) * dt; p.vy += ((ty - p.y) * rig + my / md * empurra) * dt;
        const atrito = Math.exp(-7.5 * dt); p.vx *= atrito; p.vy *= atrito; p.x += p.vx * dt; p.y += p.vy * dt; }
      const s = Math.min(1, dt * 6), apagado = this.area && p.f.area !== this.area ? .1 : 1;
      p.r += (d.r * (p === this.alvo ? 1.35 : 1) - p.r) * s; p.a += (d.a * apagado - p.a) * s;
      const rapido = Math.hypot(p.vx, p.vy); g.globalAlpha = p.a; g.fillStyle = AREAS[p.f.area];
      if (rapido > 240) { g.globalAlpha = p.a * .35; g.strokeStyle = AREAS[p.f.area]; g.lineWidth = p.r * 1.3; g.lineCap = 'round'; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * .035, p.y - p.vy * .035); g.stroke(); g.globalAlpha = p.a; }
      g.beginPath(); g.arc(p.x, p.y, Math.max(.1, p.r), 0, 7); g.fill();
      if (p === this.alvo) { g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(p.x, p.y, p.r + 5, 0, 7); g.stroke(); }
    });
    g.textAlign = cena.linhas.length ? 'left' : 'center'; g.textBaseline = 'middle';
    for (const r of cena.rotulos) { g.globalAlpha = Math.max(0, this.mistura * 2 - 1); g.fillStyle = r.cor ?? '#fff'; g.font = `${r.forte ? 700 : 400} ${r.tam}px Archivo,Arial,sans-serif`; g.fillText(r.texto, r.x, r.y); }
    g.globalAlpha = 1;
  }
}
