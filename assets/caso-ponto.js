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

  // src/paginas/caso-ponto.ts
  var VITRINE = ["Davi 4", "Ana 5", "Lia 9", "Otávio 8", "Tiago 22", "Rui 16"];
  function iniciarInvestigacao({ relogios, pendencias }) {
    const lista = $("relogios"), veredito = $("veredito"), chave = (a) => `${a.pessoa} ${a.dia}`, casos = VITRINE.map((v) => pendencias.find((a) => chave(a) === v));
    let busca = 0;
    const linhas = relogios.map((nome) => {
      const li = el("li"), situacao = el("span", "aguardando");
      li.append(el("b", nome), situacao);
      lista.append(li);
      return { nome, li, situacao };
    });
    const concluir = (a) => {
      veredito.textContent = a.relogio ? `${a.pessoa} bateu o ponto às ${a.hora}. A marcação se perdeu a caminho da folha.` : `Nenhum relógio guardou essa marcação. Vale conversar com ${a.pessoa} antes de concluir.`;
    };
    const procurar = (a) => {
      const esta = ++busca;
      veredito.textContent = `Procurando a ${a.tipo.toLowerCase()} de ${a.pessoa} no dia ${a.dia}...`;
      linhas.forEach((l) => {
        l.li.className = "";
        l.situacao.textContent = "aguardando";
      });
      const passo = (i) => {
        if (esta !== busca) return;
        if (i === linhas.length) return concluir(a);
        const achou = linhas[i].nome === a.relogio;
        linhas[i].li.className = achou ? "achou" : "vazio";
        linhas[i].situacao.textContent = achou ? `${a.tipo} às ${a.hora}` : "nada aqui";
        setTimeout(() => passo(i + 1), calmo ? 0 : 380);
      };
      setTimeout(() => passo(0), calmo ? 0 : 300);
    };
    const botoes = casos.map((a) => {
      const b = el("button", `${a.pessoa}, dia ${a.dia}`);
      b.setAttribute("aria-pressed", "false");
      b.onclick = () => {
        botoes.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        procurar(a);
      };
      $("ausencias").append(b);
      return b;
    });
    veredito.textContent = "Escolha uma ausência para começar.";
  }
  iniciarContato();
  iniciarNobreak();
  void carregar("ponto").then((dados) => {
    const { situacao, relogios, troca } = dados.consultas;
    iniciarInvestigacao(dados);
    barras(
      $("g-situacao"),
      situacao.linhas.map((l, i) => ({ nome: String(l[0]), valor: +l[1], texto: br(+l[1]), forte: i === 0 }))
    );
    barras(
      $("g-relogios"),
      relogios.linhas.map((l, i) => ({
        nome: String(l[0]),
        nota: `${l[2]} de ${l[1]} marcações`,
        valor: +l[3],
        texto: br(+l[3], 1) + "%",
        forte: i === 0
      }))
    );
    mostrarSql($("s-situacao"), situacao);
    mostrarSql($("s-relogios"), relogios);
    mostrarSql($("s-troca"), troca);
  });
})();
