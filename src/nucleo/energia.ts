/**
 * Abertura: um osciloscópio com a energia que alimenta o site.
 * Na rede, a onda é uma senoide. Na bateria, um nobreak comum entrega uma onda
 * em degraus, e é isso que aparece. O valor é calculado pelo instante em que o
 * sinal "passou", então a troca atravessa a tela da direita para a esquerda.
 */
import { $, ajustar, animar, calmo } from './base';

type Fonte = 'rede' | 'bateria';
const AUTONOMIA = 24,
  VELOCIDADE = 230,
  OMEGA = 2.5;

export function iniciarEnergia() {
  const c = $<HTMLCanvasElement>('onda'),
    palco = $('abertura'),
    chave = $<HTMLButtonElement>('chave'),
    estado = $('estado-energia'),
    carga = $('carga'),
    texto = $('carga-texto');
  let [g, l, h] = ajustar(c);
  new ResizeObserver(() => {
    [g, l, h] = ajustar(c);
  }).observe(c);
  const trocas: { t: number; f: Fonte }[] = [{ t: -99, f: 'rede' }];
  let agora = 0,
    nivel = 1,
    mx = -999;
  const fonte = () => trocas[trocas.length - 1].f;
  const trocar = (f: Fonte) => {
    trocas.push({ t: agora, f });
    if (trocas.length > 12) trocas.shift();
    const caiu = f === 'bateria';
    palco.classList.toggle('na-bateria', caiu);
    chave.setAttribute('aria-checked', String(!caiu));
    $('chave-nome').textContent = caiu ? 'Religar a energia' : 'Cortar a energia';
    estado.textContent = caiu
      ? 'A energia caiu. O site continua, agora na bateria.'
      : 'Energia normal. Experimente cortar.';
  };
  chave.onclick = () => trocar(fonte() === 'rede' ? 'bateria' : 'rede');
  palco.addEventListener('pointermove', e => {
    mx = e.clientX;
  });
  palco.addEventListener('pointerleave', () => {
    mx = -999;
  });

  const sinal = (t: number) => {
    let i = trocas.length - 1;
    while (i && trocas[i].t > t) i--;
    const { t: desde, f } = trocas[i],
      s = Math.sin(t * OMEGA);
    if (t - desde < 0.16 && i) return s * 0.12 * Math.sin(t * 90); // o instante da troca
    return f === 'rede' ? s : Math.abs(s) < 0.4 ? 0 : Math.sign(s) * 0.8;
  };
  animar(c, dt => {
    if (!calmo) agora += dt;
    else agora = Math.max(agora, 40);
    nivel = Math.max(0, Math.min(1, nivel + (fonte() === 'bateria' ? -dt / AUTONOMIA : dt / 5)));
    carga.style.setProperty('--n', nivel * 100 + '%');
    texto.textContent = `Bateria em ${Math.round(nivel * 100)}%`;
    if (!nivel && fonte() === 'bateria') trocar('rede');
    const grosso = Math.max(7, Math.min(15, l / 95)),
      amp = h / 2 - grosso;
    g.clearRect(0, 0, l, h);
    g.strokeStyle = getComputedStyle(c).color;
    g.lineWidth = grosso;
    g.lineJoin = 'round';
    g.beginPath();
    for (let x = -20; x <= l + 20; x += 2) {
      const perto = Math.exp(-(((x - mx) / 130) ** 2)),
        y = h / 2 - sinal(agora - (l - x) / VELOCIDADE) * amp * (0.72 + 0.28 * perto);
      x < -18 ? g.moveTo(x, y) : g.lineTo(x, y);
    }
    g.stroke();
  });
  if (calmo) agora = 40;
}

/** Guarda o site no aparelho e avisa quando a internet do visitante cair de verdade. */
export function iniciarNobreak() {
  // Link direto para uma seção: reposiciona quando as fontes terminam de carregar e mudam a altura do texto.
  const secao = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
  if (secao) document.fonts.ready.then(() => secao.scrollIntoView());
  if ('serviceWorker' in navigator && /(github\.io|localhost)$/.test(location.hostname))
    navigator.serviceWorker.register('sw.js').catch(() => {
      /* sem cópia local, o site segue normal */
    });
  const aviso = document.createElement('p');
  aviso.className = 'sem-rede';
  aviso.setAttribute('role', 'status');
  document.body.append(aviso);
  addEventListener('offline', () => {
    aviso.textContent = 'Sua internet caiu. O site continua funcionando.';
    aviso.classList.add('ver');
  });
  addEventListener('online', () => {
    aviso.textContent = 'Sua internet voltou.';
    setTimeout(() => aviso.classList.remove('ver'), 2500);
  });
}
