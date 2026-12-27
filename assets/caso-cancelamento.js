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

  // src/componentes/modelo.ts
  var NS = "http://www.w3.org/2000/svg";
  var no = (t, a, texto) => {
    const e = document.createElementNS(NS, t);
    Object.entries(a).forEach(([k, v]) => e.setAttribute(k, String(v)));
    if (texto) e.textContent = texto;
    return e;
  };
  async function iniciarModelo() {
    const m = await carregar("modelo"), regua = $("corte"), svg = $("roc"), X = (v) => 40 + v * 250, Y = (v) => 270 - v * 250, pct = (v) => br(v * 100, 1) + "%";
    $("m-treino").textContent = `${br(m.treino)} (${br(m.treino_sim)} cancelaram)`;
    $("m-teste").textContent = `${br(m.teste)} (${br(m.teste_sim)} cancelaram)`;
    $("m-auc").textContent = br(m.auc, 2);
    $("m-ingenuo").textContent = pct(1 - m.teste_sim / m.teste);
    svg.append(
      no("path", { d: `M${X(0)} ${Y(1)}V${Y(0)}H${X(1)}`, class: "eixo" }),
      no("path", { d: `M${X(0)} ${Y(0)}L${X(1)} ${Y(1)}`, class: "sorte" }),
      no("path", { d: "M" + m.roc.map(([a, b]) => `${X(a)} ${Y(b)}`).join("L"), class: "curva" }),
      no("text", { x: X(0.5), y: 300 }, "Alarmes falsos"),
      no("text", { x: -Y(0.5), y: 24, transform: "rotate(-90)" }, "Encontrados")
    );
    const ponto = no("circle", { r: 9 });
    svg.append(ponto);
    regua.max = String(m.cortes.length - 1);
    const ver = () => {
      const [c, vn, fp, fn, vp] = m.cortes[+regua.value], prec = vp / (vp + fp), rec = vp / (vp + fn), txt = (id, t) => {
        $(id).textContent = t;
      };
      regua.setAttribute("aria-valuetext", `Risco de ${br(c * 100)}%`);
      txt("corte-v", `${br(c * 100)}%`);
      txt("vn", br(vn));
      txt("fp", br(fp));
      txt("fn", br(fn));
      txt("vp", br(vp));
      txt("acu", pct((vn + vp) / m.teste));
      txt("pre", pct(prec));
      txt("rec", pct(rec));
      txt("f1", br(2 * prec * rec / (prec + rec), 2));
      ponto.setAttribute("cx", String(X(fp / (fp + vn))));
      ponto.setAttribute("cy", String(Y(rec)));
      txt(
        "m-leitura",
        `A equipe liga para ${br(vp + fp)} pessoas. Encontra ${br(vp)} das ${br(m.teste_sim)} que iam cancelar, deixa ${br(fn)} escaparem e gasta ${br(fp)} ligações com quem ia ficar.`
      );
    };
    regua.oninput = ver;
    regua.value = "8";
    ver();
  }

  // src/paginas/caso-cancelamento.ts
  var TEMPOS = ["até 6 meses", "7 a 12", "13 a 24", "25 a 48", "mais de 48"];
  var FILTROS = [
    ["Contrato", 0],
    ["Internet", 1],
    ["Pagamento", 2],
    ["Suporte técnico", 3]
  ];
  var MINIMO = 30;
  function explorar(cubo) {
    const escolhas = [null, null, null, null], media = cubo.reduce((s, l) => s + l[6], 0) / cubo.reduce((s, l) => s + l[5], 0) * 100;
    FILTROS.forEach(([nome, i]) => {
      const r = el("label", nome), s = el("select");
      s.append(new Option("Todos", ""));
      [...new Set(cubo.map((l) => l[i]))].forEach((v) => s.append(new Option(v, v)));
      s.onchange = () => {
        escolhas[i] = s.value || null;
        ver();
      };
      r.append(s);
      $("filtros").append(r);
    });
    $("limpar").onclick = () => {
      escolhas.fill(null);
      document.querySelectorAll("#filtros select").forEach((s) => {
        s.value = "";
      });
      ver();
    };
    const ver = () => {
      const l = cubo.filter((c) => escolhas.every((e, i) => !e || c[i] === e)), soma = (k, f = l) => f.reduce((s, c) => s + c[k], 0), n = soma(5), taxa = n ? soma(6) / n * 100 : 0;
      $("e-clientes").textContent = br(n);
      $("e-taxa").textContent = n ? br(taxa, 1) + "%" : "sem dados";
      $("e-dif").textContent = n ? (taxa >= media ? "+" : "") + br(taxa - media, 1) : "0";
      barras(
        $("e-tempo"),
        TEMPOS.map((nome, t) => {
          const f = l.filter((c) => c[4] === t), q = soma(5, f), v = q ? soma(6, f) / q * 100 : 0;
          return {
            nome,
            valor: v,
            texto: q ? br(v, 1) + "%" : "sem clientes",
            nota: `${br(q)} clientes${q && q < MINIMO ? ", amostra pequena" : ""}`,
            forte: q >= MINIMO
          };
        }),
        80
      );
      $("e-leitura").textContent = !n ? "Nenhum cliente reúne essas escolhas." : n < MINIMO ? "Poucos clientes neste recorte. Eu não decidiria nada com ele." : taxa > media * 1.3 ? `Este grupo cancela ${br(taxa / media, 1)} vezes a média. Vale agir aqui.` : taxa < media * 0.7 ? "Este grupo cancela bem menos que a média. Serve para entender o que segura o cliente." : "Este grupo cancela perto da média. O recorte ajuda pouco a decidir.";
    };
    ver();
  }
  iniciarContato();
  iniciarNobreak();
  void iniciarModelo();
  void abrirEstudos().then(({ cancelamento: c, cubo }) => {
    barras(
      $("g-contrato"),
      c.contrato.linhas.map((l, i) => ({
        nome: String(l[0]),
        nota: `${br(+l[1])} clientes`,
        valor: +l[2],
        texto: br(+l[2], 1) + "%",
        forte: !i
      }))
    );
    mostrarSql($("s-contrato"), c.contrato);
    const t = $("g-controle");
    c.controle.linhas.forEach((l) => {
      const tr = el("tr");
      tr.append(
        el("th", String(l[0])),
        el("td", br(+l[1], 1) + "%", "alto"),
        el("td", br(+l[2], 1) + "%"),
        el("td", br(+l[3]))
      );
      t.append(tr);
    });
    mostrarSql($("s-controle"), c.controle);
    barras(
      $("g-alvo"),
      c.alvo.linhas.map((l, i) => ({
        nome: `${l[0]} ${l[0] === 1 ? "sinal" : "sinais"}`,
        nota: `${br(+l[3])} ainda são clientes`,
        valor: +l[2],
        texto: br(+l[2], 1) + "%",
        forte: !i
      }))
    );
    mostrarSql($("s-alvo"), c.alvo);
    explorar(cubo);
  });
})();
