/** Página do homelab: repete, em ordem, os passos da recuperação de novembro. */
import { $, calmo } from '../nucleo/base';
import { iniciarContato } from '../nucleo/contato';
import { iniciarNobreak } from '../nucleo/energia';

function iniciarRelogio() {
  const passos = [...$('linha-pane').children],
    botao = $<HTMLButtonElement>('reviver');
  // Sem interação (ou sem JavaScript) todos os passos já estão visíveis; o botão só refaz a sequência.
  botao.onclick = () => {
    botao.disabled = true;
    passos.forEach(p => p.classList.add('espera'));
    let i = 0;
    const proximo = () => {
      passos[i++].classList.remove('espera');
      if (i < passos.length) setTimeout(proximo, calmo ? 250 : 1100);
      else botao.disabled = false;
    };
    setTimeout(proximo, 300);
  };
}
iniciarRelogio();
iniciarContato();
iniciarNobreak();
