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
  var calmo = matchMedia("(prefers-reduced-motion:reduce)").matches;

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

  // src/projetos/aton.ts
  var DIAS = [["Dom, 6", 4, 1], ["Seg, 7", 9, 9], ["Ter, 8", 9, 9], ["Qua, 9", 9, 9]];
  var OUTRAS = ["Federal", "Mega-Sena"];
  function iniciarQueda() {
    const area = $("dias"), botao = $("religar"), log = $("log");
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
        buracos.forEach((b) => b.itens.forEach((i) => {
          i.className = "falta";
        }));
        placar(0);
        log.replaceChildren();
        anotar("servidor sem resposta", "mau");
        delete botao.dataset.fim;
        botao.textContent = "Religar o Aton";
        return;
      }
      botao.disabled = true;
      anotar("servidor ligado, procurando lacunas");
      const fila = buracos.flatMap((b) => b.itens.map((i, k) => ({ i, nome: b.nome, fim: k === b.itens.length - 1, q: b.itens.length })));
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
})();
