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
  var numero = (n) => n.toLocaleString("pt-BR", { maximumFractionDigits: 1 });
  var semAcento = (s) => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  var calmo = matchMedia("(prefers-reduced-motion:reduce)").matches;
  var AREAS = {
    "Dados e IA": "#ffcc29",
    "Desenvolvimento de software": "#ffffff",
    "Cloud e DevOps": "#ff7b63",
    "Linux, redes e infraestrutura": "#6fe3ff",
    "Negócios e gestão": "#ffa3ee",
    "Energia solar": "#a4f277"
  };
  async function carregar(nome) {
    const r = await fetch(`dados/${nome}.json?v=20261226d`);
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

  // src/churn.ts
  function iniciarChurn(b) {
    const c = $("clientes"), controle = $("quantos"), real = [...b.ordem].map(Number);
    const acumulado = real.reduce((s, v) => (s.push(s[s.length - 1] + v), s), [0]);
    let [g, l, h] = ajustar(c), mostrado = 0;
    new ResizeObserver(() => {
      [g, l, h] = ajustar(c);
      sujo = true;
    }).observe(c);
    let sujo = true;
    const grade = () => {
      const lado = Math.floor(Math.sqrt(l * h / b.clientes));
      let p = lado;
      while (Math.ceil(b.clientes / Math.floor(l / p)) * p > h) p -= 0.25;
      return { p, cols: Math.floor(l / p) };
    };
    const texto = () => {
      const n = Math.round(b.clientes * +controle.value / 100), achou = acumulado[n], sorte = Math.round(n * b.cancelaram / b.clientes);
      $("contatos").textContent = numero(n);
      $("achados").textContent = numero(achou);
      $("acaso").textContent = numero(sorte);
      $("taxa").textContent = numero(achou / n * 100) + "%";
      $("barraModelo").style.width = achou / b.cancelaram * 100 + "%";
      $("barraAcaso").style.width = sorte / b.cancelaram * 100 + "%";
      controle.setAttribute("aria-valuetext", `${controle.value}% dos clientes`);
    };
    controle.oninput = texto;
    texto();
    const arrastar = (e) => {
      if (e.type === "pointermove" && !e.buttons) return;
      const r = c.getBoundingClientRect(), { p, cols } = grade(), i = Math.floor((e.clientY - r.top) / p) * cols + (e.clientX - r.left) / p;
      controle.value = String(Math.max(1, Math.min(100, Math.round(i / b.clientes * 100))));
      texto();
    };
    c.addEventListener("pointerdown", arrastar);
    c.addEventListener("pointermove", arrastar);
    animar(c, (dt) => {
      const alvo = b.clientes * +controle.value / 100;
      if (Math.abs(alvo - mostrado) < 0.5 && !sujo) return;
      sujo = false;
      mostrado = calmo ? alvo : mostrado + (alvo - mostrado) * Math.min(1, dt * 7);
      const { p, cols } = grade();
      g.clearRect(0, 0, l, h);
      const e = getComputedStyle(c), neutro = e.color, claro = e.borderTopColor;
      for (let i = 0; i < b.clientes; i++) {
        const dentro = i < mostrado, borda = dentro && mostrado - i < cols && Math.abs(alvo - mostrado) > 2;
        g.globalAlpha = dentro ? 1 : real[i] ? 0.4 : 0.5;
        g.fillStyle = real[i] ? "#f0442e" : dentro ? claro : neutro;
        const s = p * (borda ? 0.95 : dentro ? 0.8 : 0.5), x = (i % cols + 0.5) * p, y = (Math.floor(i / cols) + 0.5) * p;
        g.fillRect(x - s / 2, y - s / 2, s, s);
      }
      g.globalAlpha = 1;
    });
  }

  // src/coleta.ts
  var TOTAL = 96;
  function iniciarColeta() {
    const quadro = $("quadro"), log = $("log"), botao = $("derrubar");
    const casas = Array(TOTAL).fill("vazia"), nos = Array.from({ length: TOTAL }, () => quadro.appendChild(el("i")));
    let i = 0, relogio = 0, fora = false, auditando = -1, corrigidas = 0;
    const marcar = (n, c) => {
      casas[n] = c;
      nos[n].className = c;
    };
    const escrever = (texto, classe = "") => {
      log.append(el("li", texto, classe));
      while (log.children.length > 6) log.firstChild.remove();
    };
    const contar = () => {
      const gravadas = casas.filter((c) => c === "ok" || c === "corrigida").length;
      $("gravados").textContent = String(gravadas);
      $("lacunas").textContent = String(casas.filter((c) => c === "falha").length);
      $("corrigidos").textContent = String(corrigidas);
    };
    const alternar = () => {
      fora = !fora;
      botao.textContent = fora ? "Religar a internet" : "Derrubar a internet";
      botao.setAttribute("aria-pressed", String(fora));
      escrever(fora ? "rede fora do ar" : "rede de volta", fora ? "mau" : "bom");
    };
    botao.onclick = alternar;
    for (; i < 40; i++) marcar(i, "ok");
    escrever("coletor iniciado", "bom");
    contar();
    const passo = () => {
      if (auditando >= 0) {
        nos[auditando].classList.remove("lendo");
        let feitos = 0;
        while (feitos < 4 && ++auditando < i) {
          feitos++;
          if (casas[auditando] === "falha" && !fora) {
            marcar(auditando, "corrigida");
            corrigidas++;
            escrever(`auditoria: lacuna ${auditando + 1} corrigida`, "bom");
            break;
          }
        }
        if (auditando >= i) {
          auditando = -1;
          escrever("auditoria concluída");
        } else nos[auditando].classList.add("lendo");
        return contar();
      }
      if (i >= TOTAL) {
        if (casas.includes("falha") && !fora) {
          auditando = 0;
          return;
        }
        i = 0;
        corrigidas = 0;
        casas.forEach((_, n) => marcar(n, "vazia"));
        escrever("novo ciclo");
      }
      marcar(i, fora ? "falha" : "ok");
      escrever(fora ? `sorteio ${i + 1}: sem resposta` : `sorteio ${i + 1}: gravado`, fora ? "mau" : "");
      i++;
      if (!fora && casas.includes("falha") && casas.slice(Math.max(0, i - 4), i).every((c) => c === "ok")) {
        auditando = 0;
        escrever("auditoria iniciada");
      }
      contar();
    };
    animar(quadro, (dt) => {
      relogio += dt;
      if (relogio > (auditando >= 0 ? 0.09 : 0.42)) {
        relogio = 0;
        passo();
      }
    });
  }

  // src/contato.ts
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

  // src/curriculo.ts
  var peso = (marcas, focos) => Math.max(0, ...marcas.map((m) => {
    const i = focos.indexOf(m);
    return i < 0 ? 0 : focos.length - i;
  }));
  function montarFolha(c, v) {
    const bloco = (titulo2, ...filhos) => {
      const s = el("section");
      s.append(el("h4", titulo2), ...filhos);
      return s;
    };
    const lista = (itens, classe = "") => {
      const u = el("ul", null, classe);
      itens.forEach((i) => u.append(el("li", i)));
      return u;
    };
    const topo = el("header");
    topo.append(el("h3", "Edson Henrique Ferreira da Silva"), el("p", v.cargo, "cargo"), el("p", "", "papel-contato"), el("p", v.resumo));
    const forcas = el("dl");
    v.forcas.forEach(([t, d]) => {
      const x = el("div");
      x.append(el("dt", t), el("dd", d));
      forcas.append(x);
    });
    const exp = c.experiencias.map((e, i) => {
      const d = el("div", null, "emprego"), h = el("p");
      h.append(el("b", e.titulo), el("span", e.periodo));
      const itens = e.itens.map(([t, m]) => ({ t, p: peso(m, v.focos) })).sort((a, b) => b.p - a.p).slice(0, i ? 2 : 3).filter((x, k) => !k || x.p);
      d.append(h, lista(itens.map((x) => x.t)));
      return d;
    });
    const proj = v.projetos.map((id) => {
      const p = el("p");
      p.append(el("b", c.projetos[id][0].replace(/\.$/, "") + ". "), c.projetos[id][1]);
      return p;
    });
    return [topo, bloco("Por que me chamar", forcas), bloco("Experiência", ...exp), bloco("Projetos", ...proj), bloco("Competências", lista(v.competencias, "colunas")), bloco("Formação", lista(c.formacao)), bloco("Certificações", lista(c.certificacoes))];
  }
  var NS = "http://www.w3.org/2000/svg";
  function svg(tag, a, texto) {
    const e = document.createElementNS(NS, tag);
    Object.entries(a).forEach(([k, x]) => e.setAttribute(k, String(x)));
    if (texto) e.textContent = texto;
    return e;
  }
  function rosca(n, total) {
    const s = svg("svg", { viewBox: "0 0 220 220", role: "img", "aria-label": `${n} de ${total} formações` }), r = 84, volta = 2 * Math.PI * r, arco = svg("circle", { cx: 110, cy: 110, r, class: "arco", "stroke-dasharray": `${n / total * volta} ${volta}`, transform: "rotate(-90 110 110)" });
    arco.style.setProperty("--volta", String(volta));
    s.append(svg("circle", { cx: 110, cy: 110, r, class: "trilho" }), arco, svg("text", { x: 110, y: 118, class: "grande" }, String(n)), svg("text", { x: 110, y: 142, class: "meio" }, `de ${total}`));
    return s;
  }
  function crescimento(anos) {
    const de = 2007, ate = 2026, L = 320, A = 200, x = (a) => 8 + (a - de) / (ate - de) * (L - 16), acum = Array.from({ length: ate - de + 1 }, (_, i) => anos.filter((a) => a <= de + i).length), teto = Math.max(1, acum[acum.length - 1]), y = (v) => A - 28 - v / teto * (A - 62);
    const s = svg("svg", { viewBox: `0 0 ${L} ${A}`, role: "img", "aria-label": `De ${acum[0]} formações em ${de} a ${teto} em ${ate}` }), pts = acum.map((v, i) => `${x(de + i)},${y(v)}`).join(" ");
    s.append(svg("polygon", { points: `${x(de)},${A - 28} ${pts} ${x(ate)},${A - 28}`, class: "area" }), svg("polyline", { points: pts, class: "linha", pathLength: 1 }), svg("circle", { cx: x(ate), cy: y(teto), r: 6, class: "ponta" }), svg("text", { x: x(ate) - 2, y: y(teto) - 13, class: "fim" }, String(teto)), svg("text", { x: 8, y: A - 8 }, String(de)), svg("text", { x: L - 8, y: A - 8, class: "fim" }, String(ate)));
    return s;
  }
  function linhaDoTempo(c, v) {
    const L = 320, de = 2010, ate = 2027, x = (a) => (a - de) / (ate - de) * L, s = svg("svg", { viewBox: `0 0 ${L} 200`, role: "img", "aria-label": "Linha do tempo das experiências" });
    [...c.experiencias].reverse().forEach((e, i) => {
      const y = 6 + i * 33, w = Math.max(9, x(e.fim) - x(e.inicio)), forte = e.itens.some(([, m]) => m.includes(v.focos[0])), letras = e.curto.length * 8 + 12, dentro = w > letras, direita = !dentro && x(e.inicio) < letras;
      const r = svg("rect", { x: x(e.inicio), y, width: w, height: 24, class: forte ? "forte" : "fraco" });
      r.style.setProperty("--i", String(i));
      s.append(r, svg("text", { x: dentro ? x(e.inicio) + 7 : direita ? x(e.fim) + 6 : x(e.inicio) - 6, y: y + 17, class: dentro ? "dentro" + (forte ? " claro" : "") : direita ? "dentro" : "fim" }, e.curto));
    });
    s.append(svg("text", { x: 0, y: 194 }, "2010"), svg("text", { x: L, y: 194, class: "fim" }, "hoje"));
    return s;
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
      graficos.replaceChildren(quadro("Formações nas áreas desta vaga", rosca(meus.length, dados.length), v.areas.join(" · ")), quadro("Como esse estudo cresceu", crescimento(meus.map((d) => d.ano).filter(Boolean)), "Total acumulado de certificados, ano a ano."), quadro("Onde já vivi isso", linhaDoTempo(c, v), `Em azul, ${fortes} de ${c.experiencias.length} experiências com o foco principal da vaga.`));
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
    const io = new IntersectionObserver((e) => {
      if (e.some((x) => x.isIntersecting)) {
        io.disconnect();
        escolher(atual);
      }
    }, { threshold: 0.15 });
    io.observe($("mesa-curriculo"));
  }

  // src/impressao.ts
  function iniciarImpressao() {
    const c = $("rede"), botao = $("desligar"), aviso = $("aviso");
    let [g, l, h] = ajustar(c), estado = "normal", espera = 0, proxima = 0, fila = 0, impressas = 0, folhas = [];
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
        folhas = folhas.filter((f) => {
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
      g.font = "700 14px Archivo,Arial";
      g.textAlign = "center";
      g.fillText(nome, x, y + a / 2 - 11);
    };
    animar(c, (dt, t) => {
      const x0 = l * 0.1, xs = l * 0.48, x1 = l * 0.87, meio = h / 2, ys = [h * 0.25, h * 0.75];
      if (estado === "parado" && (espera -= dt) <= 0) mudar("replica", "A réplica assumiu o endereço. A fila voltou a andar.");
      if ((proxima -= dt) <= 0) {
        proxima = fila && estado !== "parado" ? 0.16 : 0.55;
        if (estado === "parado") fila++;
        else {
          if (fila) fila--;
          folhas.push({ t: 0, via: estado === "replica" ? 1 : 0, y: Math.random() * 10 - 5 });
        }
      }
      g.clearRect(0, 0, l, h);
      [0, 1].forEach((v) => {
        const ativo = v === 0 && estado === "normal" || v === 1 && estado === "replica";
        g.strokeStyle = ativo ? "#ffcc29" : "#33467f";
        g.lineWidth = ativo ? 3 : 2;
        g.setLineDash(ativo ? [] : [5, 7]);
        g.beginPath();
        g.moveTo(x0, meio);
        g.bezierCurveTo(l * 0.26, meio, l * 0.26, ys[v], xs, ys[v]);
        g.bezierCurveTo(l * 0.7, ys[v], l * 0.7, meio, x1, meio);
        g.stroke();
      });
      g.setLineDash([]);
      folhas = folhas.filter((f) => {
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
      g.fillStyle = "#ffcc29";
      g.beginPath();
      g.arc(x0, meio, 9, 0, 7);
      g.fill();
      caixa(x1 - 30, meio - 18, 60, 38, "#dfe6ff");
      caixa(x1 - 20, meio - 34, 40, 18, "#fff");
      caixa(x1 - 22, meio + 8, 44, 6, "#24439b");
      g.fillStyle = "#fff";
      g.font = "400 14px Archivo,Arial";
      g.textAlign = "center";
      g.fillText(fila ? `Fila: ${fila}` : "Setores", x0, meio + 32);
      g.fillText("Impressora", x1, meio + 42);
      $("paginas").textContent = String(impressas);
    });
  }

  // src/particulas.ts
  var FUNDOS = [[9, 74, 214], [6, 38, 128], [8, 52, 160], [9, 74, 214], [6, 38, 128], [8, 52, 160]];
  var LETRAS = {
    H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
    E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
    N: ["10001", "11001", "11001", "10101", "10011", "10011", "10001"],
    R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
    I: ["111", "010", "010", "010", "010", "010", "111"],
    Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
    U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"]
  };
  var tempo = (d) => {
    const [a, m, dia] = d.split("-").map(Number);
    return a + (m - 1) / 12 + dia / 372;
  };
  var Palco = class {
    constructor(canvas, dados) {
      this.canvas = canvas;
      this.cenas = [];
      this.atual = 0;
      this.mistura = 1;
      this.l = 0;
      this.h = 0;
      this.fundo = [...FUNDOS[0]];
      this.mouse = { x: -999, y: -999 };
      this.alvo = null;
      this.area = null;
      this.pontos = [...dados].sort((a, b) => (b.horas ?? 0) - (a.horas ?? 0)).map((f, i) => ({ f, x: 0, y: 0, vx: 0, vy: 0, r: 0, a: 0, fase: i * 2.4 }));
      this.medir();
      this.pontos.forEach((p) => {
        p.x = Math.random() * this.l;
        p.y = calmo ? this.h / 2 : -Math.random() * this.h;
      });
      new ResizeObserver(() => {
        if (canvas.clientWidth !== this.l || Math.abs(canvas.clientHeight - this.h) > 90) this.medir();
      }).observe(canvas);
      const mover = (e) => {
        const b = canvas.getBoundingClientRect();
        this.mouse = { x: e.clientX - b.left, y: e.clientY - b.top };
        this.apontar();
      };
      canvas.addEventListener("pointermove", mover);
      canvas.addEventListener("pointerdown", mover);
      canvas.addEventListener("pointerleave", () => {
        this.mouse = { x: -999, y: -999 };
      });
      animar(canvas, (dt, t) => this.quadro(dt, t));
    }
    irPara(i) {
      if (i === this.atual) return;
      this.atual = i;
      this.mistura = 0;
    }
    filtrar(a) {
      this.area = a;
    }
    medir() {
      [this.g, this.l, this.h] = ajustar(this.canvas);
      this.cenas = [this.nome(), this.linha(2010), this.linha(2022), this.linha(2024), this.areas(), this.diplomas()];
    }
    /** Área livre para os pontos: à direita no computador, no alto no celular. */
    regiao() {
      return this.l > 860 ? { x: this.l * 0.43, y: 90, l: this.l * 0.54, h: this.h - 170 } : { x: 14, y: 70, l: this.l - 28, h: this.h * 0.46 };
    }
    /** Cena 1: o nome escrito com as próprias formações. Os pontos que sobram ficam soltos. */
    nome() {
      const celulas = [];
      let col = 0;
      for (const c of "HENRIQUE") {
        LETRAS[c].forEach((lin, y) => [...lin].forEach((v, x) => v === "1" && celulas.push([col + x, y])));
        col += LETRAS[c][0].length + 1;
      }
      const largo = this.l > 860, passo = Math.min(this.l * (largo ? 0.88 : 0.94) / (col - 1), this.h * (largo ? 0.42 : 0.3) / 7);
      const x0 = (this.l - passo * (col - 2)) / 2, y0 = largo ? this.h * 0.15 : this.h * 0.16, n = this.pontos.length;
      return { linhas: [], rotulos: [], destinos: this.pontos.map((_, i) => {
        const c = celulas[i * 37 % n];
        return c ? { x: x0 + c[0] * passo, y: y0 + c[1] * passo, r: passo * 0.41, a: 1 } : { x: i * 97.3 % this.l, y: i * 61.7 % this.h, r: 2 + i % 3, a: 0.35, giro: 26 };
      }) };
    }
    /** Cenas 2 a 4: linha do tempo, acesa até o ano pedido. */
    linha(ate) {
      const R = this.regiao(), base = R.y + R.h, corte = R.l * 0.3, k = Math.min(1.15, R.l / 620);
      const x = (t) => R.x + (t < 2022 ? (t - 2006.8) / 15.2 * corte : corte + (t - 2022) / 5 * (R.l - corte)), feitos = [];
      for (const p of this.pontos) {
        const r = Math.max(k * 4, Math.sqrt(p.f.horas ?? 1) * k), cx = Math.min(R.x + R.l - r, Math.max(R.x + r, x(tempo(p.f.data))));
        let y = 0;
        for (let i = 0; i < 500; i++) {
          y = R.y + R.h / 2 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 2.5;
          if (feitos.every((q) => (q.x - cx) ** 2 + (q.y - y) ** 2 > (q.r + r + 1.5) ** 2)) break;
        }
        feitos.push({ x: cx, y, r, a: p.f.ano < ate ? 1 : 0.1 });
      }
      const anos = R.l < 500 ? [2007, 2022, 2024, 2026] : [2007, 2015, 2022, 2023, 2024, 2025, 2026];
      return { destinos: feitos, linhas: anos.map(x), rotulos: anos.map((a) => ({ x: x(a) + 5, y: base + 22, texto: String(a), tam: 14 })) };
    }
    /** Cena 5: um grupo por área. */
    areas() {
      const R = this.regiao(), nomes = Object.keys(AREAS), cols = R.l < 500 ? 3 : 3, k = Math.min(0.95, R.l / 760), destinos = new Array(this.pontos.length), rotulos = [];
      nomes.forEach((nome, j) => {
        const cx = R.x + R.l * (j % cols + 0.5) / cols, cy = R.y + R.h * (Math.floor(j / cols) * 0.5 + 0.22), meus = [];
        let total = 0;
        this.pontos.forEach((p, i) => {
          if (p.f.area !== nome) return;
          total++;
          const r = Math.max(k * 4, Math.sqrt(p.f.horas ?? 1) * k);
          let d = { x: cx, y: cy, r, a: 1 };
          for (let s = 0; s < 900; s++) {
            const g = s * 0.5, q = s * 0.11;
            d = { x: cx + Math.cos(g) * q, y: cy + Math.sin(g) * q, r, a: 1 };
            if (meus.every((m) => (m.x - d.x) ** 2 + (m.y - d.y) ** 2 > (m.r + r + 1.5) ** 2)) break;
          }
          meus.push(d);
          destinos[i] = d;
        });
        const y = Math.max(...meus.map((m) => m.y + m.r)) + 24, curto = R.l < 640 ? nome.split(/,| de | e /)[0] : nome;
        rotulos.push({ x: cx, y, texto: curto, tam: R.l < 500 ? 13 : 15, forte: true }, { x: cx, y: y + 20, texto: `${total} formações`, tam: 13 });
      });
      return { destinos, rotulos, linhas: [], centro: [0, 0] };
    }
    /** Cena 6: quatro diplomas no centro e o resto em órbita. */
    diplomas() {
      const R = this.regiao(), cx = R.x + R.l / 2, cy = R.y + R.h / 2, m = Math.min(R.l, R.h), rot = [];
      let d = 0, o = 0;
      const curto = (t) => t.includes("Marketing") ? "Marketing" : t.includes("Inform") ? "Informática" : t.includes("Análise") ? "Tecnólogo" : "Dev. Sistemas";
      const destinos = this.pontos.map((p) => {
        if (p.f.tipo === "Diploma") {
          const a2 = d++ * Math.PI / 2 - 0.8, r = Math.sqrt(p.f.horas) * m / 330, x = cx + Math.cos(a2) * m * 0.19, y = cy + Math.sin(a2) * m * 0.19;
          rot.push({ x, y: y - 2, texto: curto(p.f.titulo), tam: m < 420 ? 11 : 14, cor: "#071233", forte: true }, { x, y: y + 15, texto: numero(p.f.horas) + " h", tam: m < 420 ? 11 : 14, cor: "#071233" });
          return { x, y, r, a: 1 };
        }
        const i = o++, anel = i % 3, a = i * 2.39996;
        return { x: a, y: m * (0.4 + anel * 0.05), r: Math.max(2.4, Math.min(m * 0.018, Math.sqrt(p.f.horas ?? 1) * 0.5)), a: 0.9, giro: -(0.05 + anel * 0.025) };
      });
      return { destinos, rotulos: rot, linhas: [], centro: [cx, cy] };
    }
    apontar() {
      let melhor = null, dist = 26;
      for (const p of this.pontos) {
        const d = Math.hypot(p.x - this.mouse.x, p.y - this.mouse.y) - p.r;
        if (d < dist && p.a > 0.3) {
          dist = d;
          melhor = p;
        }
      }
      if (melhor === this.alvo) return;
      this.alvo = melhor;
      const f = melhor?.f;
      $("agora").textContent = f ? `${f.titulo} · ${f.instituicao}, ${f.ano}${f.horas ? " · " + numero(f.horas) + " h" : ""}` : "Cada ponto é uma formação. Passe o mouse ou toque.";
    }
    quadro(dt, t) {
      const { g, l, h } = this, cena = this.cenas[this.atual], giratoria = cena.centro && cena.centro[0] > 0 ? cena.centro : null;
      this.mistura = Math.min(1, this.mistura + dt * 1.6);
      this.fundo = this.fundo.map((v, i) => v + (FUNDOS[this.atual][i] - v) * Math.min(1, dt * 3));
      g.fillStyle = `rgb(${this.fundo.map(Math.round)})`;
      g.fillRect(0, 0, l, h);
      g.strokeStyle = `rgba(255,255,255,${0.2 * this.mistura})`;
      g.lineWidth = 1;
      const R = this.regiao();
      for (const x of cena.linhas) {
        g.beginPath();
        g.moveTo(x, R.y);
        g.lineTo(x, R.y + R.h + 26);
        g.stroke();
      }
      this.pontos.forEach((p, i) => {
        const d = cena.destinos[i];
        let tx = d.x, ty = d.y;
        if (giratoria && d.giro) {
          const a = d.x + t * d.giro;
          tx = giratoria[0] + Math.cos(a) * d.y;
          ty = giratoria[1] + Math.sin(a) * d.y;
        } else if (!calmo) {
          const w = d.giro ?? Math.min(2.2, 9 / d.r, d.r * 0.22);
          tx += Math.sin(t * 0.9 + p.fase) * w;
          ty += Math.cos(t * 0.7 + p.fase * 1.3) * w;
        }
        const mx = p.x - this.mouse.x, my = p.y - this.mouse.y, md = Math.hypot(mx, my) || 1, empurra = md < 90 && p !== this.alvo ? (90 - md) * 16 : 0;
        if (calmo) {
          p.x = tx;
          p.y = ty;
        } else {
          const rig = 34 + i % 7 * 5;
          p.vx += ((tx - p.x) * rig + mx / md * empurra) * dt;
          p.vy += ((ty - p.y) * rig + my / md * empurra) * dt;
          const atrito = Math.exp(-7.5 * dt);
          p.vx *= atrito;
          p.vy *= atrito;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
        }
        const s = Math.min(1, dt * 6), apagado = this.area && p.f.area !== this.area ? 0.1 : 1;
        p.r += (d.r * (p === this.alvo ? 1.35 : 1) - p.r) * s;
        p.a += (d.a * apagado - p.a) * s;
        const rapido = Math.hypot(p.vx, p.vy);
        g.globalAlpha = p.a;
        g.fillStyle = AREAS[p.f.area];
        if (rapido > 240) {
          g.globalAlpha = p.a * 0.35;
          g.strokeStyle = AREAS[p.f.area];
          g.lineWidth = p.r * 1.3;
          g.lineCap = "round";
          g.beginPath();
          g.moveTo(p.x, p.y);
          g.lineTo(p.x - p.vx * 0.035, p.y - p.vy * 0.035);
          g.stroke();
          g.globalAlpha = p.a;
        }
        g.beginPath();
        g.arc(p.x, p.y, Math.max(0.1, p.r), 0, 7);
        g.fill();
        if (p === this.alvo) {
          g.strokeStyle = "#fff";
          g.lineWidth = 3;
          g.beginPath();
          g.arc(p.x, p.y, p.r + 5, 0, 7);
          g.stroke();
        }
      });
      g.textAlign = cena.linhas.length ? "left" : "center";
      g.textBaseline = "middle";
      for (const r of cena.rotulos) {
        g.globalAlpha = Math.max(0, this.mistura * 2 - 1);
        g.fillStyle = r.cor ?? "#fff";
        g.font = `${r.forte ? 700 : 400} ${r.tam}px Archivo,Arial,sans-serif`;
        g.fillText(r.texto, r.x, r.y);
      }
      g.globalAlpha = 1;
    }
  };

  // src/margem.ts
  var PAES = { parte: 0.5, custo: 0.45 };
  var BOLOS = { custo: 0.75 };
  function margem(c) {
    const parte = PAES.parte - c.mix / 100, custo = (parte * PAES.custo + (1 - parte) * BOLOS.custo) * (1 + c.custo / 100);
    return 1 - custo / ((1 + c.preco / 100) * (1 - c.desconto / 100));
  }
  var NOMES = [["mix", "Venda mudou"], ["preco", "Preço"], ["desconto", "Descontos"], ["custo", "Farinha"]];
  var pct = (v, sinal = false) => (sinal && v > 0 ? "+" : "") + (v * 100).toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  function iniciarMargem() {
    const ponte = $("ponte"), colunas = ["Antes", ...NOMES.map((n) => n[1]), "Agora"].map((n) => {
      const d = el("div"), b = el("i"), v = el("b");
      d.append(v, b, el("span", n));
      ponte.append(d);
      return { b, v };
    });
    const ler = () => Object.fromEntries(NOMES.map(([k]) => [k, +$("c-" + k).value]));
    const barra = (i, de, ate, texto, classe) => {
      const { b, v } = colunas[i], escala = 170, base = Math.max(0, Math.min(de, ate)), topo = Math.max(0, de, ate);
      b.style.bottom = `${base * escala + 9}%`;
      b.style.height = `${Math.max(0.6, (topo - base) * escala)}%`;
      b.className = classe;
      v.textContent = texto;
      v.style.bottom = `${topo * escala + 11}%`;
    };
    const desenhar = () => {
      const alvo = ler(), feito = { mix: 0, preco: 0, desconto: 0, custo: 0 };
      let m = margem(feito);
      const inicio = m, efeitos = [];
      barra(0, 0, m, pct(m) + "%", "total");
      NOMES.forEach(([k, nome], i) => {
        feito[k] = alvo[k];
        const n = margem(feito);
        barra(i + 1, m, n, pct(n - m, true), n >= m ? "sobe" : "desce");
        efeitos.push([nome, n - m]);
        m = n;
        $("v-" + k).textContent = k === "mix" ? alvo[k] + " pontos" : alvo[k] + "%";
      });
      barra(5, 0, m, pct(m) + "%", "total");
      const pior = efeitos.sort((a, b) => a[1] - b[1])[0];
      $("leitura").textContent = pior[1] < -5e-4 ? `De cada R$ 100 vendidos, sobravam R$ ${pct(inicio)} e agora sobram R$ ${pct(m)}. O que mais pesou: ${pior[0].toLowerCase()}.` : `Nada puxou a margem para baixo. Sobram R$ ${pct(m)} de cada R$ 100.`;
    };
    NOMES.forEach(([k]) => {
      $("c-" + k).oninput = desenhar;
    });
    desenhar();
  }

  // src/marca.ts
  function iniciarMarca() {
    const quadro = $("evolui"), tempo2 = $("tempo");
    let quadroId = 0, usado = false;
    const mostrar = (v) => {
      tempo2.value = String(v);
      quadro.style.setProperty("--t", v + "%");
      $("ver-antes").setAttribute("aria-pressed", String(v < 50));
      $("ver-hoje").setAttribute("aria-pressed", String(v >= 50));
    };
    const parar = () => {
      usado = true;
      cancelAnimationFrame(quadroId);
    };
    const ir = (destino) => {
      cancelAnimationFrame(quadroId);
      const de = +tempo2.value;
      if (calmo) {
        mostrar(destino);
        return;
      }
      let inicio = 0;
      const passo = (t) => {
        inicio ||= t;
        const p = Math.min(1, (t - inicio) / 1400);
        mostrar(de + (destino - de) * (1 - (1 - p) ** 3));
        if (p < 1) quadroId = requestAnimationFrame(passo);
      };
      quadroId = requestAnimationFrame(passo);
    };
    tempo2.oninput = () => {
      parar();
      mostrar(+tempo2.value);
    };
    tempo2.onpointerdown = parar;
    $("ver-antes").onclick = () => {
      parar();
      ir(0);
    };
    $("ver-hoje").onclick = () => {
      parar();
      ir(100);
    };
    const olho = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      olho.disconnect();
      setTimeout(() => {
        if (!usado) ir(100);
      }, 1200);
    }, { threshold: 0.5 });
    olho.observe(quadro);
  }

  // src/relatorio.ts
  var ANTES = [["Ana Exemplo", "27", "Particular", "consulta 01", "300", ""], ["Bruno Modelo", "53", "Azul - Parceira", "CONSULTA A1", "115", ""], ["Carla Amostra", "71", "Convênio Sol", "consulta 03", "100", ""], ["Ana Exemplo", "27", "Particular", "Exame", "180", ""], ["Davi Teste", "41", "Convênio Lua", "Consulta 02", "115", ""]];
  var DEPOIS = [["P-df0616dd", "18 a 39", "Particular", "Consulta", "300", "Clínica"], ["P-4141ff5e", "40 a 59", "Azul - Parceira", "Consulta", "115", "Parceira"], ["P-83e58b5d", "60 ou mais", "Convênio Sol", "Consulta", "100", "Cooperativa"], ["P-df0616dd", "18 a 39", "Particular", "Exame", "180", "Clínica"], ["P-0af88012", "40 a 59", "Convênio Lua", "Consulta", "115", "Cooperativa"]];
  var SINAIS = "abcdef0123456789#%&*";
  function decifrar(td, final, atraso) {
    if (calmo || td.textContent === final) {
      td.textContent = final;
      return;
    }
    let q = -atraso;
    const id = setInterval(() => {
      q++;
      if (q < 0) return;
      td.textContent = [...final].map((c, i) => i < q / 2 ? c : SINAIS[Math.floor(Math.random() * SINAIS.length)]).join("");
      if (q / 2 >= final.length) {
        clearInterval(id);
        td.textContent = final;
      }
    }, 28);
  }
  function iniciarRelatorio() {
    const corpo = $("linhas"), botao = $("proteger");
    let depois = false;
    const celulas = ANTES.map((l) => {
      const tr = corpo.appendChild(el("tr"));
      return l.map((v) => tr.appendChild(el("td", v)));
    });
    const trocar = () => {
      depois = !depois;
      botao.textContent = depois ? "Ver como era antes" : "Rodar o script";
      $("relatorio").classList.toggle("pronto", depois);
      celulas.forEach((l, i) => l.forEach((td, j) => decifrar(td, (depois ? DEPOIS : ANTES)[i][j], i * 3 + j * 2)));
    };
    botao.onclick = trocar;
  }

  // src/retrato.ts
  function iniciarRetrato() {
    const c = $("retrato"), foto = new Image(), mouse = { x: -999, y: -999 };
    let g, l = 0, h = 0, luz = [], cols = 0, lins = 0, progresso = calmo ? 2 : 0;
    const P = 11, estado = [];
    const medir = () => {
      [g, l, h] = ajustar(c);
      cols = Math.ceil(l / P);
      lins = Math.ceil(h / P);
      const m = document.createElement("canvas");
      m.width = cols;
      m.height = lins;
      const mg = m.getContext("2d", { willReadFrequently: true });
      mg.drawImage(foto, 0, 0, cols, lins);
      const d = mg.getImageData(0, 0, cols, lins).data;
      luz = Array.from({ length: cols * lins }, (_, i) => (d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11) / 255);
    };
    const mover = (e) => {
      const b = c.getBoundingClientRect();
      mouse.x = e.clientX - b.left;
      mouse.y = e.clientY - b.top;
    };
    c.addEventListener("pointermove", mover);
    c.addEventListener("pointerdown", mover);
    c.addEventListener("pointerleave", () => {
      mouse.x = -999;
    });
    foto.onload = () => {
      medir();
      new ResizeObserver(medir).observe(c);
      animar(c, (dt) => {
        progresso = Math.min(2, progresso + dt * 0.55);
        g.fillStyle = "#094ad6";
        g.fillRect(0, 0, l, h);
        const ex = foto.width / l, ey = foto.height / h;
        for (let i = 0; i < luz.length; i++) {
          const x = i % cols * P, y = Math.floor(i / cols) * P, perto = Math.hypot(x + P / 2 - mouse.x, y + P / 2 - mouse.y);
          const alvo = perto < 70 ? 0 : Math.max(0, Math.min(1, (progresso - 0.35 - y / h * 0.9) * 2.4));
          estado[i] = (estado[i] ?? alvo) + (alvo - (estado[i] ?? alvo)) * Math.min(1, dt * 7);
          const v = estado[i];
          if (v < 0.98) {
            const r = P * 0.62 * Math.sqrt(luz[i]) * Math.min(1, progresso * 2.4);
            g.fillStyle = luz[i] > 0.5 ? "#ffcc29" : "#fff";
            g.beginPath();
            g.arc(x + P / 2, y + P / 2, r, 0, 7);
            g.fill();
          }
          if (v > 0.02) {
            const s = P * v + (v > 0.98 ? 0.6 : 0), o = (P - P * v) / 2, w = Math.min(s, l - x - o), a = Math.min(s, h - y - o);
            if (w > 0 && a > 0) g.drawImage(foto, (x + o) * ex, (y + o) * ey, w * ex, a * ey, x + o, y + o, w, a);
          }
        }
      });
    };
    foto.src = "imagens/henrique.jpg";
  }

  // src/main.ts
  var STACK = [
    ["Python", "Previsão de churn, D.U.L.C.E., painel do nvCUPS e automação de chamados", /python/],
    ["Java e Kotlin", "Formação de 440 h e bootcamp de back-end com Spring", /java|kotlin|spring|junit/],
    ["Cloud", "Certificação Oracle Cloud e formação em AWS", /aws|cloud|nuvem|amazon/],
    ["Linux", "Servidores Ubuntu em casa e no trabalho", /linux/],
    ["Aprendizado de máquina", "Churn com Scikit-learn e estudos com Keras", /machine learning|deep|neurais|inteligencia artificial|svm|geneticos|\bia\b|\bai\b/],
    ["Redes e segurança", "Firewall pfSense, VPN e backup cifrado", /rede|pfsense|protocolos|seguranca/],
    ["Containers", "nvCUPS, com produção e testes separados", /docker|container/],
    ["SQL", "PostgreSQL no D.U.L.C.E. e no nvCUPS, SQLite no Aton", /sql/],
    ["Power BI", "Limpeza, modelagem e dashboards em curso", /power bi|kpis/],
    ["Git e GitHub", "Versão e deploy dos servidores", /\bgit/],
    ["TypeScript, HTML e CSS", "Este site e 276 h de front-end", /front-end|aplicacao web/],
    ["Virtualização", "Proxmox no laboratório próprio", null]
  ];
  function ligarRoteiro(palco) {
    const passos = [...document.querySelectorAll(".passo")], botoes = $("areas");
    const io = new IntersectionObserver((v) => v.forEach((e) => {
      if (e.isIntersecting) {
        const i = passos.indexOf(e.target);
        palco.irPara(i);
        if (i !== 4) {
          palco.filtrar(null);
          botoes.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", "false"));
        }
      }
    }), { rootMargin: "-50% 0px -49% 0px" });
    passos.forEach((p) => io.observe(p));
    Object.entries(AREAS).forEach(([a, cor]) => {
      const b = el("button", null, "chip"), i = el("i");
      i.style.background = cor;
      b.append(i, a);
      b.setAttribute("aria-pressed", "false");
      b.onclick = () => {
        const liga = b.getAttribute("aria-pressed") !== "true";
        botoes.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", "false"));
        b.setAttribute("aria-pressed", String(liga));
        palco.filtrar(liga ? a : null);
      };
      botoes.append(b);
    });
  }
  function montarStack(dados) {
    const linhas = STACK.map(([t, u, re]) => ({ t, u, n: re ? dados.filter((d) => re.test(semAcento(d.titulo))).length : 0 })), maior = Math.max(...linhas.map((l) => l.n));
    linhas.forEach(({ t, u, n }) => {
      const li = el("li"), b = el("i");
      b.style.setProperty("--v", n / maior * 100 + "%");
      li.append(el("b", t), el("em", n ? `${n} formações` : "Na prática"), b, el("span", u));
      $("stack").append(li);
    });
  }
  function montarLista(dados) {
    let limite = 10;
    const busca = $("busca"), mais = $("mais");
    const listar = () => {
      const q = semAcento(busca.value).split(/\s+/).filter(Boolean);
      const r = dados.filter((d) => {
        const s = semAcento(`${d.titulo} ${d.instituicao} ${d.area} ${d.tipo} ${d.ano}`);
        return q.every((p) => s.includes(p));
      }).sort((a, b) => (b.horas ?? 0) - (a.horas ?? 0));
      $("lista").replaceChildren(...r.slice(0, limite).map((d) => {
        const li = el("li");
        li.append(el("span", d.ano), el("b", d.titulo), el("span", d.instituicao), el("span", d.horas ? numero(d.horas) + " h" : "–"));
        return li;
      }));
      $("conta").textContent = `${r.length} de ${dados.length} registros`;
      mais.hidden = r.length <= limite;
    };
    busca.oninput = () => {
      limite = 10;
      listar();
    };
    mais.onclick = () => {
      limite += 40;
      listar();
    };
    listar();
  }
  iniciarContato();
  iniciarRetrato();
  iniciarColeta();
  iniciarImpressao();
  iniciarMargem();
  iniciarMarca();
  iniciarRelatorio();
  carregar("churn").then(iniciarChurn).catch((e) => {
    $("contatos").textContent = e.message;
  });
  Promise.all([carregar("certificados"), document.fonts?.ready]).then(([dados]) => {
    ligarRoteiro(new Palco($("palco"), dados));
    montarStack(dados);
    montarLista(dados);
    return iniciarCurriculo(dados);
  }).catch((e) => {
    $("agora").textContent = e.message;
  });
  $("verDio").onclick = () => {
    const b = $("busca");
    b.value = "dio";
    b.dispatchEvent(new Event("input"));
    b.scrollIntoView({ block: "center" });
  };
})();
