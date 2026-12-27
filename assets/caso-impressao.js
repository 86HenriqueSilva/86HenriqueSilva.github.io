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
  var assunto = "o seu trabalho";
  var titulo = "Contato pelo site";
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
  function barras(alvo, itens, teto = Math.max(...itens.map((i) => i.valor))) {
    let lista = alvo.querySelector("ul");
    if (!lista || lista.children.length !== itens.length) {
      lista = el("ul", null, "barras-h");
      itens.forEach(() => {
        const li = el("li");
        li.append(el("span"), el("i"), el("b"));
        lista.append(li);
      });
      alvo.replaceChildren(lista);
    }
    itens.forEach((d, k) => {
      const [nome, barra, valor2] = [...lista.children[k].children];
      nome.textContent = d.nome;
      if (d.nota) nome.append(el("small", d.nota));
      valor2.textContent = d.texto;
      barra.className = d.forte === false ? "fraca" : "";
      barra.style.setProperty("--v", String(teto ? d.valor / teto : 0));
    });
  }
  function mostrarSql(alvo, c) {
    const d = el("details", null, "sql"), cod = el("code", c.sql), pre = el("pre");
    pre.tabIndex = 0;
    pre.append(cod);
    d.append(el("summary", "Ver o SQL desta análise"), pre);
    alvo.append(d);
  }

  // src/paginas/caso-impressao.ts
  iniciarContato();
  iniciarNobreak();
  void abrirEstudos().then(({ impressao: c }) => {
    const fila = c.prioridade.linhas.map((l) => [String(l[0]), +l[1]]), falta = new Set(fila.map((f) => f[0])), hoje = +c.economia.linhas[0][1], total = fila.reduce((s, f) => s + f[1], 0), ligados = /* @__PURE__ */ new Set();
    barras(
      $("g-setores"),
      c.setores.linhas.map((l) => ({
        nome: String(l[0]),
        nota: falta.has(String(l[0])) ? "só frente" : "já usa frente e verso",
        valor: +l[1],
        texto: br(+l[1]),
        forte: falta.has(String(l[0]))
      }))
    );
    mostrarSql($("s-setores"), c.setores);
    mostrarSql($("s-prioridade"), c.prioridade);
    const ver = () => {
      const g = fila.filter((f) => ligados.has(f[0])).reduce((s, f) => s + f[1], 0);
      $("p-folhas").textContent = br(hoje - g);
      $("p-ganho").textContent = br(g);
      $("p-parte").textContent = br(g / total * 100) + "%";
      barras(
        $("g-plano"),
        fila.map(([nome, v]) => ({ nome, valor: v, texto: br(v), forte: ligados.has(nome) }))
      );
      $("p-leitura").textContent = !ligados.size ? "Escolha por onde começar." : ligados.size === fila.length ? "Plano completo. As duas últimas mudanças renderam bem menos que as duas primeiras." : g / total > 0.65 && ligados.size <= 2 ? `Com ${ligados.size} mudanças você já captura ${br(g / total * 100)}% da economia possível.` : `Você capturou ${br(g / total * 100)}% da economia possível com ${ligados.size} ${ligados.size > 1 ? "mudanças" : "mudança"}.`;
    };
    fila.map((f) => f[0]).sort().forEach((nome) => {
      const b = el("button", nome);
      b.setAttribute("aria-pressed", "false");
      b.onclick = () => {
        ligados.has(nome) ? ligados.delete(nome) : ligados.add(nome);
        b.setAttribute("aria-pressed", String(ligados.has(nome)));
        ver();
      };
      $("escolhas").append(b);
    });
    ver();
    barras(
      $("g-semana"),
      c.semana.linhas.map((l) => ({
        nome: ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"][+l[0] - 1],
        valor: +l[1],
        texto: br(+l[1]),
        forte: +l[0] > 5
      }))
    );
    mostrarSql($("s-semana"), c.semana);
  });
})();
