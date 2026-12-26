/**
 * Visão computacional no navegador, sem biblioteca.
 * São os passos estudados no curso: tons de cinza, bordas (Sobel), textura (LBP)
 * e histogramas por região, a base do reconhecedor facial LBPH.
 * A câmera é opcional e nenhuma imagem sai do aparelho.
 */
import { $, animar, calmo } from '../nucleo/base';

const L = 192,
  A = 240,
  CEL = 6;
type Filtro = (cinza: Uint8ClampedArray, saida: Uint8ClampedArray, cor: Uint8ClampedArray) => void;
const pintar = (s: Uint8ClampedArray, i: number, r: number, g: number, b: number) => {
  s[i * 4] = r;
  s[i * 4 + 1] = g;
  s[i * 4 + 2] = b;
  s[i * 4 + 3] = 255;
};

/** LBP: compara cada ponto com os 8 vizinhos e guarda um bit por comparação. */
function lbp(z: Uint8ClampedArray, i: number): number {
  const c = z[i];
  return (
    (+(z[i - L - 1] >= c) << 7) |
    (+(z[i - L] >= c) << 6) |
    (+(z[i - L + 1] >= c) << 5) |
    (+(z[i + 1] >= c) << 4) |
    (+(z[i + L + 1] >= c) << 3) |
    (+(z[i + L] >= c) << 2) |
    (+(z[i + L - 1] >= c) << 1) |
    +(z[i - 1] >= c)
  );
}
const dentro = (i: number) => {
  const x = i % L,
    y = (i / L) | 0;
  return x > 0 && y > 0 && x < L - 1 && y < A - 1;
};

const ETAPAS: { nome: string; texto: string; filtro: Filtro }[] = [
  { nome: 'Imagem', texto: 'O que a pessoa vê. Para a máquina, são só números de cor.', filtro: (_, s, c) => s.set(c) },
  {
    nome: 'Cinza',
    texto: 'A cor sai de cena. Sobra um número por ponto, de 0 a 255.',
    filtro: (z, s) => {
      for (let i = 0; i < z.length; i++) pintar(s, i, z[i], z[i], z[i]);
    },
  },
  {
    nome: 'Bordas',
    texto: 'O filtro de Sobel marca onde a luz muda de repente. É assim que surgem os contornos.',
    filtro: (z, s) => {
      for (let i = 0; i < z.length; i++) {
        if (!dentro(i)) {
          pintar(s, i, 42, 43, 48);
          continue;
        }
        const x = z[i - L + 1] + 2 * z[i + 1] + z[i + L + 1] - z[i - L - 1] - 2 * z[i - 1] - z[i + L - 1],
          y = z[i + L - 1] + 2 * z[i + L] + z[i + L + 1] - z[i - L - 1] - 2 * z[i - L] - z[i - L + 1],
          m = Math.min(1, Math.hypot(x, y) / 300);
        pintar(s, i, 42 + 213 * m, 43 + 160 * m, 48 - 36 * m);
      }
    },
  },
  {
    nome: 'Textura',
    texto: 'Cada ponto é comparado com seus 8 vizinhos. O desenho resiste a mudanças de luz.',
    filtro: (z, s) => {
      for (let i = 0; i < z.length; i++) {
        const v = dentro(i) ? lbp(z, i) : 0;
        pintar(s, i, v, v, v);
      }
    },
  },
  {
    nome: 'Assinatura',
    texto: 'A imagem vira gráficos por região. É isso que o reconhecedor LBPH compara, e não a foto.',
    filtro: (z, s) => {
      const lw = L / CEL,
        ah = A / CEL;
      for (let i = 0; i < z.length; i++) pintar(s, i, 11, 77, 255);
      for (let cy = 0; cy < CEL; cy++)
        for (let cx = 0; cx < CEL; cx++) {
          const q = new Array(16).fill(0) as number[];
          for (let y = cy * ah + 1; y < (cy + 1) * ah - 1; y++)
            for (let x = cx * lw + 1; x < (cx + 1) * lw - 1; x++) q[lbp(z, y * L + x) >> 4]++;
          const topo = Math.max(...q);
          q.forEach((v, k) => {
            const alt = Math.round((v / topo) * (ah - 7));
            for (let y = 0; y < alt; y++)
              for (let x = 0; x < 1; x++)
                pintar(
                  s,
                  ((cy + 1) * ah - 3 - y) * L + cx * lw + 1 + Math.floor((k * (lw - 2)) / 16) + x,
                  255,
                  203,
                  12,
                );
          });
        }
    },
  },
];

