/**
 * Simulação da coleta do D.U.L.C.E.
 * Máquina de estados simples: cada casa do quadro está vazia, gravada, com falha ou corrigida.
 */
import { $, animar, el } from '../nucleo/base';

type Casa = 'vazia' | 'ok' | 'falha' | 'corrigida';
const TOTAL = 96;

export function iniciarColeta() {
  const quadro = $('quadro'),
    log = $('log'),
    botao = $<HTMLButtonElement>('derrubar');
  const casas: Casa[] = Array(TOTAL).fill('vazia'),
    nos = Array.from({ length: TOTAL }, () => quadro.appendChild(el('i')));
  let i = 0,
    relogio = 0,
    fora = false,
    auditando = -1,
    corrigidas = 0;
  const marcar = (n: number, c: Casa) => {
    casas[n] = c;
    nos[n].className = c;
  };
  const escrever = (texto: string, classe = '') => {
    log.append(el('li', texto, classe));
    while (log.children.length > 6) log.firstChild!.remove();
  };
  const contar = () => {
    const gravadas = casas.filter(c => c === 'ok' || c === 'corrigida').length;
    $('gravados').textContent = String(gravadas);
    $('lacunas').textContent = String(casas.filter(c => c === 'falha').length);
    $('corrigidos').textContent = String(corrigidas);
  };
  const alternar = () => {
    fora = !fora;
    botao.textContent = fora ? 'Religar a internet' : 'Derrubar a internet';
    botao.setAttribute('aria-pressed', String(fora));
    escrever(fora ? 'rede fora do ar' : 'rede de volta', fora ? 'mau' : 'bom');
  };
  botao.onclick = alternar;
  for (; i < 40; i++) marcar(i, 'ok');
  escrever('coletor iniciado', 'bom');
  contar();

  const passo = () => {
    if (auditando >= 0) {
      // a auditoria varre o quadro e refaz o que faltou
      nos[auditando].classList.remove('lendo');
      let feitos = 0;
      while (feitos < 4 && ++auditando < i) {
        feitos++;
        if (casas[auditando] === 'falha' && !fora) {
          marcar(auditando, 'corrigida');
          corrigidas++;
          escrever(`auditoria: lacuna ${auditando + 1} corrigida`, 'bom');
          break;
        }
      }
      if (auditando >= i) {
        auditando = -1;
        escrever('auditoria concluída');
      } else nos[auditando].classList.add('lendo');
      return contar();
    }
    if (i >= TOTAL) {
      if (casas.includes('falha') && !fora) {
        auditando = 0;
        return;
      }
      i = 0;
      corrigidas = 0;
      casas.forEach((_, n) => marcar(n, 'vazia'));
      escrever('novo ciclo');
    }
    marcar(i, fora ? 'falha' : 'ok');
    escrever(fora ? `resultado ${i + 1}: sem resposta` : `resultado ${i + 1}: gravado`, fora ? 'mau' : '');
    i++;
    if (!fora && casas.includes('falha') && casas.slice(Math.max(0, i - 4), i).every(c => c === 'ok')) {
      auditando = 0;
      escrever('auditoria iniciada');
    }
    contar();
  };
  animar(quadro, dt => {
    relogio += dt;
    if (relogio > (auditando >= 0 ? 0.09 : 0.42)) {
      relogio = 0;
      passo();
    }
  });
}
