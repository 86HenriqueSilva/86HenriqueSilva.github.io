/**
 * Monitor dos relógios de ponto, com nomes e endereços fictícios.
 * Repete a ideia do programa original: ping diz se o aparelho está vivo, e a porta diz se o serviço atende.
 */
import { $, el } from '../nucleo/base';

const RELOGIOS = [
  'Portaria',
  'Recepção',
  '1º andar',
  '2º andar',
  '3º andar',
  '4º andar',
  '5º andar',
  'Garagem',
  'Servidor',
];
/** O = funcionando, P = responde ao ping mas a porta não atende, X = sem resposta. */
const MOMENTOS = [
  {
    hora: '13h40',
    estado: 'OPOOOOOOP',
    leitura: 'Todos respondem ao ping. Quem olhasse só isso diria que está tudo bem, mas dois não atendem.',
  },
  {
    hora: '14h02',
    estado: 'OPOOOOPOP',
    leitura: 'Mais um parou de atender. Um defeito que se espalha não costuma ser do aparelho.',
  },
  {
    hora: '14h32',
    estado: 'XXXPOOPPP',
    leitura: 'Três sumiram de vez, e só dois funcionam. O problema era a rede: um switch em loop derrubava tudo.',
  },
];
const TEXTO: Record<string, [string, string, string]> = {
  O: ['responde', 'aberta', 'bom'],
  P: ['responde', 'fechada', 'meio'],
  X: ['sem resposta', 'fechada', 'mau'],
};

export function iniciarMonitor() {
  const tela = $('monitor-tela'),
    coluna = (t: string, n: number) => t.padEnd(n);
  const botoes = MOMENTOS.map(m => {
    const b = el('button', m.hora);
    b.onclick = () => mostrar(m);
    $('momentos').append(b);
    return b;
  });
  const mostrar = (m: (typeof MOMENTOS)[number]) => {
    botoes.forEach(b => b.setAttribute('aria-pressed', String(b.textContent === m.hora)));
    const vivos = [...m.estado].filter(e => e !== 'X').length,
      atendem = [...m.estado].filter(e => e === 'O').length;
    tela.replaceChildren(
      `${coluna('RELÓGIO', 10)}${coluna('ENDEREÇO', 12)}${coluna('PING', 13)}PORTA\n`,
      ...RELOGIOS.flatMap((nome, i) => {
        const [ping, porta, classe] = TEXTO[m.estado[i]];
        return [
          `${coluna(nome, 10)}${coluna(`192.0.2.${50 + i}`, 12)}`,
          el('span', coluna(ping, 13), m.estado[i] === 'X' ? 'mau' : 'bom'),
          el('span', porta, classe),
          '\n',
        ];
      }),
      `\nPing: ${vivos} de ${RELOGIOS.length}   Porta: ${atendem} de ${RELOGIOS.length}`,
    );
    $('monitor-leitura').textContent = m.leitura;
  };
  mostrar(MOMENTOS[0]);
}
