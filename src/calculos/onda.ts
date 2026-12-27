/**
 * Formas de onda da corrente alternada. Só matemática: nada aqui conhece a página.
 *
 * As três entregam a mesma energia a um aparelho resistivo, ou seja, têm o mesmo valor eficaz (RMS)
 * de uma senoide de pico 1, que é 1/√2. Por isso a quadrada é mais baixa que a senoide.
 * - senoidal: sobe e desce sem degrau, como na tomada.
 * - quadrada: salta direto do positivo para o negativo.
 * - degraus (semissenoidal): quadrada com uma pausa no zero, para se aproximar da senoide.
 */
export type Forma = 'senoidal' | 'quadrada' | 'degraus';
export const FORMAS: Forma[] = ['senoidal', 'quadrada', 'degraus'];

/** Abaixo deste seno, a onda em degraus descansa no zero. */
const PAUSA = 0.4;
const PARTE_LIGADA = 1 - (2 * Math.asin(PAUSA)) / Math.PI;
const PICO_QUADRADA = Math.SQRT1_2;
const PICO_DEGRAUS = Math.sqrt(0.5 / PARTE_LIGADA);

/** Valor da onda em um ângulo (radianos). Positivo acima de zero, negativo abaixo. */
export function valor(forma: Forma, angulo: number) {
  const s = Math.sin(angulo);
  if (forma === 'senoidal') return s;
  if (forma === 'quadrada') return s < 0 ? -PICO_QUADRADA : PICO_QUADRADA;
  return Math.abs(s) < PAUSA ? 0 : Math.sign(s) * PICO_DEGRAUS;
}
