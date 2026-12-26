/** Página do D.U.L.C.E.: a sequência de processos e o teste de métodos contra o acaso. */
import { $, ajustar, calmo, el } from '../nucleo/base';
import { iniciarContato } from '../nucleo/contato';
import { iniciarNobreak } from '../nucleo/energia';

const ETAPAS: [string, string, string][] = [
  [
    'Aton',
    'coleta',
    'O servidor de coleta confirma o resultado e grava no banco dele. O D.U.L.C.E. só tem permissão de leitura.',
  ],
  [
    'Ingestor',
    'traz os dados',
    'A cada 15 minutos ele pergunta se há resultado novo, traz só a diferença e grava no PostgreSQL.',
  ],
  [
    'Resumos',
    'calcula',
    'Recalcula frequências, intervalos e testes estatísticos sobre o histórico inteiro, já prontos para consulta.',
  ],
  [
    'Auditor',
    'confere',
    'Compara as previsões gravadas antes com o que aconteceu e mostra, ao lado, o que o acaso teria feito.',
  ],
  [
    'IA',
    'aprende',
    'Lê o histórico atualizado e registra a próxima previsão, com o nome do método e até onde ele tinha treinado.',
  ],
  [
    'Relatório',
    'explica',
    'Envia por e-mail o que saiu, o que era raro e como cada método se saiu, em linguagem simples.',
  ],
];

function iniciarCiclo() {
  const lista = $('etapas'),
    detalhe = $('detalhe'),
    rodar = $<HTMLButtonElement>('rodarCiclo');
  const botoes = ETAPAS.map(([nome, faz], i) => {
    const b = el('button');
    b.append(el('b', nome), el('span', faz));
    b.onclick = () => ver(i);
    lista.appendChild(el('li')).append(b);
    return b;
  });
  const ver = (i: number) => {
    botoes.forEach((b, j) => b.classList.toggle('on', j === i));
    detalhe.textContent = ETAPAS[i][2];
  };
  rodar.onclick = () => {
    rodar.disabled = true;
    botoes.forEach(b => b.classList.remove('ok'));
    let i = 0;
    const passo = () => {
      if (i) botoes[i - 1].classList.add('ok');
      if (i === ETAPAS.length) {
        rodar.disabled = false;
        rodar.textContent = 'Rodar de novo';
        botoes.forEach(b => b.classList.remove('on'));
        detalhe.textContent = 'Ciclo completo. Toque em uma etapa para saber mais.';
        return;
      }
      ver(i++);
      setTimeout(passo, calmo ? 600 : 1900);
    };
    passo();
  };
  ver(0);
}

const VALORES = 10,
  TOTAL = 20000;
interface Metodo {
  nome: string;
  faz: string;
  cor: string;
  previsao: () => number;
}

