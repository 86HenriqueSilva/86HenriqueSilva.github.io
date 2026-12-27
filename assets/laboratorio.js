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

  // src/componentes/churn.ts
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
        g.fillStyle = real[i] ? "#e5361f" : dentro ? claro : neutro;
        const s = p * (borda ? 0.95 : dentro ? 0.8 : 0.5), x = (i % cols + 0.5) * p, y = (Math.floor(i / cols) + 0.5) * p;
        g.fillRect(x - s / 2, y - s / 2, s, s);
      }
      g.globalAlpha = 1;
    });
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

  // src/calculos/margem.ts
  var CAUSAS = ["mix", "preco", "desconto", "custo"];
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

  // src/componentes/margem.ts
  var margem = (c) => resultado(c).margem;
  var NOMES = [
    ["mix", "Venda mudou"],
    ["preco", "Preço"],
    ["desconto", "Descontos"],
    ["custo", "Farinha"]
  ];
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

  // src/componentes/relatorio.ts
  var ANTES = [
    ["Ana Exemplo", "27", "Particular", "consulta 01", "300", ""],
    ["Bruno Modelo", "53", "Azul - Parceira", "CONSULTA A1", "115", ""],
    ["Carla Amostra", "71", "Convênio Sol", "consulta 03", "100", ""],
    ["Ana Exemplo", "27", "Particular", "Exame", "180", ""],
    ["Davi Teste", "41", "Convênio Lua", "Consulta 02", "115", ""]
  ];
  var DEPOIS = [
    ["P-df0616dd", "18 a 39", "Particular", "Consulta", "300", "Clínica"],
    ["P-4141ff5e", "40 a 59", "Azul - Parceira", "Consulta", "115", "Parceira"],
    ["P-83e58b5d", "60 ou mais", "Convênio Sol", "Consulta", "100", "Cooperativa"],
    ["P-df0616dd", "18 a 39", "Particular", "Exame", "180", "Clínica"],
    ["P-0af88012", "40 a 59", "Convênio Lua", "Consulta", "115", "Cooperativa"]
  ];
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

  // src/paginas/laboratorio.ts
  iniciarContato();
  iniciarNobreak();
  iniciarMargem();
  iniciarRelatorio();
  carregar("churn").then(iniciarChurn).catch((e) => {
    $("contatos").textContent = e.message;
  });
})();
