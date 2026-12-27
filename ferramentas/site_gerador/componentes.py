"""Pedaços de HTML montados a partir de dados. Cada função devolve um texto e não grava nada."""
from __future__ import annotations

import json

from .modelos import CONTEUDO, Menu, Pagina, Site, ler_json


def parte(nome: str) -> str:
    return (CONTEUDO / "partes" / f"{nome}.html").read_text(encoding="utf-8").strip()


def links_do_menu(menu: Menu, atual: Pagina) -> str:
    def link(destino: str, nome: str) -> str:
        marca = ' aria-current="page"' if destino == atual.arquivo and atual.id != "index" else ""
        return f'<a href="{destino}"{marca}>{nome}</a>'

    return "".join(link(destino, nome) for destino, nome in menu.itens)


def competencias() -> str:
    def grupo(g: dict) -> str:
        itens = "".join(f"<div><dt>{i['nome']}</dt><dd>{i['prova']}</dd></div>" for i in g["itens"])
        return f"<div><h3>{g['grupo']}</h3><dl>{itens}</dl></div>"

    return "\n".join(grupo(g) for g in ler_json("competencias"))


def _lista(emprego: dict) -> str:
    itens = "".join(f"<li>{atividade}</li>" for atividade in emprego["atividades"])
    titulo = "O que faço lá" if emprego["periodo"].endswith("hoje") else "O que fiz lá"
    return f'<details class="feitos"><summary>{titulo}</summary><ul>{itens}</ul></details>'


def experiencia() -> str:
    return "\n".join(
        f"<li><b>{e['periodo']}</b><div><h3>{e['cargo']}</h3>"
        f'<p class="onde">{e["local"]}</p><p>{e["resumo"]}</p>{_lista(e)}</div></li>'
        for e in ler_json("experiencia")
    )


def atividades() -> dict[str, str]:
    """As mesmas atividades, uma lista por emprego, para encaixar na página da história: {{feitos_ior}} e outros."""
    return {f"feitos_{e['id']}": _lista(e) for e in ler_json("experiencia")}


def controles() -> str:
    return "\n".join(
        f'<div><label for="c-{c["id"]}">{c["nome"]} <b id="v-{c["id"]}"></b></label>'
        f'<input type="range" id="c-{c["id"]}" min="0" max="{c["maximo"]}" value="{c["valor"]}"></div>'
        for c in ler_json("cenario-margem")
    )


def convite(site: Site, pagina: Pagina) -> str:
    """Chamada final das páginas de projeto, com atalhos para os outros projetos."""
    nomes = dict(site.menus["projeto"].itens)
    atalhos = "".join(f'<a class="btn escuro" href="{i}.html">{nomes[f"{i}.html"]}</a>' for i in pagina.atalhos)
    return parte("convite").replace("{{atalhos}}", atalhos)


def dados_estruturados(pagina: Pagina) -> str:
    """Ficha para os buscadores (schema.org), só na página inicial."""
    if pagina.id != "index":
        return ""
    ficha = json.dumps(ler_json("pessoa"), ensure_ascii=False)
    return f'<script type="application/ld+json">{ficha}</script>'
