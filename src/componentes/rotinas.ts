/**
 * Relógio das rotinas do nvCUPS.
 * As frequências são as da agenda real do sistema. Nenhum horário interno é
 * mostrado, só de quanto em quanto tempo cada tarefa roda.
 */
import { $, ajustar, animar, calmo, el, numero } from '../nucleo/base';

/** [nome, vezes por dia, frequência por extenso] */
const ROTINAS: [string, number, string][] = [
  ['Executar tarefas pedidas no painel', 17280, 'a cada 5 segundos'],
  ['Vigiar as filas de impressão', 1440, 'a cada minuto'],
  ['Medir a saúde do servidor', 1440, 'a cada minuto'],
  ['Aplicar frente e verso', 1440, 'a cada minuto'],
  ['Exportar códigos de auditoria', 720, 'a cada 2 minutos'],
  ['Atualizar nomes de usuários', 288, 'a cada 5 minutos'],
  ['Reconhecer impressoras novas', 288, 'a cada 5 minutos'],
  ['Conferir o código na folha', 144, 'a cada 10 minutos'],
  ['Fazer diagnóstico completo', 96, 'a cada 15 minutos'],
  ['Ler o contador das impressoras', 24, 'a cada hora'],
  ['Conferir as cópias de segurança', 4, '4 vezes por dia'],
  ['Copiar os dados', 5, '5 vezes por dia'],
  ['Limpar filas e apagar registros antigos', 2, 'toda madrugada'],
  ['Revisar cadastros de usuários', 1, 'uma vez por dia'],
  ['Testar a restauração', 1 / 7, 'uma vez por semana'],
  ['Enviar relatórios', 1 / 7 + 1 / 30, 'semanal e mensal'],
];

export function iniciarRotinas() {
  const c = $<HTMLCanvasElement>('relogio'),
    porDia = ROTINAS.reduce((s, r) => s + r[1], 0),
    inicio = performance.now();
  let [g, l, h] = ajustar(c),
    foco = -1;
  new ResizeObserver(() => {
    [g, l, h] = ajustar(c);
  }).observe(c);
  $('por-dia').textContent = numero(Math.floor(porDia / 1000) * 1000);
  const itens = ROTINAS.map(([n, , f], i) => {
    const li = el('li'),
      b = el('button');
    b.append(el('b', n), el('span', f));
    b.onpointerenter = b.onfocus = () => {
      foco = i;
    };
    b.onpointerleave = b.onblur = () => {
      foco = -1;
    };
    li.append(b);
    $('rotinas').append(li);
    return li;
  });
  animar(c, (_, t) => {
    const cx = l / 2,
      cy = h / 2,
      R = Math.min(l, h) / 2 - 8,
      r0 = R * 0.4,
      passo = (R - r0) / ROTINAS.length,
      giro = calmo ? 0 : t * 0.05,
      vivo = performance.now() / 1000;
    g.clearRect(0, 0, l, h);
    ROTINAS.forEach(([, vezes], i) => {
      const r = R - i * passo - passo / 2,
        marcas = Math.max(1, Math.min(180, Math.round(vezes))),
        anda = ((vivo * vezes) / 86400) % 1,
        bate = vezes > 700 && anda < 0.25,
        claro = foco < 0 || foco === i;
      g.lineWidth = passo * (foco === i ? 0.95 : 0.6);
      g.globalAlpha = claro ? 1 : 0.22;
      g.strokeStyle = bate && !calmo ? '#fff' : i < 4 ? '#ffcb0c' : i < 9 ? '#ffe27a' : '#8fb0ff';
      const abre = (Math.PI * 2) / marcas;
      g.beginPath();
      for (let k = 0; k < marcas; k++) {
        const a = giro * (i % 2 ? -1 : 1) + k * abre - Math.PI / 2,
          w = Math.max(0.012, Math.min(abre * 0.5, 0.16));
        g.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        g.arc(cx, cy, r, a, a + w);
      }
      g.stroke();
    });
    g.globalAlpha = 1;
    g.fillStyle = '#fff';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = `800 ${R * 0.2}px Anybody,Arial`;
    g.fillText(numero(Math.floor((((performance.now() - inicio) / 1000) * porDia) / 86400)), cx, cy - R * 0.05);
    g.font = `${Math.max(12, R * 0.06)}px Schibsted,Arial`;
    g.fillText('tarefas desde que', cx, cy + R * 0.1);
    g.fillText('você abriu a página', cx, cy + R * 0.18);
    itens.forEach((li, i) => li.classList.toggle('on', i === foco));
  });
}
