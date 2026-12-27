/**
 * Regra de codigo/liberar-mv.ps1: encerra só o programa, e só nas contas que não estão na tela.
 * A conta em si nunca é derrubada.
 */
export interface Conta {
  usuario: string;
  sessao: number;
  /** Está com o sistema aberto? */
  mv: boolean;
}

export const presas = (contas: Conta[], sessaoAtual: number) => contas.filter(c => c.mv && c.sessao !== sessaoAtual);
