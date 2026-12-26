/**
 * Contato por WhatsApp e e-mail, com mensagem pronta.
 * O número e o endereço ficam em pedaços e só são unidos no clique.
 * Isso atrapalha robôs simples que varrem páginas atrás de contatos.
 */
const PARTES = { fone: ['55', '81', '99953', '1516'], correio: ['edson.henriquetech', 'outlook.com.br'] };
export const correio = () => PARTES.correio.join(String.fromCharCode(64));
export const fone = () => `(${PARTES.fone[1]}) ${PARTES.fone[2]}-${PARTES.fone[3]}`;

let assunto = 'o seu trabalho',
  titulo = 'Contato pelo site';
/** Informa a vaga escolhida, para a mensagem já chegar com o assunto certo. */
export const definirAssunto = (vaga: string) => {
  assunto = `a vaga de ${vaga}`;
  titulo = `Vaga de ${vaga}`;
};
const mensagem = () => `Olá, Henrique! Vi o seu site e gostaria de conversar sobre ${assunto}.`;

export function iniciarContato() {
  document.addEventListener('click', async e => {
    const b = (e.target as Element).closest<HTMLElement>('[data-contato]');
    if (!b) return;
    if (b.dataset.contato === 'whatsapp')
      window.open(`https://wa.me/${PARTES.fone.join('')}?text=${encodeURIComponent(mensagem())}`, '_blank', 'noopener');
    if (b.dataset.contato === 'email')
      location.href = `mailto:${correio()}?subject=${encodeURIComponent(titulo)}&body=${encodeURIComponent(mensagem())}`;
    if (b.dataset.contato === 'copiar') {
      const antes = b.textContent;
      try {
        await navigator.clipboard.writeText(correio());
        b.textContent = 'E-mail copiado';
      } catch {
        b.textContent = correio();
        return;
      }
      setTimeout(() => {
        b.textContent = antes;
      }, 2200);
    }
  });
}
