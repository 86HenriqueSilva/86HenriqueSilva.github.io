/**
 * Simulador de churn com o resultado real do modelo na base de teste.
 * Cada quadradinho é um cliente, do maior para o menor risco previsto.
 */
import { $, BaseChurn, ajustar, animar, calmo, numero } from '../nucleo/base';

export function iniciarChurn(b: BaseChurn) {
  const c = $<HTMLCanvasElement>('clientes'),
    controle = $<HTMLInputElement>('quantos'),
    real = [...b.ordem].map(Number);
  const acumulado = real.reduce<number[]>((s, v) => (s.push(s[s.length - 1] + v), s), [0]);
  let [g, l, h] = ajustar(c),
    mostrado = 0;
  new ResizeObserver(() => {
    [g, l, h] = ajustar(c);
    sujo = true;
  }).observe(c);
  let sujo = true;
  const grade = () => {
    const lado = Math.floor(Math.sqrt((l * h) / b.clientes));
    let p = lado;
    while (Math.ceil(b.clientes / Math.floor(l / p)) * p > h) p -= 0.25;
    return { p, cols: Math.floor(l / p) };
  };
  const texto = () => {
    const n = Math.round((b.clientes * +controle.value) / 100),
      achou = acumulado[n],
      sorte = Math.round((n * b.cancelaram) / b.clientes);
    $('contatos').textContent = numero(n);
    $('achados').textContent = numero(achou);
    $('acaso').textContent = numero(sorte);
    $('taxa').textContent = numero((achou / n) * 100) + '%';
    $('barraModelo').style.width = (achou / b.cancelaram) * 100 + '%';
    $('barraAcaso').style.width = (sorte / b.cancelaram) * 100 + '%';
    controle.setAttribute('aria-valuetext', `${controle.value}% dos clientes`);
  };
  controle.oninput = texto;
  texto();
  const arrastar = (e: PointerEvent) => {
    if (e.type === 'pointermove' && !e.buttons) return;
    const r = c.getBoundingClientRect(),
      { p, cols } = grade(),
      i = Math.floor((e.clientY - r.top) / p) * cols + (e.clientX - r.left) / p;
    controle.value = String(Math.max(1, Math.min(100, Math.round((i / b.clientes) * 100))));
    texto();
  };
  c.addEventListener('pointerdown', arrastar);
  c.addEventListener('pointermove', arrastar);
  animar(c, dt => {
    const alvo = (b.clientes * +controle.value) / 100;
    if (Math.abs(alvo - mostrado) < 0.5 && !sujo) return;
    sujo = false;
    mostrado = calmo ? alvo : mostrado + (alvo - mostrado) * Math.min(1, dt * 7);
    const { p, cols } = grade();
    g.clearRect(0, 0, l, h);
    const e = getComputedStyle(c),
      neutro = e.color,
      claro = e.borderTopColor;
    for (let i = 0; i < b.clientes; i++) {
      const dentro = i < mostrado,
        borda = dentro && mostrado - i < cols && Math.abs(alvo - mostrado) > 2;
      g.globalAlpha = dentro ? 1 : real[i] ? 0.4 : 0.5;
      g.fillStyle = real[i] ? '#e5361f' : dentro ? claro : neutro;
      const s = p * (borda ? 0.95 : dentro ? 0.8 : 0.5),
        x = ((i % cols) + 0.5) * p,
        y = (Math.floor(i / cols) + 0.5) * p;
      g.fillRect(x - s / 2, y - s / 2, s, s);
    }
    g.globalAlpha = 1;
  });
}
