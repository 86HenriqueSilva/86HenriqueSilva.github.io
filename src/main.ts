/**
 * Entrada do site. Carrega os dados e liga cada módulo à sua seção.
 * Para montar: npm install && npm run montar
 */
import { $, AREAS, BaseChurn, Formacao, carregar, el, numero, semAcento } from './base';
import { iniciarChurn } from './churn';
import { iniciarColeta } from './coleta';
import { iniciarContato } from './contato';
import { iniciarCurriculo } from './curriculo';
import { iniciarImpressao } from './impressao';
import { Palco } from './particulas';
import { iniciarMargem } from './margem';
import { iniciarMarca } from './marca';
import { iniciarRelatorio } from './relatorio';
import { iniciarRetrato } from './retrato';

/** [tecnologia, onde foi usada, padrão que a encontra nos títulos] */
const STACK: [string, string, RegExp | null][] = [
  ['Python', 'Previsão de churn, D.U.L.C.E., painel do nvCUPS e automação de chamados', /python/],
  ['Java e Kotlin', 'Formação de 440 h e bootcamp de back-end com Spring', /java|kotlin|spring|junit/],
  ['Cloud', 'Certificação Oracle Cloud e formação em AWS', /aws|cloud|nuvem|amazon/],
  ['Linux', 'Servidores Ubuntu em casa e no trabalho', /linux/],
  ['Aprendizado de máquina', 'Churn com Scikit-learn e estudos com Keras', /machine learning|deep|neurais|inteligencia artificial|svm|geneticos|\bia\b|\bai\b/],
  ['Redes e segurança', 'Firewall pfSense, VPN e backup cifrado', /rede|pfsense|protocolos|seguranca/],
  ['Containers', 'nvCUPS, com produção e testes separados', /docker|container/],
  ['SQL', 'PostgreSQL no D.U.L.C.E. e no nvCUPS, SQLite no Aton', /sql/],
  ['Power BI', 'Limpeza, modelagem e dashboards em curso', /power bi|kpis/],
  ['Git e GitHub', 'Versão e deploy dos servidores', /\bgit/],
  ['TypeScript, HTML e CSS', 'Este site e 276 h de front-end', /front-end|aplicacao web/],
  ['Virtualização', 'Proxmox no laboratório próprio', null]];

/** Liga a rolagem às cenas: cada bloco de texto corresponde a uma cena do palco. */
function ligarRoteiro(palco: Palco) {
  const passos = [...document.querySelectorAll<HTMLElement>('.passo')], botoes = $('areas');
  const io = new IntersectionObserver(v => v.forEach(e => { if (e.isIntersecting) { const i = passos.indexOf(e.target as HTMLElement); palco.irPara(i); if (i !== 4) { palco.filtrar(null); botoes.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', 'false')); } } }), { rootMargin: '-50% 0px -49% 0px' });
  passos.forEach(p => io.observe(p));
  Object.entries(AREAS).forEach(([a, cor]) => { const b = el('button', null, 'chip'), i = el('i'); i.style.background = cor; b.append(i, a); b.setAttribute('aria-pressed', 'false');
    b.onclick = () => { const liga = b.getAttribute('aria-pressed') !== 'true'; botoes.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', String(liga)); palco.filtrar(liga ? a : null); }; botoes.append(b); });
}
function montarStack(dados: Formacao[]) {
  const linhas = STACK.map(([t, u, re]) => ({ t, u, n: re ? dados.filter(d => re.test(semAcento(d.titulo))).length : 0 })), maior = Math.max(...linhas.map(l => l.n));
  linhas.forEach(({ t, u, n }) => { const li = el('li'), b = el('i'); b.style.setProperty('--v', n / maior * 100 + '%'); li.append(el('b', t), el('em', n ? `${n} formações` : 'Na prática'), b, el('span', u)); $('stack').append(li); });
}
function montarLista(dados: Formacao[]) {
  let limite = 10; const busca = $<HTMLInputElement>('busca'), mais = $('mais');
  const listar = () => { const q = semAcento(busca.value).split(/\s+/).filter(Boolean);
    const r = dados.filter(d => { const s = semAcento(`${d.titulo} ${d.instituicao} ${d.area} ${d.tipo} ${d.ano}`); return q.every(p => s.includes(p)); }).sort((a, b) => (b.horas ?? 0) - (a.horas ?? 0));
    $('lista').replaceChildren(...r.slice(0, limite).map(d => { const li = el('li'); li.append(el('span', d.ano), el('b', d.titulo), el('span', d.instituicao), el('span', d.horas ? numero(d.horas) + ' h' : '–')); return li; }));
    $('conta').textContent = `${r.length} de ${dados.length} registros`; mais.hidden = r.length <= limite; };
  busca.oninput = () => { limite = 10; listar(); }; mais.onclick = () => { limite += 40; listar(); }; listar();
}

iniciarContato(); iniciarRetrato(); iniciarColeta(); iniciarImpressao(); iniciarMargem(); iniciarMarca(); iniciarRelatorio();
carregar<BaseChurn>('churn').then(iniciarChurn).catch(e => { $('contatos').textContent = (e as Error).message; });
Promise.all([carregar<Formacao[]>('certificados'), document.fonts?.ready]).then(([dados]) => {
  ligarRoteiro(new Palco($<HTMLCanvasElement>('palco'), dados)); montarStack(dados); montarLista(dados); return iniciarCurriculo(dados);
}).catch(e => { $('agora').textContent = (e as Error).message; });

// Atalho do cartão da DIO: filtra o acervo e leva até ele.
$('verDio').onclick = () => { const b = $<HTMLInputElement>('busca'); b.value = 'dio'; b.dispatchEvent(new Event('input')); b.scrollIntoView({ block: 'center' }); };
