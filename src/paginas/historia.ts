/**
 * Página "Minha história". Carrega os dados e liga cada módulo à sua seção.
 * Para montar: npm install && npm run montar
 */
import { $, AREAS, Formacao, carregar, el } from '../nucleo/base';
import { iniciarAvisos } from '../componentes/avisos';
import { iniciarContato } from '../nucleo/contato';
import { iniciarEnergia, iniciarNobreak } from '../nucleo/energia';
import { Palco } from '../componentes/particulas';
import { iniciarMarca } from '../componentes/marca';
import { iniciarRetrato } from '../componentes/retrato';
import { iniciarRotinas } from '../componentes/rotinas';
import { iniciarTrajetoria } from '../componentes/trajetoria';
import { iniciarVisao } from '../componentes/visao';

/** Botões de área: agrupam os pontos por assunto e destacam o escolhido. */
function ligarAreas(palco: Palco) {
  const caixa = $('areas'),
    botoes = Object.entries(AREAS).map(([a, cor]) => {
      const b = el('button', null, 'chip'),
        i = el('i');
      i.style.background = cor;
      b.append(i, a);
      b.setAttribute('aria-pressed', 'false');
      b.onclick = () => {
        const liga = b.getAttribute('aria-pressed') !== 'true';
        botoes.forEach(x => x.setAttribute('aria-pressed', 'false'));
        b.setAttribute('aria-pressed', String(liga));
        palco.filtrar(liga ? a : null);
        palco.irPara(liga ? 1 : 0);
      };
      caixa.append(b);
      return b;
    });
}
iniciarContato();
iniciarNobreak();
iniciarEnergia();
iniciarRetrato();
iniciarMarca();
iniciarRotinas();
iniciarAvisos();
iniciarVisao();
void document.fonts.ready.then(iniciarTrajetoria);
Promise.all([carregar<Formacao[]>('certificados'), document.fonts?.ready])
  .then(([dados]) => {
    ligarAreas(new Palco($<HTMLCanvasElement>('palco'), dados));
  })
  .catch(e => {
    $('agora').textContent = (e as Error).message;
  });