export function iniciarVisao() {
  const c = $<HTMLCanvasElement>('lente'),
    g = c.getContext('2d')!,
    texto = $('visao-texto'),
    camera = $<HTMLButtonElement>('camera'),
    video = document.createElement('video'),
    foto = new Image();
  c.width = L;
  c.height = A;
  video.playsInline = true;
  video.muted = true;
  const apoio = document.createElement('canvas');
  apoio.width = L;
  apoio.height = A;
  const ag = apoio.getContext('2d', { willReadFrequently: true })!,
    antes = g.createImageData(L, A),
    depois = g.createImageData(L, A),
    cinza = new Uint8ClampedArray(L * A);
  let etapa = 0,
    anterior = 0,
    varre = 1,
    fluxo: MediaStream | null = null,
    pronta = false,
    auto = 0,
    tocou = false;
  const botoes = ETAPAS.map((e, i) => {
    const b = document.createElement('button');
    b.textContent = e.nome;
    b.onclick = () => {
      tocou = true;
      ir(i);
    };
    $('etapas-visao').append(b);
    return b;
  });
  const ir = (i: number) => {
    if (i !== etapa) {
      anterior = etapa;
      etapa = i;
      varre = calmo ? 1 : 0;
    }
    texto.textContent = ETAPAS[i].texto;
    botoes.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
  };
  const parar = () => {
    fluxo?.getTracks().forEach(t => t.stop());
    fluxo = null;
    camera.textContent = 'Usar minha câmera';
  };
  camera.onclick = async () => {
    if (fluxo) {
      parar();
      return;
    }
    try {
      fluxo = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 640 }, audio: false });
      video.srcObject = fluxo;
      await video.play();
      camera.textContent = 'Desligar a câmera';
      if (!etapa) ir(2);
    } catch {
      texto.textContent = 'A câmera não foi liberada. Você pode seguir com a foto.';
    }
  };
  addEventListener('pagehide', parar);
  const ler = () => {
    const f = fluxo && video.videoWidth ? video : foto,
      w = f === video ? video.videoWidth : foto.width,
      h = f === video ? video.videoHeight : foto.height,
      k = Math.min(w / L, h / A),
      sw = L * k,
      sh = A * k;
    ag.setTransform(f === video ? -1 : 1, 0, 0, 1, f === video ? L : 0, 0);
    ag.drawImage(f, (w - sw) / 2, f === video ? (h - sh) / 2 : 0, sw, sh, 0, 0, L, A);
    const d = ag.getImageData(0, 0, L, A).data;
    for (let i = 0; i < cinza.length; i++) cinza[i] = d[i * 4] * 0.299 + d[i * 4 + 1] * 0.587 + d[i * 4 + 2] * 0.114;
    return d;
  };
  foto.onload = () => {
    pronta = true;
  };
  foto.src = 'imagens/henrique.jpg';
  ir(0);
  let sujo = true;
  animar(c, dt => {
    if (!pronta) return;
    if (!tocou && !calmo && (auto += dt) > 2.6) {
      auto = 0;
      ir((etapa + 1) % ETAPAS.length);
    }
    if (varre >= 1 && !fluxo && !sujo) return;
    sujo = varre < 1;
    varre = Math.min(1, varre + dt * 1.1);
    const cor = ler();
    ETAPAS[etapa].filtro(cinza, depois.data, cor);
    const corte = Math.round(varre * A);
    g.putImageData(depois, 0, 0);
    if (varre < 1) {
      ETAPAS[anterior].filtro(cinza, antes.data, cor);
      g.putImageData(antes, 0, 0, 0, corte, L, A - corte);
      g.fillStyle = '#ffcb0c';
      g.fillRect(0, corte - 1, L, 2);
    }
  });
}