function iniciarCorrida() {
  const c = $<HTMLCanvasElement>('corrida'),
    botao = $<HTMLButtonElement>('sortear'),
    veredito = $('veredito'),
    sorte = () => Math.floor(Math.random() * VALORES);
  let ultima = new Array(VALORES).fill(-1) as number[],
    recentes: number[] = [],
    n = 0,
    acertos = [0, 0, 0],
    linhas: number[][] = [[], [], []],
    rodando = false;
  // Padrão Estratégia: cada método só precisa dizer qual valor escolhe.
  const metodos: Metodo[] = [
    {
      nome: 'Nêmesis',
      faz: 'escolhe o mais atrasado',
      cor: '#e0361f',
      previsao: () => ultima.indexOf(Math.min(...ultima)),
    },
    {
      nome: 'Kairós',
      faz: 'escolhe o mais frequente dos últimos 10',
      cor: '#0a56e8',
      previsao: () => {
        const q = new Array(VALORES).fill(0) as number[];
        recentes.forEach(r => q[r]++);
        return q.indexOf(Math.max(...q));
      },
    },
    { nome: 'Fortuna', faz: 'escolhe ao acaso', cor: '#b27a00', previsao: sorte },
  ];
  const placares = metodos.map(m => {
    const s = el('span'),
      i = el('i'),
      b = el('b', '0,0%');
    i.style.background = m.cor;
    s.append(i, `${m.nome}, ${m.faz}`, b);
    $('legenda').append(s);
    return b;
  });
  let [g, l, h] = ajustar(c);
  const desenhar = () => {
    const topo = 0.2,
      e = 46,
      y = (v: number) => h - 30 - (Math.min(v, topo) / topo) * (h - 48),
      x = (k: number) => e + (k / TOTAL) * (l - e - 8),
      tinta = getComputedStyle(document.body).color;
    g.clearRect(0, 0, l, h);
    g.font = '14px Schibsted,Arial';
    g.fillStyle = tinta;
    g.textAlign = 'right';
    g.textBaseline = 'middle';
    [0, 0.1, 0.2].forEach(v => {
      g.globalAlpha = 0.8;
      g.fillText(`${Math.round(v * 100)}%`, e - 8, y(v));
      g.globalAlpha = v === 0.1 ? 0.9 : 0.2;
      g.strokeStyle = tinta;
      g.lineWidth = v === 0.1 ? 2 : 1;
      g.setLineDash(v === 0.1 ? [7, 6] : []);
      g.beginPath();
      g.moveTo(e, y(v));
      g.lineTo(l - 8, y(v));
      g.stroke();
    });
    g.setLineDash([]);
    g.globalAlpha = 1;
    g.fillText('10% é o acaso', l - 10, y(0.1) + 18);
    g.textBaseline = 'alphabetic';
    g.fillText('20.000 rodadas', l - 8, h - 6);
    g.textAlign = 'left';
    g.fillText('0', e, h - 6);
    linhas.forEach((p, m) => {
      if (!p.length) return;
      g.strokeStyle = metodos[m].cor;
      g.lineWidth = 3;
      g.lineJoin = 'round';
      g.beginPath();
      p.forEach((v, k) => {
        const px = x((k + 1) * 50),
          py = y(v);
        k ? g.lineTo(px, py) : g.moveTo(px, py);
      });
      g.stroke();
    });
  };
  const sortearUm = () => {
    const p = metodos.map(m => m.previsao()),
      r = sorte();
    p.forEach((v, m) => {
      if (v === r) acertos[m]++;
    });
    ultima[r] = n++;
    recentes.push(r);
    if (recentes.length > 10) recentes.shift();
    if (n % 50 === 0) acertos.forEach((a, m) => linhas[m].push(a / n));
  };
  const pct = (v: number) =>
    (v * 100).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '%';
  const quadro = () => {
    const lote = calmo ? TOTAL : n < 2000 ? 50 : 200;
    for (let k = 0; k < lote && n < TOTAL; k++) sortearUm();
    acertos.forEach((a, m) => {
      placares[m].textContent = pct(a / n);
    });
    desenhar();
    if (n < TOTAL) {
      veredito.textContent = `${n.toLocaleString('pt-BR')} rodadas. A distância entre eles vai diminuindo.`;
      requestAnimationFrame(quadro);
    } else {
      rodando = false;
      botao.disabled = false;
      botao.textContent = 'Rodar de novo';
      veredito.textContent =
        'Os três terminam perto dos 10%. A pequena diferença que sobra é sorte: rode de novo e ela muda de dono.';
    }
  };
  botao.onclick = () => {
    if (rodando) return;
    rodando = true;
    botao.disabled = true;
    ultima = new Array(VALORES).fill(-1);
    recentes = [];
    n = 0;
    acertos = [0, 0, 0];
    linhas = [[], [], []];
    quadro();
  };
  new ResizeObserver(() => {
    [g, l, h] = ajustar(c);
    desenhar();
  }).observe(c);
  matchMedia('(prefers-color-scheme:dark)').onchange = desenhar;
}
iniciarCiclo();
iniciarCorrida();
iniciarContato();
iniciarNobreak();
