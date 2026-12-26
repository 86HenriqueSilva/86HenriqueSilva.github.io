/**
 * Entrada do site. Carrega os dados e liga cada módulo à sua seção.
 * Para montar: npm install && npm run montar
 */
import { $, AREAS, Formacao, carregar, el, numero, semAcento } from './base';
import { iniciarAvisos } from './avisos';
import { iniciarContato } from './contato';
import { iniciarCurriculo } from './curriculo';
import { iniciarEnergia, iniciarNobreak } from './energia';
import { Palco } from './particulas';
import { iniciarMarca } from './marca';
import { iniciarRetrato } from './retrato';
import { iniciarRotinas } from './rotinas';
import { iniciarTrajetoria } from './trajetoria';
import { iniciarVisao } from './visao';

/** [tecnologia, onde foi usada, padrão que a encontra nos títulos] */
const STACK: [string, string, RegExp | null][] = [
  ['PowerShell', 'Avisos sonoros do hospital e rotinas do Windows', null],
  ['Python', 'Previsão de cancelamento, D.U.L.C.E., painel do nvCUPS e automação de chamados', /python/],
  ['Java e Kotlin', 'Formação de 440 h e bootcamp de back-end com Spring', /java|kotlin|spring|junit/],
  ['Cloud', 'Certificação Oracle Cloud e formação em AWS', /aws|cloud|nuvem|amazon/],
  ['Linux', 'Servidores Ubuntu em casa e no trabalho', /linux/],
  ['Aprendizado de máquina', 'Previsão de cancelamento, FinSight AI e D.U.L.C.E.', /machine learning|deep|neurais|inteligencia artificial|svm|geneticos|\bia\b|\bai\b/],
  ['Redes e segurança', 'Firewall pfSense, VPN e backup cifrado', /rede|pfsense|protocolos|seguranca/],
  ['Containers', 'nvCUPS, com produção e testes separados', /docker|container/],
  ['SQL', 'PostgreSQL no D.U.L.C.E. e no nvCUPS, SQLite no Aton', /sql/],
  ['Visão computacional', 'Reconhecimento facial e OCR com OpenCV, TensorFlow e Keras', /visao computacional/],
  ['Eletrônica', 'Bancada, conserto de nobreaks e curso na Leiaut', /eletronica|eletrica|hardware/],
  ['Power BI', 'Limpeza, modelagem e dashboards em curso', /power bi|kpis/],
  ['Git e GitHub', 'Versão e deploy dos servidores', /\bgit/],
  ['TypeScript, HTML e CSS', 'Este site e 276 h de front-end', /front-end|aplicacao web/],
  ['Virtualização', 'Proxmox no laboratório próprio', null]];

/** Botões de área: agrupam os pontos por assunto e destacam o escolhido. */
function ligarAreas(palco: Palco) {
  const caixa = $('areas'), botoes = Object.entries(AREAS).map(([a, cor]) => { const b = el('button', null, 'chip'), i = el('i'); i.style.background = cor; b.append(i, a); b.setAttribute('aria-pressed', 'false');
    b.onclick = () => { const liga = b.getAttribute('aria-pressed') !== 'true'; botoes.forEach(x => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', String(liga)); palco.filtrar(liga ? a : null); palco.irPara(liga ? 1 : 0); }; caixa.append(b); return b; });
}
function montarStack(dados: Formacao[]) {
  const linhas = STACK.map(([t, u, re]) => ({ t, u, n: re ? dados.filter(d => re.test(semAcento(d.titulo))).length : 0 })), maior = Math.max(...linhas.map(l => l.n));
  linhas.forEach(({ t, u, n }) => { const li = el('li'), b = el('i'); b.style.setProperty('--v', n / maior * 100 + '%'); li.append(el('b', t), el('em', n ? `${n} ${n > 1 ? 'formações' : 'formação'}` : 'Na prática'), b, el('span', u)); $('stack').append(li); });
}
function montarLista(dados: Formacao[]) {
  let limite = 10; const busca = $<HTMLInputElement>('busca'), mais = $('mais');
  const listar = () => { const q = semAcento(busca.value).split(/\s+/).filter(Boolean);
    const r = dados.filter(d => { const s = semAcento(`${d.titulo} ${d.instituicao} ${d.area} ${d.tipo} ${d.ano}`); return q.every(p => s.includes(p)); }).sort((a, b) => (b.horas ?? 0) - (a.horas ?? 0));
    $('lista').replaceChildren(...r.slice(0, limite).map(d => { const li = el('li'); li.append(el('span', d.ano), el('b', d.titulo), el('span', d.instituicao), el('span', d.horas ? numero(d.horas) + ' h' : '–')); return li; }));
    $('conta').textContent = `${r.length} de ${dados.length} registros`; mais.hidden = r.length <= limite; };
  busca.oninput = () => { limite = 10; listar(); }; mais.onclick = () => { limite += 40; listar(); }; listar();
}

iniciarContato(); iniciarNobreak(); iniciarEnergia(); iniciarRetrato(); iniciarMarca(); iniciarRotinas(); iniciarAvisos(); iniciarVisao();
void document.fonts.ready.then(iniciarTrajetoria);
Promise.all([carregar<Formacao[]>('certificados'), document.fonts?.ready]).then(([dados]) => {
  ligarAreas(new Palco($<HTMLCanvasElement>('palco'), dados)); montarStack(dados); montarLista(dados); return iniciarCurriculo(dados);
}).catch(e => { $('agora').textContent = (e as Error).message; });

// Atalho do cartão da DIO: filtra o acervo e leva até ele.
$('verDio').onclick = () => { const b = $<HTMLInputElement>('busca'); b.value = 'dio'; b.dispatchEvent(new Event('input')); b.scrollIntoView({ block: 'center' }); };
