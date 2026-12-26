/**
 * Currículo por vaga.
 * Os fatos ficam em dados/curriculo.json e não mudam. Cada vaga só define o
 * que mostrar primeiro (padrão Estratégia): resumo, forças, ordem dos itens.
 */
import { $, Formacao, calmo, carregar, el } from './base';
import { correio, definirAssunto, fone } from './contato';

interface Vaga { id: string; nome: string; cargo: string; frase: string; resumo: string; focos: string[]; areas: string[]; forcas: [string, string][]; projetos: string[]; competencias: string[] }
interface Experiencia { inicio: number; fim: number; periodo: string; curto: string; titulo: string; itens: [string, string[]][] }
interface Curriculo { vagas: Vaga[]; experiencias: Experiencia[]; projetos: Record<string, [string, string]>; formacao: string[]; certificacoes: string[] }

/** Quanto mais cedo o foco aparece na vaga, mais o item pesa. */
const peso = (marcas: string[], focos: string[]) => Math.max(0, ...marcas.map(m => { const i = focos.indexOf(m); return i < 0 ? 0 : focos.length - i; }));

function montarFolha(c: Curriculo, v: Vaga): HTMLElement[] {
  const bloco = (titulo: string, ...filhos: HTMLElement[]) => { const s = el('section'); s.append(el('h4', titulo), ...filhos); return s; };
  const lista = (itens: string[], classe = '') => { const u = el('ul', null, classe); itens.forEach(i => u.append(el('li', i))); return u; };
  const topo = el('header'); topo.append(el('h3', 'Edson Henrique Ferreira da Silva'), el('p', v.cargo, 'cargo'), el('p', '', 'papel-contato'), el('p', v.resumo));
  const forcas = el('dl'); v.forcas.forEach(([t, d]) => { const x = el('div'); x.append(el('dt', t), el('dd', d)); forcas.append(x); });
  const exp = c.experiencias.map((e, i) => { const d = el('div', null, 'emprego'), h = el('p'); h.append(el('b', e.titulo), el('span', e.periodo)); const itens = e.itens.map(([t, m]) => ({ t, p: peso(m, v.focos) })).sort((a, b) => b.p - a.p).slice(0, i ? 2 : 3).filter((x, k) => !k || x.p); d.append(h, lista(itens.map(x => x.t))); return d; });
  const proj = v.projetos.map(id => { const p = el('p'); p.append(el('b', c.projetos[id][0].replace(/\.$/, '') + '. '), c.projetos[id][1]); return p; });
  return [topo, bloco('Por que me chamar', forcas), bloco('Experiência', ...exp), bloco('Projetos', ...proj), bloco('Competências', lista(v.competencias, 'colunas')), bloco('Formação', lista(c.formacao)), bloco('Certificações', lista(c.certificacoes))];
}

/* ---------- Gráficos em SVG, todos calculados a partir dos certificados e das datas ---------- */
const NS = 'http://www.w3.org/2000/svg';
function svg(tag: string, a: Record<string, string | number>, texto?: string) { const e = document.createElementNS(NS, tag); Object.entries(a).forEach(([k, x]) => e.setAttribute(k, String(x))); if (texto) e.textContent = texto; return e; }

function rosca(n: number, total: number) { const s = svg('svg', { viewBox: '0 0 220 220', role: 'img', 'aria-label': `${n} de ${total} formações` }), r = 84, volta = 2 * Math.PI * r, arco = svg('circle', { cx: 110, cy: 110, r, class: 'arco', 'stroke-dasharray': `${n / total * volta} ${volta}`, transform: 'rotate(-90 110 110)' });
  (arco as SVGElement).style.setProperty('--volta', String(volta)); s.append(svg('circle', { cx: 110, cy: 110, r, class: 'trilho' }), arco, svg('text', { x: 110, y: 118, class: 'grande' }, String(n)), svg('text', { x: 110, y: 142, class: 'meio' }, `de ${total}`)); return s; }

function crescimento(anos: number[]) { const de = 2007, ate = 2026, L = 320, A = 200, x = (a: number) => 8 + (a - de) / (ate - de) * (L - 16), acum = Array.from({ length: ate - de + 1 }, (_, i) => anos.filter(a => a <= de + i).length), teto = Math.max(1, acum[acum.length - 1]), y = (v: number) => A - 28 - v / teto * (A - 62);
  const s = svg('svg', { viewBox: `0 0 ${L} ${A}`, role: 'img', 'aria-label': `De ${acum[0]} formações em ${de} a ${teto} em ${ate}` }), pts = acum.map((v, i) => `${x(de + i)},${y(v)}`).join(' ');
  s.append(svg('polygon', { points: `${x(de)},${A - 28} ${pts} ${x(ate)},${A - 28}`, class: 'area' }), svg('polyline', { points: pts, class: 'linha', pathLength: 1 }), svg('circle', { cx: x(ate), cy: y(teto), r: 6, class: 'ponta' }), svg('text', { x: x(ate) - 2, y: y(teto) - 13, class: 'fim' }, String(teto)), svg('text', { x: 8, y: A - 8 }, String(de)), svg('text', { x: L - 8, y: A - 8, class: 'fim' }, String(ate))); return s; }

