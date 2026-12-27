"use strict";
(() => {
  // src/calculos/margem.ts
  var CAUSAS = ["mix", "preco", "desconto", "custo"];
  var SEM_MUDANCA = { mix: 0, preco: 0, desconto: 0, custo: 0 };
  var VENDA = 1e5;
  var PAO = { parte: 0.5, custo: 0.45 };
  var BOLO = { custo: 0.75 };
  function resultado(c) {
    const partePao = PAO.parte - c.mix / 100;
    const custoMedio = partePao * PAO.custo + (1 - partePao) * BOLO.custo;
    const receita = VENDA * (1 + c.preco / 100) * (1 - c.desconto / 100);
    const custos = VENDA * custoMedio * (1 + c.custo / 100);
    const lucro = receita - custos;
    return { receita, custos, lucro, margem: lucro / receita };
  }
  function ordens(itens) {
    if (itens.length < 2) return [itens];
    return itens.flatMap(
      (item, i) => ordens([...itens.slice(0, i), ...itens.slice(i + 1)]).map((resto) => [item, ...resto])
    );
  }
  var TODAS_AS_ORDENS = ordens(CAUSAS);
  function efeitos(c) {
    const soma = { ...SEM_MUDANCA };
    for (const ordem of TODAS_AS_ORDENS) {
      const parcial = { ...SEM_MUDANCA };
      let antes = resultado(parcial).lucro;
      for (const causa of ordem) {
        parcial[causa] = c[causa];
        const depois = resultado(parcial).lucro;
        soma[causa] += (depois - antes) / TODAS_AS_ORDENS.length;
        antes = depois;
      }
    }
    return soma;
  }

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

  // src/paginas/caso-margem.ts
  var REAL = { mix: 15, preco: 6, desconto: 5, custo: 8 };
  var NOMES = {
    mix: "Clientes trocaram pão por bolo",
    preco: "Reajuste de preço",
    desconto: "Descontos dados",
    custo: "Alta dos ingredientes"
  };
  var reais = (v) => "R$ " + br(Math.abs(v));
  var sinal = (v) => (Math.round(v) < 0 ? "−" : "+") + reais(v);
  var pct = (v) => br(v * 100, 1) + "%";
  function tabela(c) {
    const a = resultado(SEM_MUDANCA), r = resultado(REAL), x = resultado(c), linha = (nome, f) => {
      const tr = el("tr");
      tr.append(el("th", nome), el("td", f(a)), el("td", f(r)), el("td", f(x), "meu"));
      return tr;
    };
    $("dre").replaceChildren(
      linha("Receita", (o) => reais(o.receita)),
      linha("Custos", (o) => reais(o.custos)),
      linha("Lucro bruto", (o) => reais(o.lucro)),
      linha("Margem", (o) => pct(o.margem)),
      linha(
        "Lucro em relação a antes",
        (o) => (o.lucro >= a.lucro ? "+" : "−") + br(Math.abs(o.lucro / a.lucro - 1) * 100, 1) + "%"
      )
    );
  }
  function decompor(alvo, c) {
    const e = efeitos(c), teto = Math.max(1, ...CAUSAS.map((k) => Math.abs(e[k]))), u = el("ul", null, "efeitos");
    [...CAUSAS].sort((a, b) => e[a] - e[b]).forEach((k) => {
      const li = el("li"), i = el("i");
      i.className = e[k] < 0 ? "neg" : "pos";
      i.style.setProperty("--v", String(Math.abs(e[k]) / teto));
      li.append(el("span", NOMES[k]), i, el("b", Math.abs(e[k]) < 0.5 ? "R$ 0" : sinal(e[k])));
      u.append(li);
    });
    alvo.replaceChildren(u);
    return e;
  }
  iniciarContato();
  iniciarNobreak();
  decompor($("g-real"), REAL);
  var total = resultado(REAL).lucro - resultado(SEM_MUDANCA).lucro;
  $("total-real").textContent = `Soma dos efeitos: ${sinal(total)}, igual à queda total do lucro.`;
  var campos = Object.fromEntries(CAUSAS.map((k) => [k, $("c-" + k)]));
  var ver = () => {
    const c = Object.fromEntries(CAUSAS.map((k) => [k, +campos[k].value]));
    CAUSAS.forEach((k) => {
      $("v-" + k).textContent = k === "mix" ? `${c[k]} pontos` : `${c[k]}%`;
    });
    tabela(c);
    decompor($("g-cenario"), c);
    const d = resultado(c).lucro - resultado(REAL).lucro;
    $("m-cenario").textContent = Math.abs(d) < 1 ? "Este é o que aconteceu. Mude os controles para montar outro cenário." : `Neste cenário, a padaria lucraria ${reais(d)} a ${d > 0 ? "mais" : "menos"} por mês do que lucrou.`;
  };
  CAUSAS.forEach((k) => {
    campos[k].oninput = ver;
  });
  document.querySelectorAll("[data-cenario]").forEach((b) => {
    b.onclick = () => {
      const n = JSON.parse(b.dataset.cenario);
      CAUSAS.forEach((k) => {
        campos[k].value = String({ ...REAL, ...n }[k]);
      });
      ver();
    };
  });
  ver();
})();
