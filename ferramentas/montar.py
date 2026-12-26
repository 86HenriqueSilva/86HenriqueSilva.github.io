"""Gera as páginas do site. Uso, na raiz do projeto: python3 ferramentas/montar.py"""
from site_gerador import Montador

if __name__ == "__main__":
    print(f"{len(Montador().gravar())} arquivos gerados")
