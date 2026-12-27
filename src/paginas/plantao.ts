/** Página do plantão: um computador compartilhado, com o sistema preso em contas bloqueadas, para o visitante liberar. */
import { Conta, presas } from '../calculos/sessoes';
import { $, el } from '../nucleo/base';
import { iniciarMonitor } from '../componentes/monitor';
import { iniciarContato } from '../nucleo/contato';
import { iniciarNobreak } from '../nucleo/energia';

const NA_TELA = 4;
const ESTACAO: Conta[] = [
  { usuario: 'maria', sessao: 1, mv: true },
  { usuario: 'joao', sessao: 2, mv: true },
  { usuario: 'ana', sessao: 3, mv: false },
  { usuario: 'voce', sessao: NA_TELA, mv: false },
];

function iniciarEstacao() {
  let contas = ESTACAO.map(c => ({ ...c }));
  const terminal = $('terminal'),
    abrir = $<HTMLButtonElement>('abrir'),
    liberar = $<HTMLButtonElement>('liberar');

  const situacao = (c: Conta) =>
    c.sessao === NA_TELA
      ? c.mv
        ? 'Na tela, com o MV aberto'
        : 'Na tela, sem o MV'
      : c.mv
        ? 'Tela bloqueada, MV aberto'
        : 'Tela bloqueada, sem o MV';
  const desenhar = (recado: string) => {
    $('contas').replaceChildren(
      ...contas.map(c => {
        const li = el('li');
        li.className = c.sessao === NA_TELA ? 'ativa' : c.mv ? 'parada' : 'fora';
        li.append(el('b', c.sessao === NA_TELA ? 'você' : c.usuario), el('span', situacao(c)));
        return li;
      }),
    );
    $('mv').textContent = recado;
    const pronto = contas.some(c => c.sessao === NA_TELA && c.mv);
    abrir.textContent = pronto ? 'Recomeçar' : 'Abrir o MV';
    liberar.disabled = !presas(contas, NA_TELA).length;
  };
  const recomecar = () => {
    contas = ESTACAO.map(c => ({ ...c }));
    terminal.textContent = 'PS> ';
    desenhar('Você entrou com a sua conta. Tente abrir o MV.');
  };

  abrir.onclick = () => {
    const minha = contas.find(c => c.sessao === NA_TELA)!;
    if (minha.mv) return recomecar();
    const culpadas = presas(contas, NA_TELA).map(c => c.usuario);
    if (culpadas.length) return desenhar(`O MV não abre. Ele ficou preso em ${culpadas.join(' e ')}.`);
    minha.mv = true;
    desenhar('O MV abriu. Pode trabalhar.');
  };
  liberar.onclick = () => {
    const alvo = presas(contas, NA_TELA);
    terminal.textContent = [
      'PS> .\\liberar-mv.ps1',
      `[INFO] Programa preso em ${alvo.length} outra(s) conta(s).`,
      ...alvo.map(c => `[OK] Encerrado na sessão ${c.sessao}. A conta continua aberta.`),
    ].join('\n');
    alvo.forEach(c => (c.mv = false));
    desenhar('MV liberado, e nenhuma conta foi derrubada. Tente abrir de novo.');
  };
  recomecar();
}
iniciarEstacao();
iniciarMonitor();
iniciarContato();
iniciarNobreak();
