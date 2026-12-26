/** Evolução da marca H.info: um controle deslizante revela a nova sobre a primeira. */
import { $, calmo } from '../nucleo/base';

export function iniciarMarca() {
  const quadro = $('evolui'),
    tempo = $<HTMLInputElement>('tempo');
  let quadroId = 0,
    usado = false;
  const mostrar = (v: number) => {
    tempo.value = String(v);
    quadro.style.setProperty('--t', v + '%');
    $('ver-antes').setAttribute('aria-pressed', String(v < 50));
    $('ver-hoje').setAttribute('aria-pressed', String(v >= 50));
  };
  const parar = () => {
    usado = true;
    cancelAnimationFrame(quadroId);
  };
  /** Leva o controle até o destino com desaceleração. */
  const ir = (destino: number) => {
    cancelAnimationFrame(quadroId);
    const de = +tempo.value;
    if (calmo) {
      mostrar(destino);
      return;
    }
    let inicio = 0;
    const passo = (t: number) => {
      inicio ||= t;
      const p = Math.min(1, (t - inicio) / 1400);
      mostrar(de + (destino - de) * (1 - (1 - p) ** 3));
      if (p < 1) quadroId = requestAnimationFrame(passo);
    };
    quadroId = requestAnimationFrame(passo);
  };
  tempo.oninput = () => {
    parar();
    mostrar(+tempo.value);
  };
  tempo.onpointerdown = parar;
  $('ver-antes').onclick = () => {
    parar();
    ir(0);
  };
  $('ver-hoje').onclick = () => {
    parar();
    ir(100);
  };
  // Ao aparecer pela primeira vez, mostra a marca antiga e depois revela a nova.
  const olho = new IntersectionObserver(
    ([e]) => {
      if (!e.isIntersecting) return;
      olho.disconnect();
      setTimeout(() => {
        if (!usado) ir(100);
      }, 1200);
    },
    { threshold: 0.5 },
  );
  olho.observe(quadro);
}
