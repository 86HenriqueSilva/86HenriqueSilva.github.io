/** Avaliação do modelo: o visitante muda o corte de risco e vê o preço de cada escolha. */
import { $, carregar } from '../nucleo/base';
import { br } from './graficos';

interface Modelo {
  treino: number;
  treino_sim: number;
  teste: number;
  teste_sim: number;
  auc: number;
  auc_treino: number;
  cortes: [number, number, number, number, number][];
  roc: [number, number][];
}
const NS = 'http://www.w3.org/2000/svg';
const no = (t: string, a: Record<string, string | number>, texto?: string) => {
  const e = document.createElementNS(NS, t);
  Object.entries(a).forEach(([k, v]) => e.setAttribute(k, String(v)));
  if (texto) e.textContent = texto;
  return e;
};

export async function iniciarModelo() {
  const m = await carregar<Modelo>('modelo'),
    regua = $<HTMLInputElement>('corte'),
    svg = $('roc'),
    X = (v: number) => 40 + v * 250,
    Y = (v: number) => 270 - v * 250,
    pct = (v: number) => br(v * 100, 1) + '%';
  $('m-treino').textContent = `${br(m.treino)} (${br(m.treino_sim)} cancelaram)`;
  $('m-teste').textContent = `${br(m.teste)} (${br(m.teste_sim)} cancelaram)`;
  $('m-auc').textContent = br(m.auc, 2);
  $('m-ingenuo').textContent = pct(1 - m.teste_sim / m.teste);
  svg.append(
    no('path', { d: `M${X(0)} ${Y(1)}V${Y(0)}H${X(1)}`, class: 'eixo' }),
    no('path', { d: `M${X(0)} ${Y(0)}L${X(1)} ${Y(1)}`, class: 'sorte' }),
    no('path', { d: 'M' + m.roc.map(([a, b]) => `${X(a)} ${Y(b)}`).join('L'), class: 'curva' }),
    no('text', { x: X(0.5), y: 300 }, 'Alarmes falsos'),
    no('text', { x: -Y(0.5), y: 24, transform: 'rotate(-90)' }, 'Encontrados'),
  );
  const ponto = no('circle', { r: 9 });
  svg.append(ponto);
  regua.max = String(m.cortes.length - 1);
  const ver = () => {
    const [c, vn, fp, fn, vp] = m.cortes[+regua.value],
      prec = vp / (vp + fp),
      rec = vp / (vp + fn),
      txt = (id: string, t: string) => {
        $(id).textContent = t;
      };
    regua.setAttribute('aria-valuetext', `Risco de ${br(c * 100)}%`);
    txt('corte-v', `${br(c * 100)}%`);
    txt('vn', br(vn));
    txt('fp', br(fp));
    txt('fn', br(fn));
    txt('vp', br(vp));
    txt('acu', pct((vn + vp) / m.teste));
    txt('pre', pct(prec));
    txt('rec', pct(rec));
    txt('f1', br((2 * prec * rec) / (prec + rec), 2));
    ponto.setAttribute('cx', String(X(fp / (fp + vn))));
    ponto.setAttribute('cy', String(Y(rec)));
    txt(
      'm-leitura',
      `A equipe liga para ${br(vp + fp)} pessoas. Encontra ${br(vp)} das ${br(m.teste_sim)} que iam cancelar, deixa ${br(fn)} escaparem e gasta ${br(fp)} ligações com quem ia ficar.`,
    );
  };
  regua.oninput = ver;
  regua.value = '8';
  ver();
}
