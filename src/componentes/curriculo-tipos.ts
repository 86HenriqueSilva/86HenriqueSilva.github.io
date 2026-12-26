/** Formato de dados/curriculo.json. */
import { Item } from '../calculos/relevancia';

export interface Vaga {
  id: string;
  nome: string;
  cargo: string;
  frase: string;
  resumo: string;
  focos: string[];
  areas: string[];
  forcas: [string, string][];
  projetos: string[];
  competencias: string[];
}
export interface Experiencia {
  inicio: number;
  fim: number;
  periodo: string;
  curto: string;
  titulo: string;
  itens: Item[];
}
export interface Curriculo {
  vagas: Vaga[];
  experiencias: Experiencia[];
  projetos: Record<string, [string, string]>;
  formacao: string[];
  certificacoes: string[];
}
