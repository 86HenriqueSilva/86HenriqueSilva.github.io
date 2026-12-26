"""
Executa as consultas dos estudos e grava os resultados que o site mostra.

O SQL exibido na página é lido dos mesmos arquivos executados aqui, então o que
o visitante vê é exatamente o que gerou cada número.

Padrão Repository: a classe Estudo esconde o banco e entrega consultas prontas.

Uso
    pip install duckdb
    python3 analises/gerar.py TelecomX_Data_Final_Ajustado.csv
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

import duckdb

AQUI, SAIDA = Path(__file__).parent, Path(__file__).parent.parent / "dados"


class Estudo:
    """Uma base carregada em memória e as consultas de um arquivo .sql."""

    def __init__(self, nome: str, carga: str, parametros: list | None = None) -> None:
        self.nome, self.banco = nome, duckdb.connect()
        self.banco.execute(carga, parametros or [])
        texto = (AQUI / f"{nome}.sql").read_text(encoding="utf-8")
        blocos = re.split(r"^-- @", texto, flags=re.M)[1:]
        self.consultas = {b.split(":", 1)[0]: b.split("\n", 1)[1].strip() for b in blocos}

    def executar(self) -> dict:
        """Devolve, para cada consulta, o SQL, as colunas e as linhas."""
        saida = {}
        for nome, sql in self.consultas.items():
            r = self.banco.execute(sql)
            saida[nome] = {"sql": sql, "colunas": [c[0] for c in r.description],
                           "linhas": [[float(v) if hasattr(v, "as_tuple") else v for v in l] for l in r.fetchall()]}
        return saida


def cubo(estudo: Estudo) -> list:
    """Contagens por combinação de filtros. Vai para o navegador sem nenhum dado de cliente."""
    return [[*l[:-1], round(l[-1])] for l in estudo.banco.execute("""
        SELECT Tipo_Contrato, Tipo_Internet, Metodo_Pagamento, Suporte_Tecnico,
               CASE WHEN Meses_Contrato <= 6 THEN 0 WHEN Meses_Contrato <= 12 THEN 1
                    WHEN Meses_Contrato <= 24 THEN 2 WHEN Meses_Contrato <= 48 THEN 3 ELSE 4 END,
               COUNT(*), COUNT(*) FILTER (Evasao = 'Sim'), SUM(Valor_Mensal)
        FROM clientes GROUP BY ALL ORDER BY ALL""").fetchall()]


def main(base_clientes: str) -> None:
    telecom = Estudo("cancelamento", "CREATE TABLE clientes AS SELECT * FROM read_csv_auto(?)", [base_clientes])
    painel = json.loads((SAIDA / "nvcups.json").read_text(encoding="utf-8"))
    impressao = Estudo("impressao", "CREATE TABLE impressoes (dia DATE, setor TEXT, andar INT, frente_verso BOOLEAN, paginas INT)")
    impressao.banco.executemany("INSERT INTO impressoes VALUES (?, ?, ?, ?, ?)",
        [[d, i["setor"], i["andar"], i["duplex"], p] for i in painel["impressoras"]
         for d, p in zip(painel["dias"], painel["paginas"][i["id"]])])
    dados = {"cancelamento": telecom.executar(), "impressao": impressao.executar(), "cubo": cubo(telecom)}
    (SAIDA / "estudos.json").write_text(json.dumps(dados, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")


if __name__ == "__main__":
    main(sys.argv[1])
