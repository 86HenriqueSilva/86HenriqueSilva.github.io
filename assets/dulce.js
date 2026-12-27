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

  // src/paginas/dulce.ts
  var ETAPAS = [
    [
      "Aton",
      "coleta",
      "O servidor de coleta confirma o resultado e grava no banco dele. O D.U.L.C.E. só tem permissão de leitura."
    ],
    [
      "Ingestor",
      "traz os dados",
      "A cada 15 minutos ele pergunta se há resultado novo, traz só a diferença e grava no PostgreSQL."
    ],
    [
      "Resumos",
      "calcula",
      "Recalcula frequências, intervalos e testes estatísticos sobre o histórico inteiro, já prontos para consulta."
    ],
    [
      "Auditor",
      "confere",
      "Compara as previsões gravadas antes com o que aconteceu e mostra, ao lado, o que o acaso teria feito."
    ],
    [
      "IA",
      "aprende",
      "Lê o histórico atualizado e registra a próxima previsão, com o nome do método e até onde ele tinha treinado."
    ],
    [
      "Relatório",
      "explica",
      "Envia por e-mail o que saiu, o que era raro e como cada método se saiu, em linguagem simples."
    ]
  ];
  function iniciarCiclo() {
    const lista = $("etapas"), detalhe = $("detalhe"), rodar = $("rodarCiclo");
    const botoes = ETAPAS.map(([nome, faz], i) => {
      const b = el("button");
      b.append(el("b", nome), el("span", faz));
      b.onclick = () => ver(i);
      lista.appendChild(el("li")).append(b);
      return b;
    });
    const ver = (i) => {
      botoes.forEach((b, j) => b.classList.toggle("on", j === i));
      detalhe.textContent = ETAPAS[i][2];
    };
    rodar.onclick = () => {
      rodar.disabled = true;
      botoes.forEach((b) => b.classList.remove("ok"));
      let i = 0;
      const passo = () => {
        if (i) botoes[i - 1].classList.add("ok");
        if (i === ETAPAS.length) {
          rodar.disabled = false;
          rodar.textContent = "Rodar de novo";
          botoes.forEach((b) => b.classList.remove("on"));
          detalhe.textContent = "Ciclo completo. Toque em uma etapa para saber mais.";
          return;
        }
        ver(i++);
        setTimeout(passo, calmo ? 600 : 1900);
      };
      passo();
    };
    ver(0);
  }
  var VALORES = 10;
  var TOTAL = 2e4;
  function iniciarCorrida() {
    const c = $("corrida"), botao = $("sortear"), veredito = $("veredito"), sorte = () => Math.floor(Math.random() * VALORES);
    let ultima = new Array(VALORES).fill(-1), recentes = [], n = 0, acertos = [0, 0, 0], linhas = [[], [], []], rodando = false;
    const metodos = [
      {
        nome: "Nêmesis",
        faz: "escolhe o mais atrasado",
        cor: "#e0361f",
        previsao: () => ultima.indexOf(Math.min(...ultima))
      },
      {
        nome: "Kairós",
        faz: "escolhe o mais frequente dos últimos 10",
        cor: "#0a56e8",
        previsao: () => {
          const q = new Array(VALORES).fill(0);
          recentes.forEach((r) => q[r]++);
          return q.indexOf(Math.max(...q));
        }
      },
      { nome: "Fortuna", faz: "escolhe ao acaso", cor: "#b27a00", previsao: sorte }
    ];
    const placares = metodos.map((m) => {
      const s = el("span"), i = el("i"), b = el("b", "0,0%");
      i.style.background = m.cor;
      s.append(i, `${m.nome}, ${m.faz}`, b);
      $("legenda").append(s);
      return b;
    });
    let [g, l, h] = ajustar(c);
    const desenhar = () => {
      const topo = 0.2, e = 46, y = (v) => h - 30 - Math.min(v, topo) / topo * (h - 48), x = (k) => e + k / TOTAL * (l - e - 8), tinta = getComputedStyle(document.body).color;
      g.clearRect(0, 0, l, h);
      g.font = "14px Schibsted,Arial";
      g.fillStyle = tinta;
      g.textAlign = "right";
      g.textBaseline = "middle";
      [0, 0.1, 0.2].forEach((v) => {
        g.globalAlpha = 0.8;
        g.fillText(`${Math.round(v * 100)}%`, e - 8, y(v));
        g.globalAlpha = v === 0.1 ? 0.9 : 0.2;
        g.strokeStyle = tinta;
        g.lineWidth = v === 0.1 ? 2 : 1;
        g.setLineDash(v === 0.1 ? [7, 6] : []);
        g.beginPath();
        g.moveTo(e, y(v));
        g.lineTo(l - 8, y(v));
        g.stroke();
      });
      g.setLineDash([]);
      g.globalAlpha = 1;
      g.fillText("10% é o acaso", l - 10, y(0.1) + 18);
      g.textBaseline = "alphabetic";
      g.fillText("20.000 rodadas", l - 8, h - 6);
      g.textAlign = "left";
      g.fillText("0", e, h - 6);
      linhas.forEach((p, m) => {
        if (!p.length) return;
        g.strokeStyle = metodos[m].cor;
        g.lineWidth = 3;
        g.lineJoin = "round";
        g.beginPath();
        p.forEach((v, k) => {
          const px = x((k + 1) * 50), py = y(v);
          k ? g.lineTo(px, py) : g.moveTo(px, py);
        });
        g.stroke();
      });
    };
    const sortearUm = () => {
      const p = metodos.map((m) => m.previsao()), r = sorte();
      p.forEach((v, m) => {
        if (v === r) acertos[m]++;
      });
      ultima[r] = n++;
      recentes.push(r);
      if (recentes.length > 10) recentes.shift();
      if (n % 50 === 0) acertos.forEach((a, m) => linhas[m].push(a / n));
    };
    const pct = (v) => (v * 100).toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + "%";
    const quadro = () => {
      const lote = calmo ? TOTAL : n < 2e3 ? 50 : 200;
      for (let k = 0; k < lote && n < TOTAL; k++) sortearUm();
      acertos.forEach((a, m) => {
        placares[m].textContent = pct(a / n);
      });
      desenhar();
      if (n < TOTAL) {
        veredito.textContent = `${n.toLocaleString("pt-BR")} rodadas. A distância entre eles vai diminuindo.`;
        requestAnimationFrame(quadro);
      } else {
        rodando = false;
        botao.disabled = false;
        botao.textContent = "Rodar de novo";
        veredito.textContent = "Os três terminam perto dos 10%. A pequena diferença que sobra é sorte: rode de novo e ela muda de dono.";
      }
    };
    botao.onclick = () => {
      if (rodando) return;
      rodando = true;
      botao.disabled = true;
      ultima = new Array(VALORES).fill(-1);
      recentes = [];
      n = 0;
      acertos = [0, 0, 0];
      linhas = [[], [], []];
      quadro();
    };
    new ResizeObserver(() => {
      [g, l, h] = ajustar(c);
      desenhar();
    }).observe(c);
    matchMedia("(prefers-color-scheme:dark)").onchange = desenhar;
  }
  iniciarCiclo();
  iniciarCorrida();
  iniciarContato();
  iniciarNobreak();
})();
