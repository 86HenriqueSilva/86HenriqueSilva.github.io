/**
 * Currículo por vaga.
 * Os fatos ficam em dados/curriculo.json e não mudam. Cada vaga só define o
 * que mostrar primeiro (padrão Estratégia): resumo, forças, ordem dos itens.
 */
import { atribuicoes, escolherItens } from '../calculos/relevancia';
import { $, Formacao, calmo, carregar, el } from '../nucleo/base';
import { Curriculo, Vaga } from './curriculo-tipos';
import { crescimento, linhaDoTempo, rosca } from './curriculo-graficos';
import { correio, definirAssunto, fone } from '../nucleo/contato';

function montarFolha(c: Curriculo, v: Vaga): HTMLElement[] {
  const bloco = (titulo: string, ...filhos: HTMLElement[]) => {
    const s = el('section');
    s.append(el('h4', titulo), ...filhos);
    return s;
  };
  const lista = (itens: string[], classe = '') => {
    const u = el('ul', null, classe);
    itens.forEach(i => {
      const li = el('li'),
        [, frente, resto] = i.match(/^([^:.]{3,34}): (.+)$/) ?? [];
      if (frente && !classe) li.append(el('b', `${frente}: `), resto);
      else li.textContent = i;
      u.append(li);
    });
    return u;
  };
  const topo = el('header');
  topo.append(
    el('h3', 'Edson Henrique Ferreira da Silva'),
    el('p', v.cargo, 'cargo'),
    el('p', '', 'papel-contato'),
    el('p', v.resumo),
  );
  const forcas = el('dl');
  v.forcas.forEach(([t, d]) => {
    const x = el('div');
    x.append(el('dt', t), el('dd', d));
    forcas.append(x);
  });
  const exp = c.experiencias.map((e, i) => {
    const d = el('div', null, 'emprego'),
      h = el('p');
    h.append(el('b', e.titulo), el('span', e.periodo));
    d.append(h, lista(i ? escolherItens(e.itens, v.focos, 2) : atribuicoes(e.itens, v.hoje)));
    return d;
  });
  const destaques = (v.destaques ?? []).map(([titulo, itens]) => {
    const d = el('div', null, 'emprego'),
      h = el('p');
    h.append(el('b', titulo));
    d.append(h, lista(itens));
    return d;
  });
  const proj = v.projetos.map(id => {
    const p = el('p');
    p.append(el('b', c.projetos[id][0].replace(/\.$/, '') + '. '), c.projetos[id][1]);
    return p;
  });
  return [
    topo,
    bloco('Por que me chamar', forcas),
    ...(destaques.length ? [bloco('Projetos de dados', ...destaques)] : []),
    bloco('Experiência', ...exp),
    bloco(destaques.length ? 'Outros projetos' : 'Projetos', ...proj),
    bloco('Competências', lista(v.competencias, 'colunas')),
    bloco('Formação', lista(c.formacao)),
    bloco('Certificações', lista(c.certificacoes)),
  ];
}

export async function iniciarCurriculo(dados: Formacao[]) {
  const c = await carregar<Curriculo>('curriculo'),
    folha = $('folha'),
    graficos = $('graficos');
  let atual = c.vagas[c.vagas.length - 1],
    rodada = 0;
  const quadro = (titulo: string, g: SVGElement, nota: string) => {
    const f = el('figure');
    f.append(el('figcaption', titulo), g, el('p', nota));
    return f;
  };
  const botoes = c.vagas.map(v => {
    const b = el('button', v.nome);
    b.onclick = () => {
      definirAssunto(v.nome);
      escolher(v);
      if (innerWidth <= 900) $('mesa-curriculo').scrollIntoView({ behavior: calmo ? 'auto' : 'smooth' });
    };
    $('vagas').append(b);
    return b;
  });

  function escolher(v: Vaga) {
    atual = v;
    const minha = ++rodada;
    botoes.forEach((b, i) => b.setAttribute('aria-pressed', String(c.vagas[i] === v)));
    $('frase').textContent = v.frase;
    const partes = montarFolha(c, v);
    partes.forEach((p, i) => p.style.setProperty('--i', String(i)));
    folha.replaceChildren(...partes);
    folha.scrollTop = 0;
    // O cargo é escrito letra a letra, como se alguém estivesse digitando.
    const cargo = folha.querySelector<HTMLElement>('.cargo')!;
    if (!calmo) {
      let n = 0;
      cargo.textContent = '\u00a0';
      const id = setInterval(() => {
        if (minha !== rodada) {
          clearInterval(id);
          return;
        }
        cargo.textContent = v.cargo.slice(0, ++n);
        if (n >= v.cargo.length) clearInterval(id);
      }, 32);
    }
    const meus = dados.filter(d => v.areas.includes(d.area));
    const fortes = c.experiencias.filter(e => e.itens.some(([, m]) => m.includes(v.focos[0]))).length;
    graficos.replaceChildren(
      quadro('Formações nas áreas desta vaga', rosca(meus.length, dados.length), v.areas.join(' · ')),
      quadro(
        'Como esse estudo cresceu',
        crescimento(meus.map(d => d.ano).filter(Boolean)),
        'Total acumulado de certificados, ano a ano.',
      ),
      quadro(
        'Onde já vivi isso',
        linhaDoTempo(c, v),
        `Em azul, ${fortes} de ${c.experiencias.length} experiências com o foco principal da vaga.`,
      ),
    );
  }
  // Os contatos entram na folha apenas na hora de imprimir ou salvar em PDF.
  const titulo = document.title;
  addEventListener('beforeprint', () => {
    folha.querySelector('.cargo')!.textContent = atual.cargo;
    folha.querySelector('.papel-contato')!.textContent =
      `Olinda, PE | ${fone()} | ${correio()} | linkedin.com/in/henriquesilvatech | 86henriquesilva.github.io`;
    document.title = `Curriculo Henrique Silva - ${atual.nome}`;
  });
  addEventListener('afterprint', () => {
    folha.querySelector('.papel-contato')!.textContent = '';
    document.title = titulo;
  });
  $('pdf').onclick = () => print();
  $('link').onclick = async () => {
    const b = $('link'),
      u = `https://86henriquesilva.github.io/?vaga=${atual.id}#curriculo`;
    try {
      await navigator.clipboard.writeText(u);
      b.textContent = 'Link copiado';
    } catch {
      b.textContent = u;
      return;
    }
    setTimeout(() => {
      b.textContent = 'Copiar link desta vaga';
    }, 2200);
  };

  const pedida = c.vagas.find(v => v.id === new URLSearchParams(location.search).get('vaga'));
  if (pedida) {
    atual = pedida;
    definirAssunto(pedida.nome);
  }
  escolher(atual);
  if (pedida) requestAnimationFrame(() => $('curriculo').scrollIntoView({ behavior: 'auto' }));
  const io = new IntersectionObserver(
    e => {
      if (e.some(x => x.isIntersecting)) {
        io.disconnect();
        escolher(atual);
      }
    },
    { threshold: 0.15 },
  );
  io.observe($('mesa-curriculo'));
}
