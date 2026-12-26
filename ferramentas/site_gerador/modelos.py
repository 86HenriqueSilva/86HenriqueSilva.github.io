"""O que o gerador sabe sobre o site. Tudo vem de conteudo/site.json."""
from __future__ import annotations

import json
from dataclasses import dataclass, field
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
CONTEUDO = RAIZ / "conteudo"
MOLDES = RAIZ / "moldes"


@dataclass(frozen=True)
class Familia:
    """Grupo de páginas com a mesma aparência."""
    classe: str
    estilos: list[str]


@dataclass(frozen=True)
class Menu:
    rotulo: str
    itens: list[tuple[str, str]]


@dataclass(frozen=True)
class Pagina:
    id: str
    titulo: str
    descricao: str
    familia: str
    tituloSocial: str = ""
    menu: str = ""
    atalhos: list[str] = field(default_factory=list)

    @property
    def arquivo(self) -> str:
        return f"{self.id}.html"

    @property
    def caminho(self) -> str:
        """Endereço público: a página inicial responde na raiz."""
        return "" if self.id == "index" else self.arquivo


@dataclass(frozen=True)
class Site:
    endereco: str
    familias: dict[str, Familia]
    menus: dict[str, Menu]
    paginas: list[Pagina]

    def pagina(self, id_: str) -> Pagina:
        return next(p for p in self.paginas if p.id == id_)


def ler_json(nome: str):
    return json.loads((CONTEUDO / f"{nome}.json").read_text(encoding="utf-8"))


def carregar_site() -> Site:
    bruto = ler_json("site")
    return Site(
        endereco=bruto["endereco"],
        familias={nome: Familia(**dados) for nome, dados in bruto["familias"].items()},
        menus={nome: Menu(m["rotulo"], [tuple(i) for i in m["itens"]]) for nome, m in bruto["menus"].items()},
        paginas=[Pagina(**dados) for dados in bruto["paginas"]],
    )
