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
    "Dados e IA": "#ffcb0c",
    "Desenvolvimento de software": "#ffffff",
    "Cloud e DevOps": "#ff7b63",
    "Linux, redes e infraestrutura": "#6fe3ff",
    "Negócios e gestão": "#ffa3ee",
    "Energia solar": "#a4f277"
  };
  async function carregar(nome) {
    const r = await fetch(`dados/${nome}.json?v=20261226g`);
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

  // src/avisos.ts
  var AUDIOS = ["Crachá do acompanhante", "Gratuidade do SUS", "Proibido fumar", "Proibida a venda", "Cuidado com pertences", "Risco de queda"];
  var CORES = ["#0b4dff", "#e5361f", "#0b7a45", "#8a3ffc", "#b25e00", "#00798c"];
  var FIXOS = [9, 10, 11, 13, 14, 15, 16];
  var ABRE = 7.5;
  var FECHA = 22;
  var POR_DIA = 20;
  var TETO = Math.ceil(POR_DIA / AUDIOS.length);
  function montarDia() {
    const vezes = AUDIOS.map(() => 0), passo = (FECHA - ABRE) / POR_DIA, dia = FIXOS.map((hora) => ({ hora, audio: -1 }));
    for (let i = 0; i < POR_DIA; i++) {
      const min = Math.min(...vezes), livres = AUDIOS.map((_, a) => a).filter((a) => vezes[a] < TETO && vezes[a] <= min + 1), audio = livres[Math.floor(Math.random() * livres.length)];
      vezes[audio]++;
      dia.push({ hora: ABRE + passo * (i + 0.2 + Math.random() * 0.5), audio });
    }
    return dia.sort((a, b) => a.hora - b.hora);
  }
  function iniciarAvisos() {
    const c = $("dia"), rodar = $("rodar-dia"), som = $("som"), falando = $("falando");
    let [g, l, h] = ajustar(c), dia = montarDia(), hora = calmo ? FECHA : ABRE, andando = false, audio = null, proximo = 0;
    new ResizeObserver(() => {
      [g, l, h] = ajustar(c);
    }).observe(c);
    const placar = AUDIOS.map((n, i) => {
      const li = el("li"), p = el("i"), b = el("b", "0");
      p.style.background = CORES[i];
      li.append(p, el("span", n), b);
      $("placar-audio").append(li);
      return b;
    });
    const sino = (n) => {
      if (!audio) return;
      const t = audio.currentTime;
      [0, 0.22].forEach((d, k) => {
        const o = audio.createOscillator(), v = audio.createGain();
        o.frequency.value = [523, 659][k] * (n < 0 ? 1 : 1 + n * 0.06);
        v.gain.setValueAtTime(0, t + d);
        v.gain.linearRampToValueAtTime(0.12, t + d + 0.02);
        v.gain.exponentialRampToValueAtTime(1e-4, t + d + 0.7);
        o.connect(v).connect(audio.destination);
        o.start(t + d);
        o.stop(t + d + 0.75);
      });
    };
    const relogio = (v) => `${String(Math.floor(v)).padStart(2, "0")}:${String(Math.floor(v % 1 * 60)).padStart(2, "0")}`;
    const contar = () => placar.forEach((b, i) => {
      b.textContent = String(dia.filter((a) => a.audio === i && a.hora <= hora).length);
    });
    rodar.onclick = () => {
      dia = montarDia();
      hora = ABRE;
      proximo = 0;
      andando = true;
      rodar.disabled = true;
      if (calmo) hora = FECHA;
    };
    som.onclick = () => {
      if (audio) {
        void audio.close();
        audio = null;
      } else {
        audio = new AudioContext();
        sino(-1);
      }
      som.setAttribute("aria-pressed", String(!!audio));
      som.textContent = audio ? "Desligar o som" : "Ligar o som";
    };
    animar(c, (dt) => {
      if (andando) {
        hora = Math.min(FECHA, hora + dt * 0.95);
        while (proximo < dia.length && dia[proximo].hora <= hora) {
          const a = dia[proximo++];
          sino(a.audio);
          falando.textContent = `${relogio(a.hora)} ${a.audio < 0 ? "Ouvidoria" : AUDIOS[a.audio]}`;
        }
        if (hora >= FECHA) {
          andando = false;
          rodar.disabled = false;
          rodar.textContent = "Rodar outro dia";
          falando.textContent = "Fim do dia. Cada áudio tocou 3 ou 4 vezes, e tudo ficou registrado.";
        }
        contar();
      }
      const x = (v) => 12 + (v - ABRE) / (FECHA - ABRE) * (l - 24), base = h - 34, tinta = getComputedStyle(c).color;
      g.clearRect(0, 0, l, h);
      g.fillStyle = tinta;
      g.fillRect(12, base, l - 24, 2);
      g.font = "14px Schibsted,Arial";
      g.textAlign = "center";
      (l < 500 ? [8, 12, 16, 20] : [8, 10, 12, 14, 16, 18, 20, 22]).forEach((v) => {
        if (v < FECHA) g.fillText(`${v}h`, x(v), h - 10);
      });
      dia.forEach((a) => {
        const tocou = a.hora <= hora, idade = hora - a.hora, w = Math.max(5, l / 130), alt = (a.audio < 0 ? 0.8 : 0.28 + a.audio * 0.09) * base, pulo = andando && idade >= 0 && idade < 0.5 ? 1 + 0.25 * Math.sin(idade / 0.5 * Math.PI) : 1;
        g.globalAlpha = tocou ? 1 : 0.16;
        g.fillStyle = a.audio < 0 ? tinta : CORES[a.audio];
        g.fillRect(x(a.hora) - w / 2, base - alt * pulo, w, alt * pulo);
      });
      g.globalAlpha = 1;
      if (andando) {
        g.fillStyle = "#e5361f";
        g.fillRect(x(hora) - 1.5, 0, 3, base + 8);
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
    const de = 2007, ate = 2026, L2 = 320, A2 = 200, x = (a) => 8 + (a - de) / (ate - de) * (L2 - 16), acum = Array.from({ length: ate - de + 1 }, (_, i) => anos.filter((a) => a <= de + i).length), teto = Math.max(1, acum[acum.length - 1]), y = (v) => A2 - 28 - v / teto * (A2 - 62);
    const s = svg("svg", { viewBox: `0 0 ${L2} ${A2}`, role: "img", "aria-label": `De ${acum[0]} formações em ${de} a ${teto} em ${ate}` }), pts = acum.map((v, i) => `${x(de + i)},${y(v)}`).join(" ");
    s.append(svg("polygon", { points: `${x(de)},${A2 - 28} ${pts} ${x(ate)},${A2 - 28}`, class: "area" }), svg("polyline", { points: pts, class: "linha", pathLength: 1 }), svg("circle", { cx: x(ate), cy: y(teto), r: 6, class: "ponta" }), svg("text", { x: x(ate) - 2, y: y(teto) - 13, class: "fim" }, String(teto)), svg("text", { x: 8, y: A2 - 8 }, String(de)), svg("text", { x: L2 - 8, y: A2 - 8, class: "fim" }, String(ate)));
    return s;
  }
  function linhaDoTempo(c, v) {
    const L2 = 320, de = 2008, ate = 2027, x = (a) => (a - de) / (ate - de) * L2, s = svg("svg", { viewBox: `0 0 ${L2} 230`, role: "img", "aria-label": "Linha do tempo das experiências" });
    [...c.experiencias].reverse().forEach((e, i) => {
      const y = 6 + i * 33, w = Math.max(9, x(e.fim) - x(e.inicio)), forte = e.itens.some(([, m]) => m.includes(v.focos[0])), letras = e.curto.length * 8 + 12, dentro2 = w > letras, direita = !dentro2 && x(e.inicio) < letras;
      const r = svg("rect", { x: x(e.inicio), y, width: w, height: 24, class: forte ? "forte" : "fraco" });
      r.style.setProperty("--i", String(i));
      s.append(r, svg("text", { x: dentro2 ? x(e.inicio) + 7 : direita ? x(e.fim) + 6 : x(e.inicio) - 6, y: y + 17, class: dentro2 ? "dentro" + (forte ? " claro" : "") : direita ? "dentro" : "fim" }, e.curto));
    });
    s.append(svg("text", { x: 0, y: 224 }, "2008"), svg("text", { x: L2, y: 224, class: "fim" }, "hoje"));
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

  // src/energia.ts
  var AUTONOMIA = 24;
  var VELOCIDADE = 230;
  var OMEGA = 2.5;
  function iniciarEnergia() {
    const c = $("onda"), palco = $("abertura"), chave = $("chave"), estado = $("estado-energia"), carga = $("carga"), texto = $("carga-texto");
    let [g, l, h] = ajustar(c);
    new ResizeObserver(() => {
      [g, l, h] = ajustar(c);
    }).observe(c);
    const trocas = [{ t: -99, f: "rede" }];
    let agora = 0, nivel = 1, mx = -999;
    const fonte = () => trocas[trocas.length - 1].f;
    const trocar = (f) => {
      trocas.push({ t: agora, f });
      if (trocas.length > 12) trocas.shift();
      const caiu = f === "bateria";
      palco.classList.toggle("na-bateria", caiu);
      chave.setAttribute("aria-checked", String(!caiu));
      $("chave-nome").textContent = caiu ? "Religar a energia" : "Cortar a energia";
      estado.textContent = caiu ? "A energia caiu. O site continua, agora na bateria." : "Energia normal. Experimente cortar.";
    };
    chave.onclick = () => trocar(fonte() === "rede" ? "bateria" : "rede");
    palco.addEventListener("pointermove", (e) => {
      mx = e.clientX;
    });
    palco.addEventListener("pointerleave", () => {
      mx = -999;
    });
    const sinal = (t) => {
      let i = trocas.length - 1;
      while (i && trocas[i].t > t) i--;
      const { t: desde, f } = trocas[i], s = Math.sin(t * OMEGA);
      if (t - desde < 0.16 && i) return s * 0.12 * Math.sin(t * 90);
      return f === "rede" ? s : Math.abs(s) < 0.4 ? 0 : Math.sign(s) * 0.8;
    };
    animar(c, (dt) => {
      if (!calmo) agora += dt;
      else agora = Math.max(agora, 40);
      nivel = Math.max(0, Math.min(1, nivel + (fonte() === "bateria" ? -dt / AUTONOMIA : dt / 5)));
      carga.style.setProperty("--n", nivel * 100 + "%");
      texto.textContent = `Bateria em ${Math.round(nivel * 100)}%`;
      if (!nivel && fonte() === "bateria") trocar("rede");
      const grosso = Math.max(7, Math.min(15, l / 95)), amp = h / 2 - grosso;
      g.clearRect(0, 0, l, h);
      g.strokeStyle = getComputedStyle(c).color;
      g.lineWidth = grosso;
      g.lineJoin = "round";
      g.beginPath();
      for (let x = -20; x <= l + 20; x += 2) {
        const perto = Math.exp(-(((x - mx) / 130) ** 2)), y = h / 2 - sinal(agora - (l - x) / VELOCIDADE) * amp * (0.72 + 0.28 * perto);
        x < -18 ? g.moveTo(x, y) : g.lineTo(x, y);
      }
      g.stroke();
    });
    if (calmo) agora = 40;
  }
  function iniciarNobreak() {
    if ("serviceWorker" in navigator && /(github\.io|localhost)$/.test(location.hostname)) navigator.serviceWorker.register("sw.js").catch(() => {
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

  // src/particulas.ts
  var FUNDOS = [[11, 77, 255], [7, 48, 170]];
  var LETRAS = {
    H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
    E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
    N: ["10001", "11001", "11001", "10101", "10011", "10011", "10001"],
    R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
    I: ["111", "010", "010", "010", "010", "010", "111"],
    Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
    U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"]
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
      this.cenas = [this.nome(), this.areas()];
    }
    regiao() {
      return { x: this.l * 0.03, y: 20, l: this.l * 0.94, h: this.h - 60 };
    }
    /** Cena 1: o nome escrito com as próprias formações. Os pontos que sobram ficam soltos. */
    nome() {
      const celulas = [];
      let col = 0;
      for (const c of "HENRIQUE") {
        LETRAS[c].forEach((lin, y) => [...lin].forEach((v, x) => v === "1" && celulas.push([col + x, y])));
        col += LETRAS[c][0].length + 1;
      }
      const largo = this.l > 860, passo = Math.min(this.l * (largo ? 0.88 : 0.94) / (col - 1), this.h * 0.7 / 7);
      const x0 = (this.l - passo * (col - 2)) / 2, y0 = (this.h - passo * 6) / 2 - 10, n = this.pontos.length;
      return { linhas: [], rotulos: [], destinos: this.pontos.map((_, i) => {
        const c = celulas[i * 37 % n];
        return c ? { x: x0 + c[0] * passo, y: y0 + c[1] * passo, r: passo * 0.41, a: 1 } : { x: i * 97.3 % this.l, y: i * 61.7 % this.h, r: 2 + i % 3, a: 0.35, giro: 26 };
      }) };
    }
    /** Cena 2: um grupo por área. */
    areas() {
      const R = this.regiao(), nomes = Object.keys(AREAS), cols = R.l < 500 ? 3 : 3, k = Math.min(1.15, R.l / 900, R.h / 520), destinos = new Array(this.pontos.length), rotulos = [];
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
        g.font = `${r.forte ? 700 : 400} ${r.tam}px Schibsted,Arial,sans-serif`;
        g.fillText(r.texto, r.x, r.y);
      }
      g.globalAlpha = 1;
    }
  };

  // src/marca.ts
  function iniciarMarca() {
    const quadro = $("evolui"), tempo = $("tempo");
    let quadroId = 0, usado = false;
    const mostrar = (v) => {
      tempo.value = String(v);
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
      const de = +tempo.value;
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
    tempo.oninput = () => {
      parar();
      mostrar(+tempo.value);
    };
    tempo.onpointerdown = parar;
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
        g.fillStyle = "#0b4dff";
        g.fillRect(0, 0, l, h);
        const ex = foto.width / l, ey = foto.height / h;
        for (let i = 0; i < luz.length; i++) {
          const x = i % cols * P, y = Math.floor(i / cols) * P, perto = Math.hypot(x + P / 2 - mouse.x, y + P / 2 - mouse.y);
          const alvo = perto < 70 ? 0 : Math.max(0, Math.min(1, (progresso - 0.35 - y / h * 0.9) * 2.4));
          estado[i] = (estado[i] ?? alvo) + (alvo - (estado[i] ?? alvo)) * Math.min(1, dt * 7);
          const v = estado[i];
          if (v < 0.98) {
            const r = P * 0.62 * Math.sqrt(luz[i]) * Math.min(1, progresso * 2.4);
            g.fillStyle = luz[i] > 0.5 ? "#ffcb0c" : "#fff";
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

  // src/rotinas.ts
  var ROTINAS = [
    ["Executar tarefas pedidas no painel", 17280, "a cada 5 segundos"],
    ["Vigiar as filas de impressão", 1440, "a cada minuto"],
    ["Medir a saúde do servidor", 1440, "a cada minuto"],
    ["Aplicar frente e verso", 1440, "a cada minuto"],
    ["Exportar códigos de auditoria", 720, "a cada 2 minutos"],
    ["Atualizar nomes de usuários", 288, "a cada 5 minutos"],
    ["Reconhecer impressoras novas", 288, "a cada 5 minutos"],
    ["Conferir o código na folha", 144, "a cada 10 minutos"],
    ["Fazer diagnóstico completo", 96, "a cada 15 minutos"],
    ["Ler o contador das impressoras", 24, "a cada hora"],
    ["Conferir as cópias de segurança", 4, "4 vezes por dia"],
    ["Copiar os dados", 5, "5 vezes por dia"],
    ["Limpar filas e apagar registros antigos", 2, "toda madrugada"],
    ["Revisar cadastros de usuários", 1, "uma vez por dia"],
    ["Testar a restauração", 1 / 7, "uma vez por semana"],
    ["Enviar relatórios", 1 / 7 + 1 / 30, "semanal e mensal"]
  ];
  function iniciarRotinas() {
    const c = $("relogio"), porDia = ROTINAS.reduce((s, r) => s + r[1], 0), inicio = performance.now();
    let [g, l, h] = ajustar(c), foco = -1;
    new ResizeObserver(() => {
      [g, l, h] = ajustar(c);
    }).observe(c);
    $("por-dia").textContent = numero(Math.floor(porDia / 1e3) * 1e3);
    const itens = ROTINAS.map(([n, , f], i) => {
      const li = el("li"), b = el("button");
      b.append(el("b", n), el("span", f));
      b.onpointerenter = b.onfocus = () => {
        foco = i;
      };
      b.onpointerleave = b.onblur = () => {
        foco = -1;
      };
      li.append(b);
      $("rotinas").append(li);
      return li;
    });
    animar(c, (_, t) => {
      const cx = l / 2, cy = h / 2, R = Math.min(l, h) / 2 - 8, r0 = R * 0.4, passo = (R - r0) / ROTINAS.length, giro = calmo ? 0 : t * 0.05, vivo = performance.now() / 1e3;
      g.clearRect(0, 0, l, h);
      ROTINAS.forEach(([, vezes], i) => {
        const r = R - i * passo - passo / 2, marcas = Math.max(1, Math.min(180, Math.round(vezes))), anda = vivo * vezes / 86400 % 1, bate = vezes > 700 && anda < 0.25, claro = foco < 0 || foco === i;
        g.lineWidth = passo * (foco === i ? 0.95 : 0.6);
        g.globalAlpha = claro ? 1 : 0.22;
        g.strokeStyle = bate && !calmo ? "#fff" : i < 4 ? "#ffcb0c" : i < 9 ? "#ffe27a" : "#8fb0ff";
        const abre = Math.PI * 2 / marcas;
        g.beginPath();
        for (let k = 0; k < marcas; k++) {
          const a = giro * (i % 2 ? -1 : 1) + k * abre - Math.PI / 2, w = Math.max(0.012, Math.min(abre * 0.5, 0.16));
          g.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
          g.arc(cx, cy, r, a, a + w);
        }
        g.stroke();
      });
      g.globalAlpha = 1;
      g.fillStyle = "#fff";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.font = `800 ${R * 0.2}px Anybody,Arial`;
      g.fillText(numero(Math.floor((performance.now() - inicio) / 1e3 * porDia / 86400)), cx, cy - R * 0.05);
      g.font = `${Math.max(12, R * 0.06)}px Schibsted,Arial`;
      g.fillText("tarefas desde que", cx, cy + R * 0.1);
      g.fillText("você abriu a página", cx, cy + R * 0.18);
      itens.forEach((li, i) => li.classList.toggle("on", i === foco));
    });
  }

  // src/trajetoria.ts
  var FORMAS = {
    circuito: (u) => [0, 0.8, 0.8, -0.5, -0.5, 0.5, 0.5, 0][Math.min(7, Math.floor(u * 8))],
    senoide: (u) => Math.sin(u * Math.PI * 6),
    pulso: (u) => {
      const v = u * 3 % 1;
      return v > 0.42 && v < 0.48 ? -0.45 : v >= 0.48 && v < 0.54 ? 1 : v >= 0.54 && v < 0.6 ? -0.7 : 0;
    },
    quadrada: (u) => (Math.floor(u * 6) % 2 ? 0.75 : -0.75) * (u > 0.02 && u < 0.98 ? 1 : 0),
    soma: (u) => Math.sin(u * Math.PI * 4) * 0.55 + Math.sin(u * Math.PI * 14) * 0.35,
    dente: (u) => u * 4 % 1 * 1.5 - 0.75,
    dados: (u) => [0, 0.2, 0.1, 0.45, 0.3, 0.6, 0.5, 0.95][Math.min(7, Math.floor(u * 8))]
  };
  function iniciarTrajetoria() {
    const area = $("fases"), caminho = $("fio"), sombra = $("fio-fundo"), svg2 = caminho.ownerSVGElement, fases = [...area.querySelectorAll(".fase")];
    let total = 0;
    const montar = () => {
      const topo = area.getBoundingClientRect().top, alto = area.offsetHeight, larg = svg2.clientWidth, meio = larg / 2, amp = larg * 0.36;
      svg2.setAttribute("viewBox", `0 0 ${larg} ${alto}`);
      let d = `M${meio} 0`;
      fases.forEach((f) => {
        const r = f.getBoundingClientRect(), y0 = r.top - topo, faixa = Math.min(r.height * 0.72, 330), forma = FORMAS[f.dataset.onda];
        d += `L${meio} ${y0.toFixed(1)}`;
        const n = 150;
        for (let i = 0; i <= n; i++) d += `L${(meio + forma(i / n) * amp * Math.min(1, i / 6, (n - i) / 6)).toFixed(1)} ${(y0 + 14 + i / n * faixa).toFixed(1)}`;
      });
      d += `L${meio} ${alto}`;
      caminho.setAttribute("d", d);
      sombra.setAttribute("d", d);
      total = caminho.getTotalLength();
      caminho.style.strokeDasharray = `${total}`;
      rolar();
    };
    const rolar = () => {
      const r = area.getBoundingClientRect(), p = calmo ? 1 : Math.max(0, Math.min(1, (innerHeight * 0.62 - r.top) / r.height));
      let a = 0, b = total;
      const alvo = p * r.height;
      for (let i = 0; i < 16; i++) {
        const m = (a + b) / 2;
        if (caminho.getPointAtLength(m).y < alvo) a = m;
        else b = m;
      }
      caminho.style.strokeDashoffset = String(total - (p >= 1 ? total : a));
      fases.forEach((f) => f.classList.toggle("acesa", f.getBoundingClientRect().top < innerHeight * 0.62));
    };
    let marcado = false;
    addEventListener("scroll", () => {
      if (marcado) return;
      marcado = true;
      requestAnimationFrame(() => {
        marcado = false;
        const r = area.getBoundingClientRect();
        if (r.bottom > -200 && r.top < innerHeight + 200) rolar();
      });
    }, { passive: true });
    new ResizeObserver(montar).observe(area);
    montar();
  }

  // src/visao.ts
  var L = 192;
  var A = 240;
  var CEL = 6;
  var pintar = (s, i, r, g, b) => {
    s[i * 4] = r;
    s[i * 4 + 1] = g;
    s[i * 4 + 2] = b;
    s[i * 4 + 3] = 255;
  };
  function lbp(z, i) {
    const c = z[i];
    return +(z[i - L - 1] >= c) << 7 | +(z[i - L] >= c) << 6 | +(z[i - L + 1] >= c) << 5 | +(z[i + 1] >= c) << 4 | +(z[i + L + 1] >= c) << 3 | +(z[i + L] >= c) << 2 | +(z[i + L - 1] >= c) << 1 | +(z[i - 1] >= c);
  }
  var dentro = (i) => {
    const x = i % L, y = i / L | 0;
    return x > 0 && y > 0 && x < L - 1 && y < A - 1;
  };
  var ETAPAS = [
    { nome: "Imagem", texto: "O que a pessoa vê. Para a máquina, são só números de cor.", filtro: (_, s, c) => s.set(c) },
    { nome: "Cinza", texto: "A cor sai de cena. Sobra um número por ponto, de 0 a 255.", filtro: (z, s) => {
      for (let i = 0; i < z.length; i++) pintar(s, i, z[i], z[i], z[i]);
    } },
    { nome: "Bordas", texto: "O filtro de Sobel marca onde a luz muda de repente. É assim que surgem os contornos.", filtro: (z, s) => {
      for (let i = 0; i < z.length; i++) {
        if (!dentro(i)) {
          pintar(s, i, 42, 43, 48);
          continue;
        }
        const x = z[i - L + 1] + 2 * z[i + 1] + z[i + L + 1] - z[i - L - 1] - 2 * z[i - 1] - z[i + L - 1], y = z[i + L - 1] + 2 * z[i + L] + z[i + L + 1] - z[i - L - 1] - 2 * z[i - L] - z[i - L + 1], m = Math.min(1, Math.hypot(x, y) / 300);
        pintar(s, i, 42 + 213 * m, 43 + 160 * m, 48 - 36 * m);
      }
    } },
    { nome: "Textura", texto: "Cada ponto é comparado com seus 8 vizinhos. O desenho resiste a mudanças de luz.", filtro: (z, s) => {
      for (let i = 0; i < z.length; i++) {
        const v = dentro(i) ? lbp(z, i) : 0;
        pintar(s, i, v, v, v);
      }
    } },
    { nome: "Assinatura", texto: "A imagem vira gráficos por região. É isso que o reconhecedor LBPH compara, e não a foto.", filtro: (z, s) => {
      const lw = L / CEL, ah = A / CEL;
      for (let i = 0; i < z.length; i++) pintar(s, i, 11, 77, 255);
      for (let cy = 0; cy < CEL; cy++) for (let cx = 0; cx < CEL; cx++) {
        const q = new Array(16).fill(0);
        for (let y = cy * ah + 1; y < (cy + 1) * ah - 1; y++) for (let x = cx * lw + 1; x < (cx + 1) * lw - 1; x++) q[lbp(z, y * L + x) >> 4]++;
        const topo = Math.max(...q);
        q.forEach((v, k) => {
          const alt = Math.round(v / topo * (ah - 7));
          for (let y = 0; y < alt; y++) for (let x = 0; x < 1; x++) pintar(s, ((cy + 1) * ah - 3 - y) * L + cx * lw + 1 + Math.floor(k * (lw - 2) / 16) + x, 255, 203, 12);
        });
      }
    } }
  ];
  function iniciarVisao() {
    const c = $("lente"), g = c.getContext("2d"), texto = $("visao-texto"), camera = $("camera"), video = document.createElement("video"), foto = new Image();
    c.width = L;
    c.height = A;
    video.playsInline = true;
    video.muted = true;
    const apoio = document.createElement("canvas");
    apoio.width = L;
    apoio.height = A;
    const ag = apoio.getContext("2d", { willReadFrequently: true }), antes = g.createImageData(L, A), depois = g.createImageData(L, A), cinza = new Uint8ClampedArray(L * A);
    let etapa = 0, anterior = 0, varre = 1, fluxo = null, pronta = false, auto = 0, tocou = false;
    const botoes = ETAPAS.map((e, i) => {
      const b = document.createElement("button");
      b.textContent = e.nome;
      b.onclick = () => {
        tocou = true;
        ir(i);
      };
      $("etapas-visao").append(b);
      return b;
    });
    const ir = (i) => {
      if (i !== etapa) {
        anterior = etapa;
        etapa = i;
        varre = calmo ? 1 : 0;
      }
      texto.textContent = ETAPAS[i].texto;
      botoes.forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
    };
    const parar = () => {
      fluxo?.getTracks().forEach((t) => t.stop());
      fluxo = null;
      camera.textContent = "Usar minha câmera";
    };
    camera.onclick = async () => {
      if (fluxo) {
        parar();
        return;
      }
      try {
        fluxo = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: 640 }, audio: false });
        video.srcObject = fluxo;
        await video.play();
        camera.textContent = "Desligar a câmera";
        if (!etapa) ir(2);
      } catch {
        texto.textContent = "A câmera não foi liberada. Você pode seguir com a foto.";
      }
    };
    addEventListener("pagehide", parar);
    const ler = () => {
      const f = fluxo && video.videoWidth ? video : foto, w = f === video ? video.videoWidth : foto.width, h = f === video ? video.videoHeight : foto.height, k = Math.min(w / L, h / A), sw = L * k, sh = A * k;
      ag.setTransform(f === video ? -1 : 1, 0, 0, 1, f === video ? L : 0, 0);
      ag.drawImage(f, (w - sw) / 2, f === video ? (h - sh) / 2 : 0, sw, sh, 0, 0, L, A);
      const d = ag.getImageData(0, 0, L, A).data;
      for (let i = 0; i < cinza.length; i++) cinza[i] = d[i * 4] * 0.299 + d[i * 4 + 1] * 0.587 + d[i * 4 + 2] * 0.114;
      return d;
    };
    foto.onload = () => {
      pronta = true;
    };
    foto.src = "imagens/henrique.jpg";
    ir(0);
    let sujo = true;
    animar(c, (dt) => {
      if (!pronta) return;
      if (!tocou && !calmo && (auto += dt) > 2.6) {
        auto = 0;
        ir((etapa + 1) % ETAPAS.length);
      }
      if (varre >= 1 && !fluxo && !sujo) return;
      sujo = varre < 1;
      varre = Math.min(1, varre + dt * 1.1);
      const cor = ler();
      ETAPAS[etapa].filtro(cinza, depois.data, cor);
      const corte = Math.round(varre * A);
      g.putImageData(depois, 0, 0);
      if (varre < 1) {
        ETAPAS[anterior].filtro(cinza, antes.data, cor);
        g.putImageData(antes, 0, 0, 0, corte, L, A - corte);
        g.fillStyle = "#ffcb0c";
        g.fillRect(0, corte - 1, L, 2);
      }
    });
  }

  // src/main.ts
  var STACK = [
    ["PowerShell", "Avisos sonoros do hospital e rotinas do Windows", null],
    ["Python", "Previsão de cancelamento, D.U.L.C.E., painel do nvCUPS e automação de chamados", /python/],
    ["Java e Kotlin", "Formação de 440 h e bootcamp de back-end com Spring", /java|kotlin|spring|junit/],
    ["Cloud", "Certificação Oracle Cloud e formação em AWS", /aws|cloud|nuvem|amazon/],
    ["Linux", "Servidores Ubuntu em casa e no trabalho", /linux/],
    ["Aprendizado de máquina", "Previsão de cancelamento, FinSight AI e D.U.L.C.E.", /machine learning|deep|neurais|inteligencia artificial|svm|geneticos|\bia\b|\bai\b/],
    ["Redes e segurança", "Firewall pfSense, VPN e backup cifrado", /rede|pfsense|protocolos|seguranca/],
    ["Containers", "nvCUPS, com produção e testes separados", /docker|container/],
    ["SQL", "PostgreSQL no D.U.L.C.E. e no nvCUPS, SQLite no Aton", /sql/],
    ["Visão computacional", "Reconhecimento facial e OCR com OpenCV, TensorFlow e Keras", /visao computacional/],
    ["Eletrônica", "Bancada, conserto de nobreaks e curso na Leiaut", /eletronica|eletrica|hardware/],
    ["Power BI", "Limpeza, modelagem e dashboards em curso", /power bi|kpis/],
    ["Git e GitHub", "Versão e deploy dos servidores", /\bgit/],
    ["TypeScript, HTML e CSS", "Este site e 276 h de front-end", /front-end|aplicacao web/],
    ["Virtualização", "Proxmox no laboratório próprio", null]
  ];
  function ligarAreas(palco) {
    const caixa = $("areas"), botoes = Object.entries(AREAS).map(([a, cor]) => {
      const b = el("button", null, "chip"), i = el("i");
      i.style.background = cor;
      b.append(i, a);
      b.setAttribute("aria-pressed", "false");
      b.onclick = () => {
        const liga = b.getAttribute("aria-pressed") !== "true";
        botoes.forEach((x) => x.setAttribute("aria-pressed", "false"));
        b.setAttribute("aria-pressed", String(liga));
        palco.filtrar(liga ? a : null);
        palco.irPara(liga ? 1 : 0);
      };
      caixa.append(b);
      return b;
    });
  }
  function montarStack(dados) {
    const linhas = STACK.map(([t, u, re]) => ({ t, u, n: re ? dados.filter((d) => re.test(semAcento(d.titulo))).length : 0 })), maior = Math.max(...linhas.map((l) => l.n));
    linhas.forEach(({ t, u, n }) => {
      const li = el("li"), b = el("i");
      b.style.setProperty("--v", n / maior * 100 + "%");
      li.append(el("b", t), el("em", n ? `${n} ${n > 1 ? "formações" : "formação"}` : "Na prática"), b, el("span", u));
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
  iniciarNobreak();
  iniciarEnergia();
  iniciarRetrato();
  iniciarMarca();
  iniciarRotinas();
  iniciarAvisos();
  iniciarVisao();
  void document.fonts.ready.then(iniciarTrajetoria);
  Promise.all([carregar("certificados"), document.fonts?.ready]).then(([dados]) => {
    ligarAreas(new Palco($("palco"), dados));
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
