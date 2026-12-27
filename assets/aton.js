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

  // src/componentes/coleta.ts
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
      escrever(fora ? `resultado ${i + 1}: sem resposta` : `resultado ${i + 1}: gravado`, fora ? "mau" : "");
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

  // src/paginas/aton.ts
  var DIAS = [
    ["Dom, 6", 4, 1],
    ["Seg, 7", 9, 9],
    ["Ter, 8", 9, 9],
    ["Qua, 9", 9, 9]
  ];
  var OUTRAS = ["Federal", "Mega-Sena"];
  function iniciarQueda() {
    const area = $("dias"), botao = $("religar"), log = $("log-queda");
    const coluna = (nome, total, faltam) => {
      const d = el("div"), q = el("div");
      d.append(el("h3", nome), q);
      area.append(d);
      return Array.from({ length: total }, (_, i) => {
        const s = q.appendChild(el("i"));
        if (i >= total - faltam) s.className = "falta";
        return s;
      });
    };
    const buracos = DIAS.map(([n, t, f]) => ({ nome: n, itens: coluna(n, t, f).slice(t - f) }));
    buracos.push({ nome: OUTRAS.join(" e "), itens: coluna("Outras", 2, 2) });
    const anotar = (t, c = "") => {
      log.append(el("li", t, c));
      while (log.children.length > 5) log.firstElementChild.remove();
    };
    const placar = (v) => {
      $("voltaram").textContent = String(v);
      $("faltam").textContent = String(30 - v);
    };
    anotar("servidor sem resposta", "mau");
    botao.onclick = () => {
      const voltar = botao.dataset.fim;
      if (voltar) {
        buracos.forEach(
          (b) => b.itens.forEach((i) => {
            i.className = "falta";
          })
        );
        placar(0);
        log.replaceChildren();
        anotar("servidor sem resposta", "mau");
        delete botao.dataset.fim;
        botao.textContent = "Religar o Aton";
        return;
      }
      botao.disabled = true;
      anotar("servidor ligado, procurando lacunas");
      const fila = buracos.flatMap(
        (b) => b.itens.map((i, k) => ({ i, nome: b.nome, fim: k === b.itens.length - 1, q: b.itens.length }))
      );
      let v = 0;
      const passo = () => {
        const f = fila.shift();
        if (!f) {
          anotar("base completa, D.U.L.C.E. liberado", "bom");
          botao.disabled = false;
          botao.dataset.fim = "1";
          botao.textContent = "Ver de novo";
          return;
        }
        f.i.className = "volta";
        placar(++v);
        if (f.fim) anotar(`${f.nome}: ${f.q} ${f.q > 1 ? "recuperados" : "recuperado"}`);
        setTimeout(passo, calmo ? 20 : 130);
      };
      setTimeout(passo, calmo ? 0 : 700);
    };
  }
  iniciarQueda();
  iniciarContato();
  iniciarNobreak();
  iniciarColeta();
})();
