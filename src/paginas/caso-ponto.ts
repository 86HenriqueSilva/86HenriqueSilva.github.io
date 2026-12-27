/** Estudo 5: ponto em uma empresa fictícia. O visitante procura, relógio por relógio, a marcação que falta na folha. */
import { $, calmo, carregar, el } from '../nucleo/base';
import { iniciarContato } from '../nucleo/contato';
import { iniciarNobreak } from '../nucleo/energia';
import { Consulta, barras, br, mostrarSql } from '../componentes/graficos';

interface Ausencia {
  pessoa: string;
  dia: number;
  tipo: string;
  hora: string | null;
  relogio: string | null;
}
interface Ponto {
  consultas: Record<string, Consulta>;
  relogios: string[];
  pendencias: Ausencia[];
}
/** Casos que mostram os dois desfechos e relógios diferentes. */
const VITRINE = ['Davi 4', 'Ana 5', 'Lia 9', 'Otávio 8', 'Tiago 22', 'Rui 16'];

function iniciarInvestigacao({ relogios, pendencias }: Ponto) {
  const lista = $('relogios'),
    veredito = $('veredito'),
    chave = (a: Ausencia) => `${a.pessoa} ${a.dia}`,
    casos = VITRINE.map(v => pendencias.find(a => chave(a) === v)!);
  let busca = 0;

  const linhas = relogios.map(nome => {
    const li = el('li'),
      situacao = el('span', 'aguardando');
    li.append(el('b', nome), situacao);
    lista.append(li);
    return { nome, li, situacao };
  });
  const concluir = (a: Ausencia) => {
    veredito.textContent = a.relogio
      ? `${a.pessoa} bateu o ponto às ${a.hora}. A marcação se perdeu a caminho da folha.`
      : `Nenhum relógio guardou essa marcação. Vale conversar com ${a.pessoa} antes de concluir.`;
  };
  const procurar = (a: Ausencia) => {
    const esta = ++busca;
    veredito.textContent = `Procurando a ${a.tipo.toLowerCase()} de ${a.pessoa} no dia ${a.dia}...`;
    linhas.forEach(l => {
      l.li.className = '';
      l.situacao.textContent = 'aguardando';
    });
    const passo = (i: number) => {
      if (esta !== busca) return; // o visitante escolheu outro caso no meio da busca
      if (i === linhas.length) return concluir(a);
      const achou = linhas[i].nome === a.relogio;
      linhas[i].li.className = achou ? 'achou' : 'vazio';
      linhas[i].situacao.textContent = achou ? `${a.tipo} às ${a.hora}` : 'nada aqui';
      setTimeout(() => passo(i + 1), calmo ? 0 : 380);
    };
    setTimeout(() => passo(0), calmo ? 0 : 300);
  };
  const botoes = casos.map(a => {
    const b = el('button', `${a.pessoa}, dia ${a.dia}`);
    b.setAttribute('aria-pressed', 'false');
    b.onclick = () => {
      botoes.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      procurar(a);
    };
    $('ausencias').append(b);
    return b;
  });
  veredito.textContent = 'Escolha uma ausência para começar.';
}

iniciarContato();
iniciarNobreak();
void carregar<Ponto>('ponto').then(dados => {
  const { situacao, relogios, troca } = dados.consultas;
  iniciarInvestigacao(dados);
  barras(
    $('g-situacao'),
    situacao.linhas.map((l, i) => ({ nome: String(l[0]), valor: +l[1], texto: br(+l[1]), forte: i === 0 })),
  );
  barras(
    $('g-relogios'),
    relogios.linhas.map((l, i) => ({
      nome: String(l[0]),
      nota: `${l[2]} de ${l[1]} marcações`,
      valor: +l[3],
      texto: br(+l[3], 1) + '%',
      forte: i === 0,
    })),
  );
  mostrarSql($('s-situacao'), situacao);
  mostrarSql($('s-relogios'), relogios);
  mostrarSql($('s-troca'), troca);
});
