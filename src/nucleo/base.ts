/** Tipos, utilidades e cores usados por todos os módulos. */
export interface Formacao {
  titulo: string;
  instituicao: string;
  area: string;
  tipo: string;
  data: string;
  ano: number;
  horas: number | null;
}
export interface BaseChurn {
  clientes: number;
  cancelaram: number;
  ordem: string;
}

export const $ = <T extends Element = HTMLElement>(id: string) => document.getElementById(id) as unknown as T;
export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  texto?: string | number | null,
  classe?: string,
): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (texto != null) e.textContent = String(texto); // sempre texto, nunca HTML
  if (classe) e.className = classe;
  return e;
}
export const numero = (n: number) => n.toLocaleString('pt-BR', { maximumFractionDigits: 1 });
export const semAcento = (s: unknown) =>
  String(s)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
export const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;

export const AREAS: Record<string, string> = {
  'Dados e IA': '#ffcb0c',
  'Desenvolvimento de software': '#ffffff',
  'Cloud e DevOps': '#ff7b63',
  'Linux, redes e infraestrutura': '#6fe3ff',
  'Negócios e gestão': '#ffa3ee',
  'Energia solar': '#a4f277',
};

/** Mesma versão do script em execução ("?v=..."), para o navegador nunca misturar dado novo com código antigo. */
const VERSAO = new URL((document.currentScript as HTMLScriptElement).src).search;

/** Repositório: único ponto que sabe de onde vêm os dados. */
export async function carregar<T>(nome: string): Promise<T> {
  const r = await fetch(`dados/${nome}.json${VERSAO}`);
  if (!r.ok) throw new Error('Não foi possível carregar os dados');
  return r.json() as Promise<T>;
}

/** Repete `quadro` só enquanto o elemento está na tela, para poupar bateria. */
export function animar(alvo: Element, quadro: (dt: number, t: number) => void) {
  let ativo = false,
    antes = 0;
  const passo = (t: number) => {
    if (!ativo) return;
    quadro(Math.min(0.05, (t - antes) / 1000), t / 1000);
    antes = t;
    requestAnimationFrame(passo);
  };
  new IntersectionObserver(v => {
    const ver = v[v.length - 1].isIntersecting;
    if (ver && !ativo) {
      ativo = true;
      antes = performance.now();
      requestAnimationFrame(passo);
    }
    ativo = ver;
  }).observe(alvo);
}
/** Ajusta o canvas à tela, com nitidez para telas de alta densidade. */
export function ajustar(c: HTMLCanvasElement): [CanvasRenderingContext2D, number, number] {
  const d = Math.min(2, devicePixelRatio || 1),
    l = c.clientWidth,
    a = c.clientHeight,
    g = c.getContext('2d')!;
  c.width = l * d;
  c.height = a * d;
  g.setTransform(d, 0, 0, d, 0, 0);
  return [g, l, a];
}
