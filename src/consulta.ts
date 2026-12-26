/** Console SQL. Fachada: `Banco` esconde o sql.js atrás de um único método. */
import { $, Formacao, calmo, el, numero } from './base';

interface Resultado { columns: string[]; values: (string | number | null)[][] }
interface Db { run(s: string, p?: unknown[]): void; exec(s: string): Resultado[] }
declare function initSqlJs(): Promise<{ Database: new () => Db }>;

const PROJETOS = [
  ['Previsão de churn, Telecom X', 'Descobrir quais clientes vão cancelar', 'Python, Pandas, Scikit-learn, SMOTE', 'Concluído, código no GitHub'],
  ['Desafio técnico de análise de dados', 'Diagnóstico de negócio, da base bruta ao painel', 'Python, DuckDB, Scikit-learn, Plotly', 'Concluído, material confidencial'],
  ['D.U.L.C.E.', 'Estatística de loterias com palpites auditados', 'Python, PostgreSQL, Docker, LightGBM, TensorFlow, PyTorch', 'Em operação, site em breve'],
  ['Aton', 'Resultados de loteria dispersos e com lacunas', 'Python, SQLite, systemd, Ubuntu Server', 'Em operação'],
  ['nvCUPS', 'Impressão sem controle em ambiente hospitalar', 'Ubuntu Server, CUPS, Docker, Python, FastAPI, PostgreSQL', 'Em produção'],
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
const PERGUNTAS: [string, string][] = [
  ['Como a área de dados cresceu ano a ano?', "SELECT ano, COUNT(*) AS formacoes\nFROM formacoes\nWHERE area = 'Dados e IA'\nGROUP BY ano ORDER BY ano;"],
  ['Onde estão suas maiores cargas horárias?', 'SELECT titulo, ano, horas\nFROM formacoes\nWHERE horas >= 60\nORDER BY horas DESC;'],
  ['Quais projetos você construiu?', 'SELECT nome, problema, tecnologias\nFROM projetos;'],
  ['Quais são suas certificações?', "SELECT titulo, instituicao, ano\nFROM formacoes\nWHERE tipo = 'Certificação'\nORDER BY data DESC;"],
  ['Por onde você já passou?', 'SELECT periodo, onde, papel, entrega\nFROM experiencias;']];

const Banco = {
  pronto: null as Promise<Db> | null,
  abrir(dados: Formacao[]) {
    return this.pronto ??= new Promise<void>((ok, erro) => { const s = el('script'); s.src = 'assets/sql-asm.js'; s.onload = () => ok(); s.onerror = () => erro(new Error('Não foi possível carregar o SQLite')); document.head.append(s); })
      .then(() => initSqlJs()).then(SQL => { const db = new SQL.Database();
        db.run('CREATE TABLE formacoes(titulo TEXT,instituicao TEXT,area TEXT,tipo TEXT,data TEXT,ano INTEGER,horas REAL);CREATE TABLE projetos(nome TEXT,problema TEXT,tecnologias TEXT,situacao TEXT);CREATE TABLE experiencias(periodo TEXT,onde TEXT,papel TEXT,entrega TEXT);');
        dados.forEach(d => db.run('INSERT INTO formacoes VALUES(?,?,?,?,?,?,?)', [d.titulo, d.instituicao, d.area, d.tipo, d.data, d.ano, d.horas]));
        PROJETOS.forEach(p => db.run('INSERT INTO projetos VALUES(?,?,?,?)', p)); EXPERIENCIAS.forEach(e => db.run('INSERT INTO experiencias VALUES(?,?,?,?)', e));
        db.run('PRAGMA query_only=1'); return db; }); // só leitura para o visitante
  },
  async consultar(sql: string, dados: Formacao[]) { const r = (await this.abrir(dados)).exec(sql); return r[r.length - 1] as Resultado | undefined; } };

export function iniciarConsulta(dados: Formacao[]) {
  const campo = $<HTMLTextAreaElement>('consulta'), saida = $('saida'), msg = $('msg'); let digitando = 0;
  const executar = async () => {
    msg.className = 'msg'; msg.textContent = 'Consultando...';
    try {
      const t = performance.now(), r = await Banco.consultar(campo.value, dados); if (!r) { saida.replaceChildren(); msg.textContent = 'Nenhuma linha encontrada.'; return; }
      const tab = el('table'), cab = tab.createTHead().insertRow(), corpo = tab.createTBody(), num = r.columns.map((c, j) => c !== 'ano' && r.values.some(v => typeof v[j] === 'number'));
      const maior = r.columns.map((_, j) => Math.max(1, ...r.values.map(v => typeof v[j] === 'number' ? v[j] as number : 0)));
      r.columns.forEach((c, j) => cab.append(el('th', c, num[j] ? 'num' : '')));
      r.values.slice(0, 200).forEach((v, i) => { const tr = corpo.insertRow(); tr.style.setProperty('--i', String(Math.min(i, 14)));
        v.forEach((c, j) => { const td = tr.appendChild(el('td', num[j] ? null : c ?? '–', num[j] ? 'num' : '')); if (num[j]) { const b = td.appendChild(el('i')); b.style.setProperty('--v', (c as number ?? 0) / maior[j] * 100 + '%'); td.append(el('b', c == null ? '–' : numero(c as number))); } }); });
      saida.replaceChildren(tab); saida.scrollTop = 0; msg.textContent = `${r.values.length} ${r.values.length === 1 ? 'linha' : 'linhas'} em ${numero(performance.now() - t)} ms`;
    } catch (e) { msg.className = 'msg bad'; msg.textContent = 'Erro: ' + (e as Error).message; }
  };
  const usar = (i: number) => { const sql = PERGUNTAS[i][1]; clearInterval(digitando); document.querySelectorAll('.ask').forEach((b, j) => b.classList.toggle('on', j === i));
    if (calmo) { campo.value = sql; void executar(); return; } let n = 0; campo.value = '';
    digitando = window.setInterval(() => { n += 3; campo.value = sql.slice(0, n); if (n >= sql.length) { clearInterval(digitando); void executar(); } }, 16); };
  PERGUNTAS.forEach(([p], i) => { const b = el('button', p, 'ask'); b.onclick = () => usar(i); $('perguntas').append(b); });
  $('rodar').onclick = () => { clearInterval(digitando); void executar(); };
  campo.addEventListener('keydown', e => { clearInterval(digitando); if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); void executar(); } });
  const io = new IntersectionObserver(v => { if (v.some(x => x.isIntersecting)) { io.disconnect(); usar(0); } }, { rootMargin: '100px' }); io.observe($('sql'));
}
