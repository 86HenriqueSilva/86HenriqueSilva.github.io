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
  var semAcento = (s) => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  var calmo = matchMedia("(prefers-reduced-motion:reduce)").matches;
  var VERSAO = new URL(document.currentScript.src).search;
  async function carregar(nome) {
    const r = await fetch(`dados/${nome}.json${VERSAO}`);
    if (!r.ok) throw new Error("Não foi possível carregar os dados");
    return r.json();
  }
  function animar(alvo, quadro) {
    let ativo = false, antes = 0;
    const passo = (t) => {
      if (!ativo) return;
      quadro(Math.min(0.05, (t - antes) / 1e3), t / 1e3);
      antes = t;
      requestAnimationFrame(passo);
    };
    new IntersectionObserver((v) => {
      const ver = v[v.length - 1].isIntersecting;
      if (ver && !ativo) {
        ativo = true;
        antes = performance.now();
        requestAnimationFrame(passo);
      }
      ativo = ver;
    }).observe(alvo);
  }
  function ajustar(c) {
    const d = Math.min(2, devicePixelRatio || 1), l = c.clientWidth, a = c.clientHeight, g = c.getContext("2d");
    c.width = l * d;
    c.height = a * d;
    g.setTransform(d, 0, 0, d, 0, 0);
    return [g, l, a];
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

  // src/componentes/impressao.ts
  function iniciarImpressao() {
    const c = $("rede"), botao = $("desligar"), aviso = $("aviso");
    let [g, l, h] = ajustar(c), estado = "normal", espera = 0, proxima = 0, fila = 0, impressas = 0, folhas2 = [];
    new ResizeObserver(() => {
      [g, l, h] = ajustar(c);
    }).observe(c);
    const mudar = (e, texto) => {
      estado = e;
      aviso.textContent = texto;
      botao.disabled = e === "parado";
      botao.textContent = e === "replica" ? "Religar o principal" : "Desligar o principal";
    };
    botao.onclick = () => {
      if (estado === "normal") {
        mudar("parado", "Principal fora do ar. As folhas esperam na fila.");
        espera = 2.6;
        folhas2 = folhas2.filter((f) => {
          if (f.t < 0.62) {
            fila++;
            return false;
          }
          return true;
        });
      } else mudar("normal", "Principal de volta. Tudo normal.");
    };
    const caixa = (x, y, w, a, cor) => {
      g.fillStyle = cor;
      g.beginPath();
      g.roundRect(x, y, w, a, 6);
      g.fill();
    };
    const servidor = (x, y, nome, ligado, ativo, t) => {
      const w = Math.min(150, l * 0.27), a = 78;
      caixa(x - w / 2, y - a / 2 + 6, w, a, "rgba(0,0,0,.3)");
      caixa(x - w / 2, y - a / 2, w, a, ligado ? "#24439b" : "#26304f");
      for (let k = 0; k < 2; k++) {
        caixa(x - w / 2 + 8, y - a / 2 + 9 + k * 20, w - 16, 14, "#0a1740");
        for (let j = 0; j < 3; j++) {
          g.fillStyle = !ligado ? "#4a5474" : ativo && Math.sin(t * 9 + j * 2 + k * 3) > 0 ? "#a4f277" : "#3f7f5a";
          g.beginPath();
          g.arc(x - w / 2 + 18 + j * 11, y - a / 2 + 16 + k * 20, 3, 0, 7);
          g.fill();
        }
      }
      g.fillStyle = ligado ? "#fff" : "#a3acc9";
      g.font = "700 14px Schibsted,Arial";
      g.textAlign = "center";
      g.fillText(nome, x, y + a / 2 - 11);
    };
    animar(c, (dt, t) => {
      const x0 = l * 0.1, xs = l * 0.48, x1 = l * 0.87, meio = h / 2, ys = [h * 0.25, h * 0.75];
      if (estado === "parado" && (espera -= dt) <= 0)
        mudar("replica", "A réplica assumiu o endereço. A fila voltou a andar.");
      if ((proxima -= dt) <= 0) {
        proxima = fila && estado !== "parado" ? 0.16 : 0.55;
        if (estado === "parado") fila++;
        else {
          if (fila) fila--;
          folhas2.push({ t: 0, via: estado === "replica" ? 1 : 0, y: Math.random() * 10 - 5 });
        }
      }
      g.clearRect(0, 0, l, h);
      [0, 1].forEach((v) => {
        const ativo = v === 0 && estado === "normal" || v === 1 && estado === "replica";
        g.strokeStyle = ativo ? "#ffcb0c" : "#33467f";
        g.lineWidth = ativo ? 3 : 2;
        g.setLineDash(ativo ? [] : [5, 7]);
        g.beginPath();
        g.moveTo(x0, meio);
        g.bezierCurveTo(l * 0.26, meio, l * 0.26, ys[v], xs, ys[v]);
        g.bezierCurveTo(l * 0.7, ys[v], l * 0.7, meio, x1, meio);
        g.stroke();
      });
      g.setLineDash([]);
      folhas2 = folhas2.filter((f) => {
        f.t += dt * 0.55;
        if (f.t >= 1) {
          impressas++;
          return false;
        }
        const ida = f.t < 0.5, u = ida ? f.t * 2 : f.t * 2 - 1, s = u * u * (3 - 2 * u), x = ida ? x0 + (xs - x0) * u : xs + (x1 - xs) * u, y = ida ? meio + (ys[f.via] - meio) * s : ys[f.via] + (meio - ys[f.via]) * s;
        g.fillStyle = "#fff";
        g.fillRect(x - 8, y - 11 + f.y * 0.4, 16, 21);
        g.fillStyle = "#8ea2dc";
        for (let k = 0; k < 3; k++) g.fillRect(x - 5, y - 6 + k * 5 + f.y * 0.4, 10, 2);
        return true;
      });
      servidor(xs, ys[0], "Principal", estado === "normal", estado === "normal", t);
      servidor(xs, ys[1], "Réplica", true, estado === "replica", t);
      for (let k = 0; k < Math.min(fila, 9); k++) {
        g.fillStyle = k % 2 ? "#dfe6ff" : "#fff";
        g.fillRect(x0 - 10 + k, meio - 14 - k * 5, 20, 24);
      }
      g.fillStyle = "#ffcb0c";
      g.beginPath();
      g.arc(x0, meio, 9, 0, 7);
      g.fill();
      caixa(x1 - 30, meio - 18, 60, 38, "#dfe6ff");
      caixa(x1 - 20, meio - 34, 40, 18, "#fff");
      caixa(x1 - 22, meio + 8, 44, 6, "#24439b");
      g.fillStyle = "#fff";
      g.font = "400 14px Schibsted,Arial";
      g.textAlign = "center";
      g.fillText(fila ? `Fila: ${fila}` : "Setores", x0, meio + 32);
      g.fillText("Impressora", x1, meio + 42);
      $("paginas").textContent = String(impressas);
    });
  }

  // src/paginas/nvcups.ts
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
      g.font = "14px Schibsted,Arial";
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
        g.fillStyle = i === foco ? "#ffcb0c" : "#2f6bff";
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
        g.font = "700 16px Schibsted,Arial";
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
      tr.append(
        el("td", p.setor),
        el("td", `${p.andar}º`),
        n,
        el("td", `${p.toner}%`, p.toner < 20 ? "baixo" : ""),
        el("td")
      );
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
      return d.registros.filter(
        (r) => !t || so(r.codigo).includes(t) || so(r.usuario).includes(t) || so(porId[r.impressora].setor).includes(t)
      );
    };
    const listar = () => {
      const r = achar();
      $("t-reg").replaceChildren(
        ...r.slice(0, busca.value ? 20 : 8).map((x) => {
          const tr = el("tr");
          tr.append(
            el("td", x.codigo, "cod"),
            el("td", x.quando),
            el("td", x.usuario),
            el("td", porId[x.impressora].setor),
            el("td", x.origem),
            el("td", x.paginas, "n")
          );
          return tr;
        })
      );
      $("achou").textContent = busca.value ? r.length ? `${r.length} ${r.length > 1 ? "impressões encontradas" : "impressão encontrada"}.` : "Nenhuma impressão com esse código." : `Mostrando as 8 mais recentes de ${d.registros.length}. Experimente o código ${d.registros[20].codigo}.`;
    };
    busca.oninput = listar;
    $("csv").onclick = () => {
      const csv = [
        "codigo;quando;usuario;setor;origem;paginas",
        ...achar().map((r) => [r.codigo, r.quando, r.usuario, porId[r.impressora].setor, r.origem, r.paginas].join(";"))
      ].join("\n"), a = el("a");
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
  iniciarNobreak();
  iniciarImpressao();
})();
