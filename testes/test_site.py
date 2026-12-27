"""
Testes do site publicado, só com a biblioteca padrão do Python.

Uso, na raiz do projeto: python3 -m unittest discover -s testes
"""
import re
import sys
import unittest
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / "ferramentas"))

from site_gerador import Montador  # noqa: E402


class Leitor(HTMLParser):
    """Guarda as etiquetas de uma página, na ordem em que aparecem."""

    def __init__(self, texto: str) -> None:
        super().__init__()
        self.etiquetas: list[tuple[str, dict]] = []
        self.feed(texto)

    def handle_starttag(self, tag, attrs):
        self.etiquetas.append((tag, dict(attrs)))

    def todos(self, nome: str) -> list[dict]:
        return [a for tag, a in self.etiquetas if tag == nome]

    def ids(self) -> list[str]:
        return [a["id"] for _, a in self.etiquetas if "id" in a]


class TesteDoSite(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.montador = Montador()
        cls.gerados = cls.montador.montar()
        cls.paginas = {n: Leitor(t) for n, t in cls.gerados.items() if n.endswith(".html")}

    def test_publicado_corresponde_ao_conteudo(self):
        for nome, texto in self.gerados.items():
            with self.subTest(nome):
                atual = (RAIZ / nome).read_text(encoding="utf-8")
                self.assertTrue(atual == texto, "desatualizado: rode npm run montar")

    def test_links_internos_levam_a_algum_lugar(self):
        for origem, pagina in self.paginas.items():
            for link in pagina.todos("a"):
                destino = urlsplit(link["href"])
                if destino.scheme:
                    continue
                with self.subTest(origem=origem, destino=link["href"]):
                    alvo = destino.path or origem
                    self.assertTrue((RAIZ / alvo).exists())
                    if destino.fragment:
                        self.assertIn(destino.fragment, self.paginas[alvo].ids())

    def test_imagens_existem_e_tem_descricao(self):
        for nome, pagina in self.paginas.items():
            for imagem in pagina.todos("img"):
                with self.subTest(pagina=nome, imagem=imagem["src"]):
                    self.assertTrue((RAIZ / imagem["src"]).exists())
                    self.assertIn("alt", imagem)
                    self.assertTrue(imagem.get("width") and imagem.get("height"), "sem tamanho, a página pula")

    def test_estrutura_de_cada_pagina(self):
        for nome, pagina in self.paginas.items():
            with self.subTest(nome):
                self.assertEqual(len(pagina.todos("h1")), 1)
                self.assertEqual(len(pagina.todos("main")), 1)
                self.assertEqual(len(pagina.ids()), len(set(pagina.ids())), "id repetido")

    def test_titulos_e_descricoes_sao_unicos(self):
        paginas = self.montador.site.paginas
        self.assertEqual(len({p.titulo for p in paginas}), len(paginas))
        self.assertEqual(len({p.descricao for p in paginas}), len(paginas))

    def test_modo_offline_so_cita_arquivos_que_existem(self):
        for arquivo in re.findall(r'^\s+"([^"]+)"', self.gerados["sw.js"], re.M):
            with self.subTest(arquivo):
                self.assertTrue((RAIZ / arquivo).exists())

    def test_impressao_mostra_so_o_curriculo(self):
        """A capa já saiu no PDF uma vez. Tudo o que não é currículo precisa ficar escondido."""
        estilo = (RAIZ / "assets" / "estilo.css").read_text(encoding="utf-8")
        impressao = estilo.split("@media print {", 1)[1]
        escondidos = impressao.split("display: none", 1)[0]
        for seletor in ("main:has(> #curriculo) > :not(#curriculo)", "body:has(#curriculo) > :not(main)"):
            with self.subTest(seletor):
                self.assertIn(seletor, escondidos)

    def test_nada_sensivel_foi_publicado(self):
        proibidos = {
            "endereço de rede interna": r"\b(?:10|192\.168|172\.(?:1[6-9]|2\d|3[01]))(?:\.\d{1,3}){2,3}\b",
            "CPF": r"\b\d{3}\.\d{3}\.\d{3}-\d{2}\b",
            "e-mail exposto a robôs": r"[\w.]+@[\w-]+\.(?:com|org|gov)(?:\.br)?\b",
        }
        arquivos = [*self.gerados.items(), *((f.name, f.read_text(encoding="utf-8")) for f in (RAIZ / "dados").glob("*.json"))]
        for nome, texto in arquivos:
            for tipo, padrao in proibidos.items():
                with self.subTest(arquivo=nome, tipo=tipo):
                    self.assertIsNone(re.search(padrao, texto))


if __name__ == "__main__":
    unittest.main()
