/** Retrato em pontos: a foto se forma como numa impressora e volta a ser ponto perto do mouse. */
import { $, ajustar, animar, calmo } from '../nucleo/base';

export function iniciarRetrato() {
  const c = $<HTMLCanvasElement>('retrato'),
    foto = new Image(),
    mouse = { x: -999, y: -999 };
  let g!: CanvasRenderingContext2D,
    l = 0,
    h = 0,
    luz: number[] = [],
    cols = 0,
    lins = 0,
    progresso = calmo ? 2 : 0;
  const P = 11,
    estado: number[] = [];
  const medir = () => {
    [g, l, h] = ajustar(c);
    cols = Math.ceil(l / P);
    lins = Math.ceil(h / P);
    const m = document.createElement('canvas');
    m.width = cols;
    m.height = lins;
    const mg = m.getContext('2d', { willReadFrequently: true })!;
    mg.drawImage(foto, 0, 0, cols, lins);
    const d = mg.getImageData(0, 0, cols, lins).data;
    luz = Array.from(
      { length: cols * lins },
      (_, i) => (d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11) / 255,
    );
  };
  const mover = (e: PointerEvent) => {
    const b = c.getBoundingClientRect();
    mouse.x = e.clientX - b.left;
    mouse.y = e.clientY - b.top;
  };
  c.addEventListener('pointermove', mover);
  c.addEventListener('pointerdown', mover);
  c.addEventListener('pointerleave', () => {
    mouse.x = -999;
  });
  foto.onload = () => {
    medir();
    new ResizeObserver(medir).observe(c);
    animar(c, dt => {
      progresso = Math.min(2, progresso + dt * 0.55);
      g.fillStyle = '#0b4dff';
      g.fillRect(0, 0, l, h);
      const ex = foto.width / l,
        ey = foto.height / h;
      for (let i = 0; i < luz.length; i++) {
        const x = (i % cols) * P,
          y = Math.floor(i / cols) * P,
          perto = Math.hypot(x + P / 2 - mouse.x, y + P / 2 - mouse.y);
        const alvo = perto < 70 ? 0 : Math.max(0, Math.min(1, (progresso - 0.35 - (y / h) * 0.9) * 2.4));
        estado[i] = (estado[i] ?? alvo) + (alvo - (estado[i] ?? alvo)) * Math.min(1, dt * 7);
        const v = estado[i];
        if (v < 0.98) {
          const r = P * 0.62 * Math.sqrt(luz[i]) * Math.min(1, progresso * 2.4);
          g.fillStyle = luz[i] > 0.5 ? '#ffcb0c' : '#fff';
          g.beginPath();
          g.arc(x + P / 2, y + P / 2, r, 0, 7);
          g.fill();
        }
        if (v > 0.02) {
          const s = P * v + (v > 0.98 ? 0.6 : 0),
            o = (P - P * v) / 2,
            w = Math.min(s, l - x - o),
            a = Math.min(s, h - y - o);
          if (w > 0 && a > 0) g.drawImage(foto, (x + o) * ex, (y + o) * ey, w * ex, a * ey, x + o, y + o, w, a);
        }
      }
    });
  };
  foto.src = 'imagens/henrique.jpg';
}
