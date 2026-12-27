"use strict";
(() => {
  // src/calculos/sessoes.ts
  var presas = (contas, sessaoAtual) => contas.filter((c) => c.mv && c.sessao !== sessaoAtual);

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

  // src/componentes/monitor.ts
  var RELOGIOS = [
    "Portaria",
    "Recepção",
    "1º andar",
    "2º andar",
    "3º andar",
    "4º andar",
    "5º andar",
    "Garagem",
    "Servidor"
  ];
  var MOMENTOS = [
    {
      hora: "13h40",
      estado: "OPOOOOOOP",
      leitura: "Todos respondem ao ping. Quem olhasse só isso diria que está tudo bem, mas dois não atendem."
    },
    {
      hora: "14h02",
      estado: "OPOOOOPOP",
      leitura: "Mais um parou de atender. Um defeito que se espalha não costuma ser do aparelho."
    },
    {
      hora: "14h32",
      estado: "XXXPOOPPP",
      leitura: "Três sumiram de vez, e só dois funcionam. O problema era a rede: um switch em loop derrubava tudo."
    }
  ];
  var TEXTO = {
    O: ["responde", "aberta", "bom"],
    P: ["responde", "fechada", "meio"],
    X: ["sem resposta", "fechada", "mau"]
  };
  function iniciarMonitor() {
    const tela = $("monitor-tela"), coluna = (t, n) => t.padEnd(n);
    const botoes = MOMENTOS.map((m) => {
      const b = el("button", m.hora);
      b.onclick = () => mostrar(m);
      $("momentos").append(b);
      return b;
    });
    const mostrar = (m) => {
      botoes.forEach((b) => b.setAttribute("aria-pressed", String(b.textContent === m.hora)));
      const vivos = [...m.estado].filter((e) => e !== "X").length, atendem = [...m.estado].filter((e) => e === "O").length;
      tela.replaceChildren(
        `${coluna("RELÓGIO", 10)}${coluna("ENDEREÇO", 12)}${coluna("PING", 13)}PORTA
`,
        ...RELOGIOS.flatMap((nome, i) => {
          const [ping, porta, classe] = TEXTO[m.estado[i]];
          return [
            `${coluna(nome, 10)}${coluna(`192.0.2.${50 + i}`, 12)}`,
            el("span", coluna(ping, 13), m.estado[i] === "X" ? "mau" : "bom"),
            el("span", porta, classe),
            "\n"
          ];
        }),
        `
Ping: ${vivos} de ${RELOGIOS.length}   Porta: ${atendem} de ${RELOGIOS.length}`
      );
      $("monitor-leitura").textContent = m.leitura;
    };
    mostrar(MOMENTOS[0]);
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

  // src/paginas/plantao.ts
  var NA_TELA = 4;
  var ESTACAO = [
    { usuario: "maria", sessao: 1, mv: true },
    { usuario: "joao", sessao: 2, mv: true },
    { usuario: "ana", sessao: 3, mv: false },
    { usuario: "voce", sessao: NA_TELA, mv: false }
  ];
  function iniciarEstacao() {
    let contas = ESTACAO.map((c) => ({ ...c }));
    const terminal = $("terminal"), abrir = $("abrir"), liberar = $("liberar");
    const situacao = (c) => c.sessao === NA_TELA ? c.mv ? "Na tela, com o MV aberto" : "Na tela, sem o MV" : c.mv ? "Tela bloqueada, MV aberto" : "Tela bloqueada, sem o MV";
    const desenhar = (recado) => {
      $("contas").replaceChildren(
        ...contas.map((c) => {
          const li = el("li");
          li.className = c.sessao === NA_TELA ? "ativa" : c.mv ? "parada" : "fora";
          li.append(el("b", c.sessao === NA_TELA ? "você" : c.usuario), el("span", situacao(c)));
          return li;
        })
      );
      $("mv").textContent = recado;
      const pronto = contas.some((c) => c.sessao === NA_TELA && c.mv);
      abrir.textContent = pronto ? "Recomeçar" : "Abrir o MV";
      liberar.disabled = !presas(contas, NA_TELA).length;
    };
    const recomecar = () => {
      contas = ESTACAO.map((c) => ({ ...c }));
      terminal.textContent = "PS> ";
      desenhar("Você entrou com a sua conta. Tente abrir o MV.");
    };
    abrir.onclick = () => {
      const minha = contas.find((c) => c.sessao === NA_TELA);
      if (minha.mv) return recomecar();
      const culpadas = presas(contas, NA_TELA).map((c) => c.usuario);
      if (culpadas.length) return desenhar(`O MV não abre. Ele ficou preso em ${culpadas.join(" e ")}.`);
      minha.mv = true;
      desenhar("O MV abriu. Pode trabalhar.");
    };
    liberar.onclick = () => {
      const alvo = presas(contas, NA_TELA);
      terminal.textContent = [
        "PS> .\\liberar-mv.ps1",
        `[INFO] Programa preso em ${alvo.length} outra(s) conta(s).`,
        ...alvo.map((c) => `[OK] Encerrado na sessão ${c.sessao}. A conta continua aberta.`)
      ].join("\n");
      alvo.forEach((c) => c.mv = false);
      desenhar("MV liberado, e nenhuma conta foi derrubada. Tente abrir de novo.");
    };
    recomecar();
  }
  iniciarEstacao();
  iniciarMonitor();
  iniciarContato();
  iniciarNobreak();
})();
