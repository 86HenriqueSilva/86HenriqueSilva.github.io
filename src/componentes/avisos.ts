/**
 * Um dia de avisos sonoros no Hospital Cassiopeia, que é fictício.
 * Reproduz a regra do script em PowerShell: horários fixos mais 20 avisos
 * sorteados por dia, sem deixar nenhum áudio tocar mais que os outros.
 */
import { $, ajustar, animar, calmo, el } from '../nucleo/base';
import { iniciarGravacoes } from './gravacoes';

const AUDIOS = [
    'Higiene das mãos',
    'Silêncio, por favor',
    'Pulseira de identificação',
    'Horário de visita',
    'Prioridade no elevador',
    'Doação de sangue',
  ],
  CORES = ['#0b4dff', '#e5361f', '#0b7a45', '#8a3ffc', '#b25e00', '#00798c'];
const FIXOS = [9, 10, 11, 13, 14, 15, 16],
  ABRE = 7.5,
  FECHA = 22,
  POR_DIA = 20,
  TETO = Math.ceil(POR_DIA / AUDIOS.length);
interface Aviso {
  hora: number;
  audio: number;
}

/** Sorteia só entre os áudios que ainda não atingiram o teto do dia. */
function montarDia(): Aviso[] {
  const vezes = AUDIOS.map(() => 0),
    passo = (FECHA - ABRE) / POR_DIA,
    dia: Aviso[] = FIXOS.map(hora => ({ hora, audio: -1 }));
  for (let i = 0; i < POR_DIA; i++) {
    const min = Math.min(...vezes),
      livres = AUDIOS.map((_, a) => a).filter(a => vezes[a] < TETO && vezes[a] <= min + 1),
      audio = livres[Math.floor(Math.random() * livres.length)];
    vezes[audio]++;
    dia.push({ hora: ABRE + passo * (i + 0.2 + Math.random() * 0.5), audio });
  }
  return dia.sort((a, b) => a.hora - b.hora);
}

export function iniciarAvisos() {
  const c = $<HTMLCanvasElement>('dia'),
    rodar = $<HTMLButtonElement>('rodar-dia'),
    som = $<HTMLButtonElement>('som'),
    falando = $('falando');
  let [g, l, h] = ajustar(c),
    dia = montarDia(),
    hora = calmo ? FECHA : ABRE,
    andando = false,
    audio: AudioContext | null = null,
    proximo = 0;
  new ResizeObserver(() => {
    [g, l, h] = ajustar(c);
  }).observe(c);
  // As boas-vindas abrem a lista: são o aviso fixo, marcado com -1 na agenda do dia.
  const linhas: HTMLElement[] = [];
  const placar = [-1, ...AUDIOS.keys()].map(audio => {
    const li = el('li'),
      conta = el('b', '0');
    li.style.setProperty('--cor', CORES[audio] ?? '#1f2024');
    li.append(el('i'), el('span', AUDIOS[audio] ?? 'Boas-vindas'), conta);
    $('placar-audio').append(li);
    linhas.push(li);
    return { audio, conta };
  });
  const silenciar = iniciarGravacoes(linhas);
  const sino = (n: number) => {
    if (!audio) return;
    const t = audio.currentTime;
    [0, 0.22].forEach((d, k) => {
      const o = audio!.createOscillator(),
        v = audio!.createGain();
      o.frequency.value = [523, 659][k] * (n < 0 ? 1 : 1 + n * 0.06);
      v.gain.setValueAtTime(0, t + d);
      v.gain.linearRampToValueAtTime(0.12, t + d + 0.02);
      v.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.7);
      o.connect(v).connect(audio!.destination);
      o.start(t + d);
      o.stop(t + d + 0.75);
    });
  };
  const relogio = (v: number) =>
    `${String(Math.floor(v)).padStart(2, '0')}:${String(Math.floor((v % 1) * 60)).padStart(2, '0')}`;
  const contar = () =>
    placar.forEach(({ audio, conta }) => {
      conta.textContent = String(dia.filter(a => a.audio === audio && a.hora <= hora).length);
    });
  rodar.onclick = () => {
    silenciar();
    dia = montarDia();
    hora = ABRE;
    proximo = 0;
    andando = true;
    rodar.disabled = true;
    if (calmo) hora = FECHA;
  };
  som.onclick = () => {
    if (audio) {
      void audio.close();
      audio = null;
    } else {
      audio = new AudioContext();
      sino(-1);
    }
    som.setAttribute('aria-pressed', String(!!audio));
    som.textContent = audio ? 'Desligar o sinal' : 'Ligar o sinal';
  };
  animar(c, dt => {
    if (andando) {
      hora = Math.min(FECHA, hora + dt * 0.95);
      while (proximo < dia.length && dia[proximo].hora <= hora) {
        const a = dia[proximo++];
        sino(a.audio);
        falando.textContent = `${relogio(a.hora)} ${a.audio < 0 ? 'Boas-vindas' : AUDIOS[a.audio]}`;
      }
      if (hora >= FECHA) {
        andando = false;
        rodar.disabled = false;
        rodar.textContent = 'Rodar outro dia';
        falando.textContent = 'Fim do dia. Nenhum aviso sorteado passou de 4 vezes, e tudo ficou registrado.';
      }
      contar();
    }
    const x = (v: number) => 12 + ((v - ABRE) / (FECHA - ABRE)) * (l - 24),
      base = h - 34,
      tinta = getComputedStyle(c).color;
    g.clearRect(0, 0, l, h);
    g.fillStyle = tinta;
    g.fillRect(12, base, l - 24, 2);
    g.font = '14px Schibsted,Arial';
    g.textAlign = 'center';
    (l < 500 ? [8, 12, 16, 20] : [8, 10, 12, 14, 16, 18, 20, 22]).forEach(v => {
      if (v < FECHA) g.fillText(`${v}h`, x(v), h - 10);
    });
    dia.forEach(a => {
      const tocou = a.hora <= hora,
        idade = hora - a.hora,
        w = Math.max(5, l / 130),
        alt = (a.audio < 0 ? 0.8 : 0.28 + a.audio * 0.09) * base,
        pulo = andando && idade >= 0 && idade < 0.5 ? 1 + 0.25 * Math.sin((idade / 0.5) * Math.PI) : 1;
      g.globalAlpha = tocou ? 1 : 0.16;
      g.fillStyle = a.audio < 0 ? tinta : CORES[a.audio];
      g.fillRect(x(a.hora) - w / 2, base - alt * pulo, w, alt * pulo);
    });
    g.globalAlpha = 1;
    if (andando) {
      g.fillStyle = '#e5361f';
      g.fillRect(x(hora) - 1.5, 0, 3, base + 8);
    }
  });
}
