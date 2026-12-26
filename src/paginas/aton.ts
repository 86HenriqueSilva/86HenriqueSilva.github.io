/** Página do Aton: a queda de dezembro de 2026, com as quantidades reais por dia. */
import { $, calmo, el } from '../nucleo/base';
import { iniciarColeta } from '../componentes/coleta';
import { iniciarContato } from '../nucleo/contato';
import { iniciarNobreak } from '../nucleo/energia';

/** Dia, resultados esperados e quantos faltaram. */
const DIAS: [string, number, number][] = [
  ['Dom, 6', 4, 1],
  ['Seg, 7', 9, 9],
  ['Ter, 8', 9, 9],
  ['Qua, 9', 9, 9],
];
const OUTRAS = ['Federal', 'Mega-Sena'];

function iniciarQueda() {
  const area = $('dias'),
    botao = $<HTMLButtonElement>('religar'),
    log = $('log-queda');
  const coluna = (nome: string, total: number, faltam: number) => {
    const d = el('div'),
      q = el('div');
    d.append(el('h3', nome), q);
    area.append(d);
    return Array.from({ length: total }, (_, i) => {
      const s = q.appendChild(el('i'));
      if (i >= total - faltam) s.className = 'falta';
      return s;
    });
  };
  const buracos = DIAS.map(([n, t, f]) => ({ nome: n, itens: coluna(n, t, f).slice(t - f) }));
  buracos.push({ nome: OUTRAS.join(' e '), itens: coluna('Outras', 2, 2) });
  const anotar = (t: string, c = '') => {
    log.append(el('li', t, c));
    while (log.children.length > 5) log.firstElementChild!.remove();
  };
  const placar = (v: number) => {
    $('voltaram').textContent = String(v);
    $('faltam').textContent = String(30 - v);
  };
  anotar('servidor sem resposta', 'mau');
  botao.onclick = () => {
    const voltar = botao.dataset.fim;
    if (voltar) {
      buracos.forEach(b =>
        b.itens.forEach(i => {
          i.className = 'falta';
        }),
      );
      placar(0);
      log.replaceChildren();
      anotar('servidor sem resposta', 'mau');
      delete botao.dataset.fim;
      botao.textContent = 'Religar o Aton';
      return;
    }
    botao.disabled = true;
    anotar('servidor ligado, procurando lacunas');
    const fila = buracos.flatMap(b =>
      b.itens.map((i, k) => ({ i, nome: b.nome, fim: k === b.itens.length - 1, q: b.itens.length })),
    );
    let v = 0;
    const passo = () => {
      const f = fila.shift();
      if (!f) {
        anotar('base completa, D.U.L.C.E. liberado', 'bom');
        botao.disabled = false;
        botao.dataset.fim = '1';
        botao.textContent = 'Ver de novo';
        return;
      }
      f.i.className = 'volta';
      placar(++v);
      if (f.fim) anotar(`${f.nome}: ${f.q} ${f.q > 1 ? 'recuperados' : 'recuperado'}`);
      setTimeout(passo, calmo ? 20 : 130);
    };
    setTimeout(passo, calmo ? 0 : 700);
  };
}
iniciarQueda();
iniciarContato();
iniciarNobreak();
iniciarColeta();
