/**
 * Gravações dos avisos: um botão de ouvir e o desenho do som em cada linha.
 * O arquivo só é baixado no clique, e uma gravação interrompe a outra.
 */
import { carregar, el } from '../nucleo/base';

interface Gravacao {
  nome: string;
  arquivo: string;
  segundos: number;
  /** Volume de cada trecho, de 0 a 1, medido no próprio áudio. */
  picos: number[];
  texto: string;
}
const SVG = 'http://www.w3.org/2000/svg';

function desenhar(picos: number[]) {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', `0 0 ${picos.length * 4} 28`);
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('aria-hidden', 'true');
  const barras = picos.map((p, i) => {
    const r = document.createElementNS(SVG, 'rect'),
      alt = Math.max(2, p * 28);
    Object.entries({ x: i * 4, y: 14 - alt / 2, width: 2.6, height: alt }).forEach(([k, v]) =>
      r.setAttribute(k, String(v)),
    );
    svg.append(r);
    return r;
  });
  return { svg, avancar: (f: number) => barras.forEach((b, i) => b.classList.toggle('foi', i / barras.length < f)) };
}

/** Liga as gravações às linhas do placar, na mesma ordem. Devolve a função que silencia. */
export function iniciarGravacoes(linhas: HTMLElement[]) {
  const som = new Audio();
  som.preload = 'none';
  let soltar = () => {};
  const parar = () => {
    som.pause();
    soltar();
    soltar = () => {};
  };
  void carregar<Gravacao[]>('avisos')
    .then(gravacoes =>
      gravacoes.forEach((gravacao, i) => {
        const botao = el('button', null, 'ouvir'),
          { svg, avancar } = desenhar(gravacao.picos),
          rotulo = (toca: boolean) => {
            botao.setAttribute(
              'aria-label',
              toca ? `Parar: ${gravacao.nome}` : `Ouvir: ${gravacao.nome}, ${gravacao.segundos} segundos`,
            );
            botao.classList.toggle('tocando', toca);
          };
        rotulo(false);
        botao.onclick = () => {
          const eraEste = botao.classList.contains('tocando');
          parar();
          if (eraEste) return;
          som.src = gravacao.arquivo;
          som.ontimeupdate = () => avancar(som.currentTime / gravacao.segundos);
          som.onended = parar;
          soltar = () => {
            som.ontimeupdate = null;
            rotulo(false);
            avancar(0);
          };
          rotulo(true);
          som.play().catch(parar);
        };
        linhas[i].querySelector('i')?.replaceWith(botao);
        linhas[i].append(svg);
        if (gravacao.texto) {
          const caixa = el('details');
          caixa.append(el('summary', 'Ler o aviso'), el('p', gravacao.texto));
          linhas[i].append(caixa);
        }
      }),
    )
    .catch(() => {
      /* sem as gravações, a simulação continua com o sinal */
    });
  return parar;
}
