"use strict";
(() => {
  // src/base.ts
  var $ = (id) => document.getElementById(id);
  function el(tag, texto, classe) {
    const e = document.createElement(tag);
    if (texto != null) e.textContent = String(texto);
    if (classe) e.className = classe;
    return e;
  }
  var semAcento = (s) => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  var calmo = matchMedia("(prefers-reduced-motion:reduce)").matches;
  async function carregar(nome) {
    const r = await fetch(`dados/${nome}.json?v=20261226d`);
    if (!r.ok) throw new Error("Não foi possível carregar os dados");
    return r.json();
  }
  function ajustar(c) {
    const d = Math.min(2, devicePixelRatio || 1), l = c.clientWidth, a = c.clientHeight, g = c.getContext("2d");
    c.width = l * d;
    c.height = a * d;
    g.setTransform(d, 0, 0, d, 0, 0);
    return [g, l, a];
  }

  // src/contato.ts
  var PARTES = { fone: ["55", "81", "99953", "1516"], correio: ["edson.henriquetech", "outlook.com.br"] };
  var correio = () => PARTES.correio.join(String.fromCharCode(64));
  var assunto = "o seu trabalho";
  var titulo = "Contato pelo site";
  var mensagem = () => `Olá, Henrique! Vi o seu site e gostaria de conversar sobre ${assunto}.`;
  function iniciarContato() {
    document.addEventListener("click", async (e) => {
      const b = e.target.closest("[data-contato]");
      if (!b) return;
      if (b.dataset.contato === "whatsapp") window.open(`https://wa.me/${PARTES.fone.join("")}?text=${encodeURIComponent(mensagem())}`, "_blank", "noopener");
      if (b.dataset.contato === "email") location.href = `mailto:${correio()}?subject=${encodeURIComponent(titulo)}&body=${encodeURIComponent(mensagem())}`;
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

  // src/projetos/nvcups.ts
  var inteiro = (n) => Math.round(n).toLocaleString("pt-BR");
  var soma = (v) => v.reduce((a, b) => a + b, 0);
  var folhas = (paginas, duplex) => duplex ? Math.ceil(paginas / 2) : paginas;
  async function iniciar() {
    const d = await carregar("nvcups"), porId = Object.fromEntries(d.impressoras.map((i) => [i.id, i]));
    let periodo = 30, foco = -1;
    const recorte = (id) => d.paginas[id].slice(-periodo);
    const c = $("g-dias");
    let [g, l, h] = ajustar(c);
    const grafico = () => {
      const v = d.dias.slice(-periodo).map((_, i) => soma(d.impressoras.map((p) => recorte(p.id)[i]))), teto = Math.max(...v), e = 48, w = (l - e) / v.length, tinta = getComputedStyle(document.body).color, y = (n) => h - 26 - n / teto * (h - 60);
      g.clearRect(0, 0, l, h);
      g.font = "14px Archivo,Arial";
      g.fillStyle = tinta;
      g.textAlign = "right";
      [0, 1e3, 2e3].forEach((n) => {
        if (n > teto) return;
        g.globalAlpha = 0.85;
        g.fillText(inteiro(n), e - 8, y(n) + 5);
        g.globalAlpha = 0.18;
        g.fillRect(e, y(n), l - e, 1);
      });
      g.globalAlpha = 1;
      v.forEach((n, i) => {
        g.fillStyle = i === foco ? "#ffcc29" : "#2f6bff";
        g.fillRect(e + i * w, y(n), Math.max(1, w - Math.min(3, w * 0.25)), h - 26 - y(n));
      });
      const data = (i) => d.dias.slice(-periodo)[i].split("-").reverse().slice(0, 2).join("/");
      g.fillStyle = tinta;
      g.textAlign = "left";
      g.fillText(data(0), e, h - 6);
      g.textAlign = "right";
      g.fillText(data(v.length - 1), l, h - 6);
      if (foco >= 0) {
        g.textAlign = "left";
        g.font = "700 16px Archivo,Arial";
        g.fillText(`${data(foco)}: ${inteiro(v[foco])} páginas`, e, 16);
      }
    };
    const linhas = d.impressoras.map((p) => {
      const tr = el("tr"), n = el("td", "", "n"), b = el("button", null, "chave");
      b.setAttribute("role", "switch");
      b.setAttribute("aria-label", `Frente e verso em ${p.setor}`);
      b.onclick = () => {
        p.duplex = !p.duplex;
        atualizar();
      };
      tr.append(el("td", p.setor), el("td", `${p.andar}º`), n, el("td", `${p.toner}%`, p.toner < 20 ? "baixo" : ""), el("td"));
      tr.lastElementChild.append(b);
      $("t-imp").append(tr);
      return { p, n, b };
    });
    function atualizar() {
      let paginas = 0, papel = 0;
      linhas.forEach(({ p, n, b }) => {
        const t = soma(recorte(p.id));
        paginas += t;
        papel += folhas(t, p.duplex);
        n.textContent = inteiro(t);
        b.setAttribute("aria-checked", String(p.duplex));
      });
      $("k-paginas").textContent = inteiro(paginas);
      $("k-folhas").textContent = inteiro(papel);
      $("k-resmas").textContent = (papel / 500).toLocaleString("pt-BR", { maximumFractionDigits: 1 });
      $("k-poupadas").textContent = inteiro(paginas - papel);
      $("todas").textContent = d.impressoras.every((p) => p.duplex) ? "Desligar em todas" : "Ligar em todas";
      grafico();
    }
    $("todas").onclick = () => {
      const ligar = !d.impressoras.every((p) => p.duplex);
      d.impressoras.forEach((p) => {
        p.duplex = ligar;
      });
      atualizar();
    };
    const botoes = [...document.querySelectorAll("#periodo button")];
    botoes.forEach((b) => {
      b.onclick = () => {
        periodo = +b.dataset.d;
        foco = -1;
        botoes.forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
        atualizar();
      };
    });
    const apontar = (e) => {
      const x = e.clientX - c.getBoundingClientRect().left - 48;
      foco = x < 0 ? -1 : Math.min(periodo - 1, Math.floor(x / (l - 48) * periodo));
      grafico();
    };
    c.onpointermove = apontar;
    c.onpointerdown = apontar;
    c.onpointerleave = () => {
      foco = -1;
      grafico();
    };
    const calor = $("calor");
    ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"].forEach((dia, s) => {
      calor.append(el("span", dia));
      d.calor[s].forEach((v, hora) => {
        const i = calor.appendChild(el("i"));
        i.style.setProperty("--v", v * 100 + "%");
        i.title = `${dia}, ${hora}h`;
      });
    });
    calor.append(el("span"));
    ["0h", "6h", "12h", "18h"].forEach((t) => calor.append(el("em", t)));
    const busca = $("codigo"), so = (s) => semAcento(s).replace(/[^a-z0-9]/g, "");
    const achar = () => {
      const t = so(busca.value.replace(/^\s*c[oó]d\.?\s/i, ""));
      return d.registros.filter((r) => !t || so(r.codigo).includes(t) || so(r.usuario).includes(t) || so(porId[r.impressora].setor).includes(t));
    };
    const listar = () => {
      const r = achar();
      $("t-reg").replaceChildren(...r.slice(0, busca.value ? 20 : 8).map((x) => {
        const tr = el("tr");
        tr.append(el("td", x.codigo, "cod"), el("td", x.quando), el("td", x.usuario), el("td", porId[x.impressora].setor), el("td", x.origem), el("td", x.paginas, "n"));
        return tr;
      }));
      $("achou").textContent = busca.value ? r.length ? `${r.length} ${r.length > 1 ? "impressões encontradas" : "impressão encontrada"}.` : "Nenhuma impressão com esse código." : `Mostrando as 8 mais recentes de ${d.registros.length}. Experimente o código ${d.registros[20].codigo}.`;
    };
    busca.oninput = listar;
    $("csv").onclick = () => {
      const csv = ["codigo;quando;usuario;setor;origem;paginas", ...achar().map((r) => [r.codigo, r.quando, r.usuario, porId[r.impressora].setor, r.origem, r.paginas].join(";"))].join("\n"), a = el("a");
      a.href = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv" }));
      a.download = "nvcups-demonstracao.csv";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1e3);
    };
    new ResizeObserver(() => {
      [g, l, h] = ajustar(c);
      grafico();
    }).observe(c);
    matchMedia("(prefers-color-scheme:dark)").onchange = grafico;
    atualizar();
    listar();
  }
  iniciar().catch(() => {
    $("achou").textContent = "Não foi possível carregar os dados do painel. Recarregue a página.";
  });
  iniciarContato();
})();
