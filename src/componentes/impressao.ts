/**
 * Simulação da recuperação de desastre do nvCUPS.
 * Estados: normal -> parado (principal caiu) -> réplica no ar -> normal.
 * As folhas esperam na fila enquanto não há servidor, e nenhuma se perde.
 */
import { $, ajustar, animar } from '../nucleo/base';

interface Folha {
  t: number;
  via: 0 | 1;
  y: number;
}
type Estado = 'normal' | 'parado' | 'replica';

export function iniciarImpressao() {
  const c = $<HTMLCanvasElement>('rede'),
    botao = $<HTMLButtonElement>('desligar'),
    aviso = $('aviso');
  let [g, l, h] = ajustar(c),
    estado: Estado = 'normal',
    espera = 0,
    proxima = 0,
    fila = 0,
    impressas = 0,
    folhas: Folha[] = [];
  new ResizeObserver(() => {
    [g, l, h] = ajustar(c);
  }).observe(c);
  const mudar = (e: Estado, texto: string) => {
    estado = e;
    aviso.textContent = texto;
    botao.disabled = e === 'parado';
    botao.textContent = e === 'replica' ? 'Religar o principal' : 'Desligar o principal';
  };
  botao.onclick = () => {
    if (estado === 'normal') {
      mudar('parado', 'Principal fora do ar. As folhas esperam na fila.');
      espera = 2.6;
      folhas = folhas.filter(f => {
        if (f.t < 0.62) {
          fila++;
          return false;
        }
        return true;
      });
    } else mudar('normal', 'Principal de volta. Tudo normal.');
  };

  const caixa = (x: number, y: number, w: number, a: number, cor: string) => {
    g.fillStyle = cor;
    g.beginPath();
    g.roundRect(x, y, w, a, 6);
    g.fill();
  };
  const servidor = (x: number, y: number, nome: string, ligado: boolean, ativo: boolean, t: number) => {
    const w = Math.min(150, l * 0.27),
      a = 78;
    caixa(x - w / 2, y - a / 2 + 6, w, a, 'rgba(0,0,0,.3)');
    caixa(x - w / 2, y - a / 2, w, a, ligado ? '#24439b' : '#26304f');
    for (let k = 0; k < 2; k++) {
      caixa(x - w / 2 + 8, y - a / 2 + 9 + k * 20, w - 16, 14, '#0a1740');
      for (let j = 0; j < 3; j++) {
        g.fillStyle = !ligado ? '#4a5474' : ativo && Math.sin(t * 9 + j * 2 + k * 3) > 0 ? '#a4f277' : '#3f7f5a';
        g.beginPath();
        g.arc(x - w / 2 + 18 + j * 11, y - a / 2 + 16 + k * 20, 3, 0, 7);
        g.fill();
      }
    }
    g.fillStyle = ligado ? '#fff' : '#a3acc9';
    g.font = '700 14px Schibsted,Arial';
    g.textAlign = 'center';
    g.fillText(nome, x, y + a / 2 - 11);
  };
  animar(c, (dt, t) => {
    const x0 = l * 0.1,
      xs = l * 0.48,
      x1 = l * 0.87,
      meio = h / 2,
      ys = [h * 0.25, h * 0.75];
    if (estado === 'parado' && (espera -= dt) <= 0)
      mudar('replica', 'A réplica assumiu o endereço. A fila voltou a andar.');
    if ((proxima -= dt) <= 0) {
      proxima = fila && estado !== 'parado' ? 0.16 : 0.55;
      if (estado === 'parado') fila++;
      else {
        if (fila) fila--;
        folhas.push({ t: 0, via: estado === 'replica' ? 1 : 0, y: Math.random() * 10 - 5 });
      }
    }
    g.clearRect(0, 0, l, h);
    [0, 1].forEach(v => {
      const ativo = (v === 0 && estado === 'normal') || (v === 1 && estado === 'replica');
      g.strokeStyle = ativo ? '#ffcb0c' : '#33467f';
      g.lineWidth = ativo ? 3 : 2;
      g.setLineDash(ativo ? [] : [5, 7]);
      g.beginPath();
      g.moveTo(x0, meio);
      g.bezierCurveTo(l * 0.26, meio, l * 0.26, ys[v], xs, ys[v]);
      g.bezierCurveTo(l * 0.7, ys[v], l * 0.7, meio, x1, meio);
      g.stroke();
    });
    g.setLineDash([]);
    folhas = folhas.filter(f => {
      f.t += dt * 0.55;
      if (f.t >= 1) {
        impressas++;
        return false;
      }
      const ida = f.t < 0.5,
        u = ida ? f.t * 2 : f.t * 2 - 1,
        s = u * u * (3 - 2 * u),
        x = ida ? x0 + (xs - x0) * u : xs + (x1 - xs) * u,
        y = ida ? meio + (ys[f.via] - meio) * s : ys[f.via] + (meio - ys[f.via]) * s;
      g.fillStyle = '#fff';
      g.fillRect(x - 8, y - 11 + f.y * 0.4, 16, 21);
      g.fillStyle = '#8ea2dc';
      for (let k = 0; k < 3; k++) g.fillRect(x - 5, y - 6 + k * 5 + f.y * 0.4, 10, 2);
      return true;
    });
    servidor(xs, ys[0], 'Principal', estado === 'normal', estado === 'normal', t);
    servidor(xs, ys[1], 'Réplica', true, estado === 'replica', t);
    // setores (fila) à esquerda e impressora à direita
    for (let k = 0; k < Math.min(fila, 9); k++) {
      g.fillStyle = k % 2 ? '#dfe6ff' : '#fff';
      g.fillRect(x0 - 10 + k, meio - 14 - k * 5, 20, 24);
    }
    g.fillStyle = '#ffcb0c';
    g.beginPath();
    g.arc(x0, meio, 9, 0, 7);
    g.fill();
    caixa(x1 - 30, meio - 18, 60, 38, '#dfe6ff');
    caixa(x1 - 20, meio - 34, 40, 18, '#fff');
    caixa(x1 - 22, meio + 8, 44, 6, '#24439b');
    g.fillStyle = '#fff';
    g.font = '400 14px Schibsted,Arial';
    g.textAlign = 'center';
    g.fillText(fila ? `Fila: ${fila}` : 'Setores', x0, meio + 32);
    g.fillText('Impressora', x1, meio + 42);
    $('paginas').textContent = String(impressas);
  });
}
