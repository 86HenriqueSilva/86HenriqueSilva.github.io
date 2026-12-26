/**
 * Site de carreira de Henrique Silva.
 *
 * Organização (padrões usados):
 *  - Repositório: `carregarFormacoes` é o único ponto que sabe de onde vêm os dados.
 *  - Observador:  `Filtro` guarda a área escolhida e avisa quem precisa se redesenhar.
 *  - Fachada:     `Banco` esconde o sql.js atrás de um único método, `consultar`.
 * Todo texto vindo dos dados entra na tela por textContent, nunca como HTML.
 */
{
const $ = id => document.getElementById(id);
const el = (tag, texto, classe) => { const e = document.createElement(tag); if (texto != null) e.textContent = texto; if (classe) e.className = classe; return e; };
const numero = n => n.toLocaleString('pt-BR', { maximumFractionDigits: 1 });
const semAcento = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Cor de cada área no gráfico. A ordem aqui é a ordem dos filtros. */
const AREAS = { 'Dados e IA': '#ffcc29', 'Desenvolvimento de software': '#ffffff', 'Cloud e DevOps': '#ff8a73', 'Linux, redes e infraestrutura': '#7fe0ff', 'Negócios e gestão': '#f5a6ff', 'Energia solar': '#9df06b' };

/* ---------- Tabelas escritas à mão (as formações vêm do JSON) ---------- */
const PROJETOS = [
  ['Previsão de churn, Telecom X', 'Descobrir quais clientes vão cancelar', 'Python, Pandas, Scikit-learn, SMOTE', 'Concluído, código no GitHub'],
  ['D.U.L.C.E.', 'Dados de loteria dispersos e com lacunas', 'Python, SQLite, systemd, TensorFlow, Keras', 'Coleta em operação, site em breve'],
  ['nvCUPS', 'Impressão sem controle em ambiente hospitalar', 'Ubuntu Server, CUPS, containers, Python, HTML', 'Em produção'],
  ['Relatório de faturamento, Gruner', 'Itens sem padrão e regras de cobrança manuais', 'Python, Pandas', 'Entregue no estágio'],
  ['Automação de chamados', 'Ordens de serviço repetitivas', 'Python, Selenium', 'Em testes com a equipe'],
  ['Avisos sonoros do hospital', 'Avisos em horários fixos e aleatórios, com registro', 'PowerShell', 'Concluído'],
  ['Laboratório de servidores', 'Testar antes de levar para a produção', 'Proxmox, Linux, VPN, SSH', 'Em operação']];
const EXPERIENCIAS = [
  ['2010 a 2013', 'Instituto de Olhos do Recife (IOR)', 'Analista de sistemas', 'Sistemas de saúde, guias e cobranças em XML (TISS, TUSS)'],
  ['2013 a 2016', 'Ponto Forte Construções, Recife', 'Analista de TI', 'Servidores, ERP e firewall pfSense, reconhecido em carta'],
  ['2017 a 2023', 'H. Info (autônomo)', 'Consultor de tecnologia', 'Servidores, redes, AWS e Docker'],
  ['2023', 'Gruner', 'Estágio em sistemas', 'Relatórios de faturamento automatizados com Python e Pandas'],
  ['2024 até hoje', 'Hospital em Pernambuco', 'Técnico de informática', 'Suporte, servidores e automação']];
const PERGUNTAS = [
  ['Quais projetos você construiu?', 'SELECT nome, problema, tecnologias, situacao\nFROM projetos;'],
  ['Onde estão suas maiores cargas horárias?', "SELECT titulo, instituicao, ano, horas\nFROM formacoes\nWHERE horas >= 60\nORDER BY horas DESC;"],
  ['Como a área de dados cresceu ano a ano?', "SELECT ano, COUNT(*) AS formacoes,\n       SUM(horas) AS horas\nFROM formacoes\nWHERE area = 'Dados e IA'\nGROUP BY ano\nORDER BY ano;"],
  ['Quais são suas certificações?', "SELECT titulo, instituicao, data\nFROM formacoes\nWHERE tipo = 'Certificação'\nORDER BY data DESC;"],
  ['Por onde você já passou?', 'SELECT periodo, onde, papel, entrega\nFROM experiencias;']];
/** [tecnologia, onde foi usada, padrão que a encontra nos títulos] */
const STACK = [
  ['Python', 'Previsão de churn, D.U.L.C.E., painel do nvCUPS e automação de chamados', /python/],
  ['SQL e SQLite', 'Banco do D.U.L.C.E. e o console desta página', /sql/],
  ['Linux', 'Servidores Ubuntu em casa e no trabalho', /linux/],
  ['Containers', 'Serviço e banco do nvCUPS isolados, com produção e testes', /docker|container/],
  ['Aprendizado de máquina', 'Previsão de churn com Scikit-learn e estudos com Keras no D.U.L.C.E.', /machine learning|deep|neurais|inteligencia artificial|svm|geneticos|\bia\b|\bai\b/],
  ['Cloud', 'Certificação Oracle Cloud e formação em AWS', /aws|cloud|nuvem|amazon/],
  ['Power BI', 'Limpeza, modelagem e dashboards em curso', /power bi|kpis/],
  ['Git e GitHub', 'Versão e deploy dos servidores', /\bgit/],
  ['Java e Kotlin', 'Formação de 440 h e bootcamp de back-end com Spring', /java|kotlin|spring|junit/],
  ['HTML, CSS e JavaScript', 'Este site, o painel do nvCUPS e 276 h de front-end', /front-end|aplicacao web/],
  ['Redes e segurança', 'Firewall pfSense, VPN e backup cifrado', /rede|pfsense|protocolos|seguranca/],
  ['Virtualização', 'Proxmox no laboratório próprio', null]];

/** Repositório: carrega as formações. Trocar a origem dos dados só mexe aqui. */
async function carregarFormacoes() {
  const r = await fetch('dados/certificados.json');
  if (!r.ok) throw new Error('Não foi possível carregar os dados');
  return r.json();
}

/** Observador: guarda a área ativa e avisa os interessados quando ela muda. */
const Filtro = { area: null, ouvintes: [], mudar(a) { this.area = this.area === a ? null : a; this.ouvintes.forEach(f => f()); } };

/* ---------- Gráfico de abertura ---------- */
function desenharCeu(dados, primeira) {
  const svg = $('ceu'), L = svg.clientWidth, A = svg.clientHeight, base = A - 34, meio = base / 2;
  const escala = L < 600 ? .62 : 1, NS = 'http://www.w3.org/2000/svg';
  const novo = (t, at, txt) => { const e = document.createElementNS(NS, t); for (const k in at) e.setAttribute(k, at[k]); if (txt) e.textContent = txt; svg.append(e); return e; };
  svg.replaceChildren(); svg.setAttribute('viewBox', `0 0 ${L} ${A}`);
  // Eixo em dois trechos: 2007 a 2021 ocupa 27% da largura; 2022 a 2026 ocupa o resto.
  const m = 24, corte = L * .27, tempo = d => { const [a, b, c] = d.split('-').map(Number); return a + (b - 1) / 12 + c / 372; };
  const x = t => t < 2022 ? m + (t - 2007) / 15 * (corte - m) : corte + (t - 2022) / 5 * (L - corte - m);
  for (const a of L < 600 ? [2007, 2022, 2023, 2024, 2025, 2026] : [2007, 2010, 2015, 2022, 2023, 2024, 2025, 2026]) {
    novo('line', { x1: x(a), x2: x(a), y1: 8, y2: base, stroke: '#fff', 'stroke-opacity': .2 });
    novo('text', { x: x(a) + 4, y: A - 10 }, a);
  }
  // Enxame: os maiores entram primeiro; cada ponto busca a altura livre mais próxima do centro.
  const postos = [];
  [...dados].sort((a, b) => (b.horas || 0) - (a.horas || 0)).forEach((d, i) => {
    const r = Math.max(L < 600 ? 3.6 : 5, Math.sqrt(d.horas || 1) * escala * 1.25);
    const cx = Math.min(L - r - 4, Math.max(r + 4, x(tempo(d.data)))); let cy = meio;
    for (let k = 0; k < 400; k++) {
      cy = meio + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 2.5;
      if (cy - r > 4 && cy + r < base - 4 && postos.every(p => (p.x - cx) ** 2 + (p.y - cy) ** 2 > (p.r + r + 1.5) ** 2)) break;
    }
    postos.push({ x: cx, y: cy, r });
    const c = novo('circle', { cx, cy, r, fill: AREAS[d.area] });
    c.append(Object.assign(document.createElementNS(NS, 'title'), { textContent: d.titulo }));
    c._d = d;
    if (d.tipo === 'Diploma' && L >= 600) { novo('text', { x: cx, y: cy + 1, class: 'in' }, d.titulo.includes('Marketing') ? 'Marketing' : d.titulo.includes('Inform') ? 'Informática' : d.titulo.startsWith('Tecn') && d.titulo.includes('Análise') ? 'Tecnólogo' : 'Dev.'); novo('text', { x: cx, y: cy + 17, class: 'in' }, numero(d.horas) + ' h'); }
    if (primeira && !matchMedia('(prefers-reduced-motion:reduce)').matches) c.animate([{ transform: `translateY(${-cy - 60}px)` }, { transform: 'none' }], { duration: 700, delay: i * 5, easing: 'cubic-bezier(.2,.9,.3,1.1)', fill: 'backwards' });
  });
}
function pintarFiltro(dados) {
  const a = Filtro.area, sel = a ? dados.filter(d => d.area === a) : dados;
  document.querySelectorAll('#ceu circle').forEach(c => c.classList.toggle('off', !!a && c._d.area !== a));
  document.querySelectorAll('#filtros .chip').forEach(b => b.setAttribute('aria-pressed', b.dataset.a === a));
  $('agora').textContent = a ? `${a}: ${sel.length} formações.` : 'Toque em um ponto ou escolha uma área.';
}
function mostrarPonto(c) {
  document.querySelector('#ceu .on')?.classList.remove('on'); c.classList.add('on');
  const d = c._d, p = $('agora'); p.replaceChildren(el('b', d.titulo), ` · ${d.instituicao}, ${d.ano}${d.horas ? ' · ' + numero(d.horas) + ' h' : ''}`);
}

/* ---------- Banco: SQLite no navegador, carregado só quando a seção se aproxima ---------- */
const Banco = {
  pronto: null,
  abrir(dados) {
    return this.pronto ??= new Promise((ok, erro) => { const s = el('script'); s.src = 'assets/sql-asm.js'; s.onload = ok; s.onerror = () => erro(new Error('Não foi possível carregar o SQLite')); document.head.append(s); })
      .then(() => initSqlJs()).then(SQL => {
        const db = new SQL.Database();
        db.run('CREATE TABLE formacoes(titulo TEXT,instituicao TEXT,area TEXT,tipo TEXT,data TEXT,ano INTEGER,horas REAL);CREATE TABLE projetos(nome TEXT,problema TEXT,tecnologias TEXT,situacao TEXT);CREATE TABLE experiencias(periodo TEXT,onde TEXT,papel TEXT,entrega TEXT);');
        dados.forEach(d => db.run('INSERT INTO formacoes VALUES(?,?,?,?,?,?,?)', [d.titulo, d.instituicao, d.area, d.tipo, d.data, d.ano, d.horas]));
        PROJETOS.forEach(p => db.run('INSERT INTO projetos VALUES(?,?,?,?)', p)); EXPERIENCIAS.forEach(e => db.run('INSERT INTO experiencias VALUES(?,?,?,?)', e));
        db.run('PRAGMA query_only=1'); // só leitura: o visitante consulta, mas não altera
        return db;
      });
  },
  async consultar(sql, dados) { const r = (await this.abrir(dados)).exec(sql); return r[r.length - 1]; }
};
async function executar(dados) {
  const m = $('msg'); m.className = 'msg'; m.textContent = 'Consultando...';
  try {
    const t = performance.now(), r = await Banco.consultar($('consulta').value, dados);
    if (!r) { $('saida').replaceChildren(); m.textContent = 'Nenhuma linha encontrada.'; return; }
    const tab = el('table'), cab = tab.createTHead().insertRow(), corpo = tab.createTBody();
    const num = r.columns.map((c, j) => c !== 'ano' && r.values.some(v => typeof v[j] === 'number'));
    r.columns.forEach((c, j) => cab.append(el('th', c, num[j] ? 'num' : '')));
    r.values.slice(0, 200).forEach(v => { const tr = corpo.insertRow(); v.forEach((c, j) => tr.append(el('td', c == null ? '–' : num[j] ? numero(c) : c, num[j] ? 'num' : ''))); });
    $('saida').replaceChildren(tab); $('saida').scrollTop = 0;
    m.textContent = `${r.values.length} ${r.values.length === 1 ? 'linha' : 'linhas'} em ${numero(performance.now() - t)} ms`;
  } catch (e) { m.className = 'msg bad'; m.textContent = 'Erro: ' + e.message; }
}

/* ---------- Lista completa com busca ---------- */
let limite = 12;
function listar(dados) {
  const q = semAcento($('busca').value).split(/\s+/).filter(Boolean);
  const r = dados.filter(d => { const s = semAcento(`${d.titulo} ${d.instituicao} ${d.area} ${d.tipo} ${d.ano}`); return q.every(p => s.includes(p)); }).sort((a, b) => (b.horas || 0) - (a.horas || 0));
  $('lista').replaceChildren(...r.slice(0, limite).map(d => { const li = el('li'); li.append(el('span', d.ano), el('b', d.titulo), el('span', d.instituicao), el('span', d.horas ? numero(d.horas) + ' h' : '–')); return li; }));
  $('conta').textContent = `${r.length} de ${dados.length} registros`; $('mais').hidden = r.length <= limite;
}

/* ---------- Início ---------- */
carregarFormacoes().then(dados => {
  Object.entries(AREAS).forEach(([a, cor]) => { const b = el('button', null, 'chip'), i = el('i'); i.style.setProperty('--c', cor); b.append(i, a); b.dataset.a = a; b.setAttribute('aria-pressed', false); b.onclick = () => Filtro.mudar(a); $('filtros').append(b); });
  desenharCeu(dados, true); Filtro.ouvintes.push(() => pintarFiltro(dados));
  let larg = $('ceu').clientWidth; const ro = new ResizeObserver(() => { const l = $('ceu').clientWidth; if (l !== larg) { larg = l; desenharCeu(dados); pintarFiltro(dados); } }); ro.observe($('ceu'));
  for (const ev of ['pointerover', 'click']) $('ceu').addEventListener(ev, e => e.target._d && mostrarPonto(e.target));

  STACK.forEach(([t, uso, re]) => { const n = re ? dados.filter(d => re.test(semAcento(d.titulo))).length : 0, li = el('li'); li.append(el('b', t), el('span', uso), el('em', n ? `${n} ${n === 1 ? 'formação' : 'formações'}` : 'Na prática')); $('stack').append(li); });

  const usar = i => { $('consulta').value = PERGUNTAS[i][1]; document.querySelectorAll('.ask').forEach((b, j) => b.classList.toggle('on', j === i)); executar(dados); };
  PERGUNTAS.forEach(([p], i) => { const b = el('button', p, 'ask'); b.onclick = () => usar(i); $('perguntas').append(b); });
  $('consulta').value = PERGUNTAS[0][1]; $('rodar').onclick = () => executar(dados);
  $('consulta').addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); executar(dados); } });
  const io = new IntersectionObserver(v => { if (v.some(x => x.isIntersecting)) { io.disconnect(); usar(0); } }, { rootMargin: '500px' }); io.observe($('sql'));

  $('busca').oninput = () => { limite = 12; listar(dados); }; $('mais').onclick = () => { limite += 40; listar(dados); }; listar(dados);
}).catch(e => { $('agora').textContent = e.message; $('msg').textContent = e.message; });
}
