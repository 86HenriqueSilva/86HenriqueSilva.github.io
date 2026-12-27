"""
Monta o site inteiro na memória e só depois grava.

Padrões usados:
- Template Method: `montar()` fixa a ordem das etapas, igual para todas as páginas.
- Tabela de componentes: cada {{marcador}} do conteúdo aponta para uma função.

Montar na memória permite que os testes confiram se o que está publicado
corresponde ao conteúdo, sem escrever nada em disco.
"""
from __future__ import annotations

import hashlib
import json
import re

from . import componentes as c
from .modelos import CONTEUDO, MOLDES, RAIZ, Pagina, Site, carregar_site

MARCADOR = re.compile(r"\{\{(\w+)\}\}")


def preencher(molde: str, valores: dict[str, str]) -> str:
    """Troca os marcadores. Marcador sem valor é erro, para nada sair incompleto."""
    def valor(m: re.Match) -> str:
        if m[1] not in valores:
            raise KeyError(f"marcador sem valor: {m[1]}")
        return valores[m[1]]

    return MARCADOR.sub(valor, molde)


class Montador:
    PASTAS_COM_VERSAO = ("assets", "dados")

    def __init__(self, site: Site | None = None) -> None:
        self.site = site or carregar_site()
        self.versao = self._calcular_versao()

    def montar(self) -> dict[str, str]:
        """Devolve {arquivo: conteúdo} de tudo o que é gerado."""
        saida = {p.arquivo: self._pagina(p) for p in self.site.paginas}
        saida["sitemap.xml"] = self._mapa()
        saida["robots.txt"] = self._robos()
        saida["sw.js"] = self._offline()
        return saida

    def gravar(self) -> list[str]:
        arquivos = self.montar()
        for nome, texto in arquivos.items():
            (RAIZ / nome).write_text(texto, encoding="utf-8")
        return list(arquivos)

    # ---- etapas -------------------------------------------------------------

    def _calcular_versao(self) -> str:
        """Muda sozinha quando um estilo, script ou dado muda. É o que evita cache antigo."""
        resumo = hashlib.sha256()
        for pasta in self.PASTAS_COM_VERSAO:
            for arquivo in sorted((RAIZ / pasta).iterdir()):
                resumo.update(arquivo.name.encode() + arquivo.read_bytes())
        return resumo.hexdigest()[:10]

    def _corpo(self, pagina: Pagina) -> str:
        texto = (CONTEUDO / "paginas" / pagina.arquivo).read_text(encoding="utf-8").strip()
        fabricas = {
            "contato": lambda: c.parte("contato"),
            "curriculo": lambda: c.parte("curriculo"),
            "competencias": c.competencias,
            "experiencia": c.experiencia,
            "controles": c.controles,
            "convite": lambda: c.convite(self.site, pagina),
            **{nome: (lambda lista=lista: lista) for nome, lista in c.atividades().items()},
        }
        return preencher(texto, {nome: fabricas[nome]() for nome in set(MARCADOR.findall(texto))})

    def _pagina(self, pagina: Pagina) -> str:
        familia = self.site.familias[pagina.familia]
        menu = self.site.menus[pagina.menu or pagina.familia]
        valores = {
            "id": pagina.id,
            "titulo": pagina.titulo,
            "titulo_social": pagina.tituloSocial or pagina.titulo,
            "descricao": pagina.descricao,
            "url": f"{self.site.endereco}/{pagina.caminho}",
            "endereco": self.site.endereco,
            "versao": self.versao,
            "classe": familia.classe,
            "estilos": "\n".join(f'<link rel="stylesheet" href="assets/{e}.css?v={self.versao}">' for e in familia.estilos),
            "dados_estruturados": c.dados_estruturados(pagina),
            "menu_rotulo": menu.rotulo,
            "menu": c.links_do_menu(menu, pagina),
            "corpo": self._corpo(pagina),
        }
        return preencher((MOLDES / "pagina.html").read_text(encoding="utf-8"), valores)

    def _mapa(self) -> str:
        enderecos = "".join(f"  <url><loc>{self.site.endereco}/{p.caminho}</loc></url>\n" for p in self.site.paginas)
        return (
            '<?xml version="1.0" encoding="UTF-8"?>\n'
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
            f"{enderecos}</urlset>\n"
        )

    def _robos(self) -> str:
        return f"User-agent: *\nAllow: /\nDisallow: /conteudo/\nDisallow: /moldes/\nSitemap: {self.site.endereco}/sitemap.xml\n"

    def _offline(self) -> str:
        """Lista do que funciona sem internet: páginas, estilos, scripts, fontes, dados e imagens usadas."""
        fixos = ["./", "icone.svg", *(p.arquivo for p in self.site.paginas)]
        pastas = [("assets", "*"), ("fontes", "*.woff2"), ("dados", "*.json"), ("imagens", "*.jpg")]
        arquivos = [f"{pasta}/{a.name}" for pasta, filtro in pastas for a in sorted((RAIZ / pasta).glob(filtro))]
        lista = json.dumps(fixos + arquivos, ensure_ascii=False, indent=2)
        return preencher((MOLDES / "sw.js").read_text(encoding="utf-8"), {"versao": self.versao, "arquivos": lista})
