/** Relatório de faturamento: a mesma tabela, antes e depois do script. Dados fictícios. */
import { $, calmo, el } from '../nucleo/base';

const ANTES = [
  ['Ana Exemplo', '27', 'Particular', 'consulta 01', '300', ''],
  ['Bruno Modelo', '53', 'Azul - Parceira', 'CONSULTA A1', '115', ''],
  ['Carla Amostra', '71', 'Convênio Sol', 'consulta 03', '100', ''],
  ['Ana Exemplo', '27', 'Particular', 'Exame', '180', ''],
  ['Davi Teste', '41', 'Convênio Lua', 'Consulta 02', '115', ''],
];
const DEPOIS = [
  ['P-df0616dd', '18 a 39', 'Particular', 'Consulta', '300', 'Clínica'],
  ['P-4141ff5e', '40 a 59', 'Azul - Parceira', 'Consulta', '115', 'Parceira'],
  ['P-83e58b5d', '60 ou mais', 'Convênio Sol', 'Consulta', '100', 'Cooperativa'],
  ['P-df0616dd', '18 a 39', 'Particular', 'Exame', '180', 'Clínica'],
  ['P-0af88012', '40 a 59', 'Convênio Lua', 'Consulta', '115', 'Cooperativa'],
];
const SINAIS = 'abcdef0123456789#%&*';

/** Embaralha as letras até chegar ao texto final. */
function decifrar(td: HTMLElement, final: string, atraso: number) {
  if (calmo || td.textContent === final) {
    td.textContent = final;
    return;
  }
  let q = -atraso;
  const id = setInterval(() => {
    q++;
    if (q < 0) return;
    td.textContent = [...final]
      .map((c, i) => (i < q / 2 ? c : SINAIS[Math.floor(Math.random() * SINAIS.length)]))
      .join('');
    if (q / 2 >= final.length) {
      clearInterval(id);
      td.textContent = final;
    }
  }, 28);
}
export function iniciarRelatorio() {
  const corpo = $('linhas'),
    botao = $<HTMLButtonElement>('proteger');
  let depois = false;
  const celulas = ANTES.map(l => {
    const tr = corpo.appendChild(el('tr'));
    return l.map(v => tr.appendChild(el('td', v)));
  });
  const trocar = () => {
    depois = !depois;
    botao.textContent = depois ? 'Ver como era antes' : 'Rodar o script';
    $('relatorio').classList.toggle('pronto', depois);
    celulas.forEach((l, i) => l.forEach((td, j) => decifrar(td, (depois ? DEPOIS : ANTES)[i][j], i * 3 + j * 2)));
  };
  botao.onclick = trocar;
}
