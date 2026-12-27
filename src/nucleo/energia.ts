/**
 * Abertura: um osciloscópio com a energia que alimenta o site.
 * Na rede, a onda é uma senoide. Na bateria, um nobreak comum entrega uma onda
 * em degraus. Enquanto o visitante não mexe, a tela alterna as três formas.
 * O valor é calculado pelo instante em que o sinal "passou", então a troca
 * atravessa a tela da direita para a esquerda.
 */
import { FORMAS, Forma, valor } from '../calculos/onda';
import { $, ajustar, animar, calmo } from './base';

const AUTONOMIA = 24,
  OMEGA = 2.5,
  PASSEIO = 6; // segundos em cada forma, até o visitante escolher

const EXPLICA: Record<Forma, string> = {
  senoidal: 'Sobe e desce sem degrau. É a onda da tomada e dos nobreaks mais completos.',
  quadrada: 'Salta direto do positivo para o negativo. É simples de gerar, mas motores esquentam mais com ela.',
  degraus: 'A quadrada com uma pausa no zero, para se aproximar da senoide. É comum em nobreaks de escritório.',
};

export function iniciarEnergia() {
  const c = $<HTMLCanvasElement>('onda'),
    palco = $('abertura'),
    chave = $<HTMLButtonElement>('chave'),
    estado = $('estado-energia'),
    carga = $('carga'),
    texto = $('carga-texto'),
    explica = $('onda-texto'),
    botoes = new Map(FORMAS.map(f => [f, $<HTMLButtonElement>('onda-' + f)]));
  let [g, l, h] = ajustar(c);
  new ResizeObserver(() => {
    [g, l, h] = ajustar(c);
  }).observe(c);
  const trocas: { t: number; f: Forma }[] = [{ t: -99, f: 'senoidal' }];
  let agora = 0,
    nivel = 1,
    mx = -999,
    caiu = false,
    passeando = !calmo;
  const formar = (f: Forma) => {
    trocas.push({ t: calmo ? -98 : agora, f });
    if (trocas.length > 12) trocas.shift();
    botoes.forEach((b, nome) => b.setAttribute('aria-pressed', String(nome === f)));
    explica.textContent = EXPLICA[f];
  };
  const alimentar = (bateria: boolean) => {
    caiu = bateria;
    passeando = false;
    formar(caiu ? 'degraus' : 'senoidal');
    palco.classList.toggle('na-bateria', caiu);
    chave.setAttribute('aria-checked', String(!caiu));
    $('chave-nome').textContent = caiu ? 'Religar a energia' : 'Cortar a energia';
    estado.textContent = caiu
      ? 'A energia caiu. O site continua, agora na bateria.'
      : 'Energia normal. Experimente cortar.';
  };
  chave.onclick = () => alimentar(!caiu);
  botoes.forEach((b, f) => {
    b.onclick = () => {
      passeando = false;
      formar(f);
    };
  });
  palco.addEventListener('pointermove', e => {
    mx = e.clientX;
  });
  palco.addEventListener('pointerleave', () => {
    mx = -999;
  });

  /** Valor da onda no instante t. O mouse só puxa a senoide: esticar a quadrada entortaria o topo dela. */
  const sinal = (t: number, perto: number) => {
    let i = trocas.length - 1;
    while (i && trocas[i].t > t) i--;
    const { t: desde, f } = trocas[i];
    if (!calmo && t - desde < 0.16 && i) return Math.sin(t * OMEGA) * 0.12 * Math.sin(t * 90); // o instante da troca
    return valor(f, t * OMEGA) * (f === 'senoidal' ? 0.76 + 0.24 * perto : 0.76);
  };
  animar(c, dt => {
    if (!calmo) agora += dt;
    else agora = Math.max(agora, 40);
    const atual = trocas[trocas.length - 1];
    if (passeando && agora - Math.max(0, atual.t) > PASSEIO)
      formar(FORMAS[(FORMAS.indexOf(atual.f) + 1) % FORMAS.length]);
    nivel = Math.max(0, Math.min(1, nivel + (caiu ? -dt / AUTONOMIA : dt / 5)));
    carga.style.setProperty('--n', nivel * 100 + '%');
    texto.textContent = `Bateria em ${Math.round(nivel * 100)}%`;
    if (!nivel && caiu) alimentar(false);
    const grosso = Math.max(7, Math.min(15, l / 95)),
      amp = h / 2 - grosso,
      velocidade = Math.max(105, Math.min(230, l / 4)), // na tela estreita, comprime para caber mais de um ciclo
      meio = h / 2,
      estilo = getComputedStyle(c),
      positivo = estilo.color,
      negativo = estilo.getPropertyValue('--negativo');
    g.clearRect(0, 0, l, h);
    g.fillStyle = positivo;
    g.fillRect(0, meio - 1, l, 2); // o zero, que separa os dois lados
    // Uma só curva, pintada com duas cores: a virada do degradê fica exatamente no zero.
    const lados = g.createLinearGradient(0, 0, 0, h);
    lados.addColorStop(0.5, positivo);
    lados.addColorStop(0.5, negativo);
    g.strokeStyle = lados;
    g.lineWidth = grosso;
    g.lineJoin = 'round';
    g.beginPath();
    for (let x = -20; x <= l + 20; x++) {
      const perto = Math.exp(-(((x - mx) / 130) ** 2)),
        y = meio - sinal(agora - (l - x) / velocidade, perto) * amp;
      x < -18 ? g.moveTo(x, y) : g.lineTo(x, y);
    }
    g.stroke();
    // Sinais fixos na borda, sobre um disco, para continuarem legíveis quando a onda passa.
    const raio = Math.max(13, grosso * 1.15),
      xs = Math.max(raio + 8, l * 0.05);
    for (const [y, cor, soma] of [
      [meio - amp * 0.52, positivo, true],
      [meio + amp * 0.52, negativo, false],
    ] as const) {
      g.fillStyle = cor;
      g.beginPath();
      g.arc(xs, y, raio, 0, 7);
      g.fill();
      g.fillStyle = estilo.getPropertyValue('--fundo');
      g.fillRect(xs - raio * 0.55, y - 1.5, raio * 1.1, 3);
      if (soma) g.fillRect(xs - 1.5, y - raio * 0.55, 3, raio * 1.1);
    }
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
