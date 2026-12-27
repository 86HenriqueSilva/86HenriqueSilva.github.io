"use strict";
(() => {
  // src/nucleo/base.ts
  var $ = (id) => document.getElementById(id);
  function el(tag, texto, classe) {
    const e = document.createElement(tag);
    if (texto != null) e.textContent = String(texto);
    if (classe) e.className = classe;
    return e;
  }
  var numero = (n) => n.toLocaleString("pt-BR", { maximumFractionDigits: 1 });
  var semAcento = (s) => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  var calmo = matchMedia("(prefers-reduced-motion:reduce)").matches;
  var VERSAO = new URL(document.currentScript.src).search;
  async function carregar(nome) {
    const r = await fetch(`dados/${nome}.json${VERSAO}`);
    if (!r.ok) throw new Error("Não foi possível carregar os dados");
    return r.json();
  }

  // src/nucleo/contato.ts
  var PARTES = { fone: ["55", "81", "99953", "1516"], correio: ["edson.henriquetech", "outlook.com.br"] };
  var correio = () => PARTES.correio.join(String.fromCharCode(64));
  var fone = () => `(${PARTES.fone[1]}) ${PARTES.fone[2]}-${PARTES.fone[3]}`;
  var assunto = "o seu trabalho";
  var titulo = "Contato pelo site";
  var definirAssunto = (vaga) => {
    assunto = `a vaga de ${vaga}`;
    titulo = `Vaga de ${vaga}`;
  };
  var mensagem = () => `Olá, Henrique! Vi o seu site e gostaria de conversar sobre ${assunto}.`;
  function iniciarContato() {
    document.addEventListener("click", async (e) => {
      const b = e.target.closest("[data-contato]");
      if (!b) return;
      if (b.dataset.contato === "whatsapp")
        window.open(`https://wa.me/${PARTES.fone.join("")}?text=${encodeURIComponent(mensagem())}`, "_blank", "noopener");
      if (b.dataset.contato === "email")
        location.href = `mailto:${correio()}?subject=${encodeURIComponent(titulo)}&body=${encodeURIComponent(mensagem())}`;
      if (b.dataset.contato === "copiar") {
        const antes = b.textContent;
        try {
          await navigator.clipboard.writeText(correio());
          b.textContent = "E-mail copiado";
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

  // src/calculos/relevancia.ts
  function peso(marcas, focos) {
    return Math.max(0, ...marcas.map((m) => focos.includes(m) ? focos.length - focos.indexOf(m) : 0));
  }
  function escolherItens(itens, focos, limite) {
    return itens.map(([texto, marcas]) => ({ texto, valor: peso(marcas, focos) })).sort((a, b) => b.valor - a.valor).slice(0, limite).filter((item, i) => i === 0 || item.valor > 0).map((item) => item.texto);
  }
  function atribuicoes(itens, nomes) {
    return nomes.flatMap((nome) => itens.filter(([, marcas]) => marcas[0] === nome).map(([texto]) => texto));
  }

  // src/componentes/curriculo-graficos.ts
  var NS = "http://www.w3.org/2000/svg";
  function svg(tag, a, texto) {
    const e = document.createElementNS(NS, tag);
    Object.entries(a).forEach(([k, x]) => e.setAttribute(k, String(x)));
    if (texto) e.textContent = texto;
    return e;
  }
  function rosca(n, total) {
    const s = svg("svg", { viewBox: "0 0 220 220", role: "img", "aria-label": `${n} de ${total} formações` }), r = 84, volta = 2 * Math.PI * r, arco = svg("circle", {
      cx: 110,
      cy: 110,
      r,
      class: "arco",
      "stroke-dasharray": `${n / total * volta} ${volta}`,
      transform: "rotate(-90 110 110)"
    });
    arco.style.setProperty("--volta", String(volta));
    s.append(
      svg("circle", { cx: 110, cy: 110, r, class: "trilho" }),
      arco,
      svg("text", { x: 110, y: 118, class: "grande" }, String(n)),
      svg("text", { x: 110, y: 142, class: "meio" }, `de ${total}`)
    );
    return s;
  }
  function crescimento(anos) {
    const de = 2007, ate = 2026, L = 320, A = 200, x = (a) => 8 + (a - de) / (ate - de) * (L - 16), acum = Array.from({ length: ate - de + 1 }, (_, i) => anos.filter((a) => a <= de + i).length), teto = Math.max(1, acum[acum.length - 1]), y = (v) => A - 28 - v / teto * (A - 62);
    const s = svg("svg", {
      viewBox: `0 0 ${L} ${A}`,
      role: "img",
      "aria-label": `De ${acum[0]} formações em ${de} a ${teto} em ${ate}`
    }), pts = acum.map((v, i) => `${x(de + i)},${y(v)}`).join(" ");
    s.append(
      svg("polygon", { points: `${x(de)},${A - 28} ${pts} ${x(ate)},${A - 28}`, class: "area" }),
      svg("polyline", { points: pts, class: "linha", pathLength: 1 }),
      svg("circle", { cx: x(ate), cy: y(teto), r: 6, class: "ponta" }),
      svg("text", { x: x(ate) - 2, y: y(teto) - 13, class: "fim" }, String(teto)),
      svg("text", { x: 8, y: A - 8 }, String(de)),
      svg("text", { x: L - 8, y: A - 8, class: "fim" }, String(ate))
    );
    return s;
  }
  function linhaDoTempo(c, v) {
    const L = 320, de = 2008, ate = 2027, x = (a) => (a - de) / (ate - de) * L, s = svg("svg", { viewBox: `0 0 ${L} 230`, role: "img", "aria-label": "Linha do tempo das experiências" });
    [...c.experiencias].reverse().forEach((e, i) => {
      const y = 6 + i * 33, w = Math.max(9, x(e.fim) - x(e.inicio)), forte = e.itens.some(([, m]) => m.includes(v.focos[0])), letras = e.curto.length * 8 + 12, dentro = w > letras, direita = !dentro && x(e.inicio) < letras;
      const r = svg("rect", { x: x(e.inicio), y, width: w, height: 24, class: forte ? "forte" : "fraco" });
      r.style.setProperty("--i", String(i));
      s.append(
        r,
        svg(
          "text",
          {
            x: dentro ? x(e.inicio) + 7 : direita ? x(e.fim) + 6 : x(e.inicio) - 6,
            y: y + 17,
            class: dentro ? "dentro" + (forte ? " claro" : "") : direita ? "dentro" : "fim"
          },
          e.curto
        )
      );
    });
    s.append(svg("text", { x: 0, y: 224 }, "2008"), svg("text", { x: L, y: 224, class: "fim" }, "hoje"));
    return s;
  }

  // src/componentes/curriculo.ts
  function montarFolha(c, v) {
    const bloco = (titulo2, ...filhos) => {
      const s = el("section");
      s.append(el("h4", titulo2), ...filhos);
      return s;
    };
    const lista = (itens, classe = "") => {
      const u = el("ul", null, classe);
      itens.forEach((i) => {
        const li = el("li"), [, frente, resto] = i.match(/^([^:.]{3,34}): (.+)$/) ?? [];
        if (frente && !classe) li.append(el("b", `${frente}: `), resto);
        else li.textContent = i;
        u.append(li);
      });
      return u;
    };
    const topo = el("header");
    topo.append(
      el("h3", "Edson Henrique Ferreira da Silva"),
      el("p", v.cargo, "cargo"),
      el("p", "", "papel-contato"),
      el("p", v.resumo)
    );
    const forcas = el("dl");
    v.forcas.forEach(([t, d]) => {
      const x = el("div");
      x.append(el("dt", t), el("dd", d));
      forcas.append(x);
    });
    const exp = c.experiencias.map((e, i) => {
      const d = el("div", null, "emprego"), h = el("p");
      h.append(el("b", e.titulo), el("span", e.periodo));
      d.append(h, lista(i ? escolherItens(e.itens, v.focos, 2) : atribuicoes(e.itens, v.hoje)));
      return d;
    });
    const destaques = (v.destaques ?? []).map(([titulo2, itens]) => {
      const d = el("div", null, "emprego"), h = el("p");
      h.append(el("b", titulo2));
      d.append(h, lista(itens));
      return d;
    });
    const proj = v.projetos.map((id) => {
      const p = el("p");
      p.append(el("b", c.projetos[id][0].replace(/\.$/, "") + ". "), c.projetos[id][1]);
      return p;
    });
    return [
      topo,
      bloco("Por que me chamar", forcas),
      ...destaques.length ? [bloco("Projetos de dados", ...destaques)] : [],
      bloco("Experiência", ...exp),
      bloco(destaques.length ? "Outros projetos" : "Projetos", ...proj),
      bloco("Competências", lista(v.competencias, "colunas")),
      bloco("Formação", lista(c.formacao)),
      bloco("Certificações", lista(c.certificacoes))
    ];
  }
  async function iniciarCurriculo(dados) {
    const c = await carregar("curriculo"), folha = $("folha"), graficos = $("graficos");
    let atual = c.vagas[c.vagas.length - 1], rodada = 0;
    const quadro = (titulo3, g, nota) => {
      const f = el("figure");
      f.append(el("figcaption", titulo3), g, el("p", nota));
      return f;
    };
    const botoes = c.vagas.map((v) => {
      const b = el("button", v.nome);
      b.onclick = () => {
        definirAssunto(v.nome);
        escolher(v);
        if (innerWidth <= 900) $("mesa-curriculo").scrollIntoView({ behavior: calmo ? "auto" : "smooth" });
      };
      $("vagas").append(b);
      return b;
    });
    function escolher(v) {
      atual = v;
      const minha = ++rodada;
      botoes.forEach((b, i) => b.setAttribute("aria-pressed", String(c.vagas[i] === v)));
      $("frase").textContent = v.frase;
      const partes = montarFolha(c, v);
      partes.forEach((p, i) => p.style.setProperty("--i", String(i)));
      folha.replaceChildren(...partes);
      folha.scrollTop = 0;
      const cargo = folha.querySelector(".cargo");
      if (!calmo) {
        let n = 0;
        cargo.textContent = " ";
        const id = setInterval(() => {
          if (minha !== rodada) {
            clearInterval(id);
            return;
          }
          cargo.textContent = v.cargo.slice(0, ++n);
          if (n >= v.cargo.length) clearInterval(id);
        }, 32);
      }
      const meus = dados.filter((d) => v.areas.includes(d.area));
      const fortes = c.experiencias.filter((e) => e.itens.some(([, m]) => m.includes(v.focos[0]))).length;
      graficos.replaceChildren(
        quadro("Formações nas áreas desta vaga", rosca(meus.length, dados.length), v.areas.join(" · ")),
        quadro(
          "Como esse estudo cresceu",
          crescimento(meus.map((d) => d.ano).filter(Boolean)),
          "Total acumulado de certificados, ano a ano."
        ),
        quadro(
          "Onde já vivi isso",
          linhaDoTempo(c, v),
          `Em azul, ${fortes} de ${c.experiencias.length} experiências com o foco principal da vaga.`
        )
      );
    }
    const titulo2 = document.title;
    addEventListener("beforeprint", () => {
      folha.querySelector(".cargo").textContent = atual.cargo;
      folha.querySelector(".papel-contato").textContent = `Olinda, PE | ${fone()} | ${correio()} | linkedin.com/in/henriquesilvatech | 86henriquesilva.github.io`;
      document.title = `Curriculo Henrique Silva - ${atual.nome}`;
    });
    addEventListener("afterprint", () => {
      folha.querySelector(".papel-contato").textContent = "";
      document.title = titulo2;
    });
    $("pdf").onclick = () => print();
    $("link").onclick = async () => {
      const b = $("link"), u = `https://86henriquesilva.github.io/?vaga=${atual.id}#curriculo`;
      try {
        await navigator.clipboard.writeText(u);
        b.textContent = "Link copiado";
      } catch {
        b.textContent = u;
        return;
      }
      setTimeout(() => {
        b.textContent = "Copiar link desta vaga";
      }, 2200);
    };
    const pedida = c.vagas.find((v) => v.id === new URLSearchParams(location.search).get("vaga"));
    if (pedida) {
      atual = pedida;
      definirAssunto(pedida.nome);
    }
    escolher(atual);
    if (pedida) requestAnimationFrame(() => $("curriculo").scrollIntoView({ behavior: "auto" }));
    const io = new IntersectionObserver(
      (e) => {
        if (e.some((x) => x.isIntersecting)) {
          io.disconnect();
          escolher(atual);
        }
      },
      { threshold: 0.15 }
    );
    io.observe($("mesa-curriculo"));
  }

  // src/calculos/onda.ts
  var PAUSA = 0.4;
  var PARTE_LIGADA = 1 - 2 * Math.asin(PAUSA) / Math.PI;
  var PICO_DEGRAUS = Math.sqrt(0.5 / PARTE_LIGADA);

  // src/nucleo/energia.ts
  function iniciarNobreak() {
    const secao = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    if (secao) document.fonts.ready.then(() => secao.scrollIntoView());
    if ("serviceWorker" in navigator && /(github\.io|localhost)$/.test(location.hostname))
      navigator.serviceWorker.register("sw.js").catch(() => {
      });
    const aviso = document.createElement("p");
    aviso.className = "sem-rede";
    aviso.setAttribute("role", "status");
    document.body.append(aviso);
    addEventListener("offline", () => {
      aviso.textContent = "Sua internet caiu. O site continua funcionando.";
      aviso.classList.add("ver");
    });
    addEventListener("online", () => {
      aviso.textContent = "Sua internet voltou.";
      setTimeout(() => aviso.classList.remove("ver"), 2500);
    });
  }

  // src/componentes/graficos.ts
  var abrirEstudos = () => carregar("estudos");
  var br = (n, casas = 0) => n.toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas });

  // src/paginas/index.ts
  var NS2 = "http://www.w3.org/2000/svg";
  var no = (t, a, texto) => {
    const e = document.createElementNS(NS2, t);
    Object.entries(a).forEach(([k, v]) => e.setAttribute(k, String(v)));
    if (texto) e.textContent = texto;
    return e;
  };
  async function achado() {
    const { cancelamento } = await abrirEstudos(), l = cancelamento.tempo.linhas, s = $("curva"), L = 560, A = 330, x = (i) => 34 + i * (L - 78) / (l.length - 1), y = (v) => A - 52 - v / 55 * (A - 110);
    const pts = l.map((r, i) => `${x(i)},${y(+r[2])}`).join(" ");
    s.setAttribute("viewBox", `0 0 ${L} ${A}`);
    s.append(
      no("line", { x1: 0, x2: L, y1: A - 52, y2: A - 52, class: "eixo" }),
      no("polyline", { points: pts, pathLength: 1, class: calmo ? "fio" : "fio traca" })
    );
    l.forEach((r, i) => {
      s.append(
        no("circle", { cx: x(i), cy: y(+r[2]), r: 9 }),
        no("text", { x: x(i), y: y(+r[2]) - 22, class: "valor" }, `${br(+r[2])}%`),
        no("text", { x: x(i), y: A - 22, class: "rotulo" }, String(r[0]).slice(3))
      );
    });
  }
  function acervo(dados) {
    const busca = $("busca"), listar = () => {
      const q = semAcento(busca.value).split(/\s+/).filter(Boolean), r = dados.filter((d) => {
        const t = semAcento(`${d.titulo} ${d.instituicao} ${d.area} ${d.ano}`);
        return q.every((p) => t.includes(p));
      }).sort((a, b) => (b.horas ?? 0) - (a.horas ?? 0));
      $("lista").replaceChildren(
        ...r.slice(0, busca.value ? 40 : 6).map((d) => {
          const li = el("li");
          li.append(
            el("span", d.ano),
            el("b", d.titulo),
            el("span", d.instituicao),
            el("span", d.horas ? numero(d.horas) + " h" : "sem carga informada")
          );
          return li;
        })
      );
      $("conta").textContent = busca.value ? `${r.length} de ${dados.length} registros` : `As 6 maiores, de ${dados.length} registros`;
    };
    busca.oninput = listar;
    listar();
  }
  iniciarContato();
  iniciarNobreak();
  void achado();
  void carregar("certificados").then((d) => {
    acervo(d);
    return iniciarCurriculo(d);
  });
})();