function linhaDoTempo(c: Curriculo, v: Vaga) { const L = 320, de = 2008, ate = 2027, x = (a: number) => (a - de) / (ate - de) * L, s = svg('svg', { viewBox: `0 0 ${L} 230`, role: 'img', 'aria-label': 'Linha do tempo das experiências' });
  [...c.experiencias].reverse().forEach((e, i) => { const y = 6 + i * 33, w = Math.max(9, x(e.fim) - x(e.inicio)), forte = e.itens.some(([, m]) => m.includes(v.focos[0])), letras = e.curto.length * 8 + 12, dentro = w > letras, direita = !dentro && x(e.inicio) < letras; const r = svg('rect', { x: x(e.inicio), y, width: w, height: 24, class: forte ? 'forte' : 'fraco' }); (r as SVGElement).style.setProperty('--i', String(i)); s.append(r, svg('text', { x: dentro ? x(e.inicio) + 7 : direita ? x(e.fim) + 6 : x(e.inicio) - 6, y: y + 17, class: dentro ? 'dentro' + (forte ? ' claro' : '') : direita ? 'dentro' : 'fim' }, e.curto)); });
  s.append(svg('text', { x: 0, y: 224 }, '2008'), svg('text', { x: L, y: 224, class: 'fim' }, 'hoje')); return s; }

export async function iniciarCurriculo(dados: Formacao[]) {
  const c = await carregar<Curriculo>('curriculo'), folha = $('folha'), graficos = $('graficos'); let atual = c.vagas[c.vagas.length - 1], rodada = 0;
  const quadro = (titulo: string, g: SVGElement, nota: string) => { const f = el('figure'); f.append(el('figcaption', titulo), g, el('p', nota)); return f; };
  const botoes = c.vagas.map(v => { const b = el('button', v.nome); b.onclick = () => { definirAssunto(v.nome); escolher(v); if (innerWidth <= 900) $('mesa-curriculo').scrollIntoView({ behavior: calmo ? 'auto' : 'smooth' }); }; $('vagas').append(b); return b; });

  function escolher(v: Vaga) {
    atual = v; const minha = ++rodada; botoes.forEach((b, i) => b.setAttribute('aria-pressed', String(c.vagas[i] === v)));
    $('frase').textContent = v.frase; const partes = montarFolha(c, v); partes.forEach((p, i) => p.style.setProperty('--i', String(i))); folha.replaceChildren(...partes); folha.scrollTop = 0;
    // O cargo é escrito letra a letra, como se alguém estivesse digitando.
    const cargo = folha.querySelector<HTMLElement>('.cargo')!; if (!calmo) { let n = 0; cargo.textContent = '\u00a0'; const id = setInterval(() => { if (minha !== rodada) { clearInterval(id); return; } cargo.textContent = v.cargo.slice(0, ++n); if (n >= v.cargo.length) clearInterval(id); }, 32); }
    const meus = dados.filter(d => v.areas.includes(d.area)); const fortes = c.experiencias.filter(e => e.itens.some(([, m]) => m.includes(v.focos[0]))).length;
    graficos.replaceChildren(quadro('Formações nas áreas desta vaga', rosca(meus.length, dados.length), v.areas.join(' · ')), quadro('Como esse estudo cresceu', crescimento(meus.map(d => d.ano).filter(Boolean)), 'Total acumulado de certificados, ano a ano.'), quadro('Onde já vivi isso', linhaDoTempo(c, v), `Em azul, ${fortes} de ${c.experiencias.length} experiências com o foco principal da vaga.`));
  }
  // Os contatos entram na folha apenas na hora de imprimir ou salvar em PDF.
  const titulo = document.title;
  addEventListener('beforeprint', () => { folha.querySelector('.cargo')!.textContent = atual.cargo; folha.querySelector('.papel-contato')!.textContent = `Olinda, PE | ${fone()} | ${correio()} | linkedin.com/in/henriquesilvatech | 86henriquesilva.github.io`; document.title = `Curriculo Henrique Silva - ${atual.nome}`; });
  addEventListener('afterprint', () => { folha.querySelector('.papel-contato')!.textContent = ''; document.title = titulo; });
  $('pdf').onclick = () => print();
  $('link').onclick = async () => { const b = $('link'), u = `https://86henriquesilva.github.io/?vaga=${atual.id}#curriculo`; try { await navigator.clipboard.writeText(u); b.textContent = 'Link copiado'; } catch { b.textContent = u; return; } setTimeout(() => { b.textContent = 'Copiar link desta vaga'; }, 2200); };

  const pedida = c.vagas.find(v => v.id === new URLSearchParams(location.search).get('vaga')); if (pedida) { atual = pedida; definirAssunto(pedida.nome); }
  escolher(atual); if (pedida) requestAnimationFrame(() => $('curriculo').scrollIntoView({ behavior: 'auto' }));
  const io = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { io.disconnect(); escolher(atual); } }, { threshold: .15 }); io.observe($('mesa-curriculo'));
}
