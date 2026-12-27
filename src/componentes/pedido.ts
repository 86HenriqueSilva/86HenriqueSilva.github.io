/**
 * Demonstração da aba Manutenção: o botão não age no servidor, só grava um pedido.
 * Padrão de projeto: fila de comandos. Quem pede e quem executa são programas diferentes.
 */
import { $ } from '../nucleo/base';

/** Tempo entre as etapas da demonstração, em milissegundos. */
const PASSO = 900;

export function iniciarPedido() {
  const botao = $<HTMLButtonElement>('pedir'),
    fim = $('pedido-fim'),
    etapas = [...$('pedido').children] as HTMLElement[];
  botao.onclick = () => {
    botao.disabled = true;
    fim.textContent = 'Pedido enviado. A impressão das outras filas continua.';
    etapas.forEach(e => e.classList.remove('ok'));
    etapas.forEach((etapa, i) => setTimeout(() => etapa.classList.add('ok'), PASSO * (i + 1)));
    setTimeout(
      () => {
        fim.textContent = 'Fila destravada. O servidor não foi reiniciado.';
        botao.disabled = false;
      },
      PASSO * (etapas.length + 1),
    );
  };
}
