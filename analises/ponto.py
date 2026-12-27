"""
Simula um mês de ponto em uma empresa fictícia e responde: a pessoa bateu ou não bateu?

São três tabelas: o que se esperava (escala), o que os relógios guardaram (batidas) e o que
chegou à folha. A semente é fixa, então qualquer pessoa chega à mesma base. O SQL exibido
na página é lido do mesmo arquivo executado aqui.

Uso: pip install duckdb && python3 analises/ponto.py
"""
from __future__ import annotations

import json
import random
from pathlib import Path

from gerar import SAIDA, Estudo

RELOGIOS = ["Portaria", "Recepção", "1º andar", "2º andar", "Garagem"]
PESSOAS = ["Ana", "Bruno", "Carla", "Davi", "Elisa", "Fábio", "Gabi", "Hugo", "Iara", "João", "Lia", "Miguel",
           "Nina", "Otávio", "Paula", "Rui", "Sofia", "Tiago", "Vera", "Yuri"]
# Chance de a marcação se perder entre o relógio e a folha. Um deles falha bem mais, de propósito.
PERDA = {"Garagem": 0.09}
PERDA_COMUM = 0.004
ESQUECEU = 0.006

TABELAS = """
CREATE TABLE esperadas (pessoa TEXT, dia INT, tipo TEXT);
CREATE TABLE batidas   (pessoa TEXT, dia INT, tipo TEXT, hora TEXT, relogio TEXT);
CREATE TABLE folha     (pessoa TEXT, dia INT, tipo TEXT);
"""


def simular() -> tuple[list, list, list]:
    sorteio = random.Random(2026)
    esperadas, batidas, folha = [], [], []
    for i, pessoa in enumerate(PESSOAS):
        for dia in range(1 + i % 2, 31, 2):
            for tipo, base in (("Entrada", 7 * 60), ("Saída", 19 * 60)):
                esperadas.append([pessoa, dia, tipo])
                if sorteio.random() < ESQUECEU:
                    continue
                minuto = base + sorteio.randint(-12, 12)
                relogio = sorteio.choice(RELOGIOS)
                batidas.append([pessoa, dia, tipo, f"{minuto // 60:02d}:{minuto % 60:02d}", relogio])
                if sorteio.random() >= PERDA.get(relogio, PERDA_COMUM):
                    folha.append([pessoa, dia, tipo])
    return esperadas, batidas, folha


def pendencias(estudo: Estudo) -> list[dict]:
    """Cada marcação que falta na folha, com o relógio que a guardou, se houver."""
    linhas = estudo.banco.execute("""
        SELECT e.pessoa, e.dia, e.tipo, b.hora, b.relogio
        FROM esperadas e
        LEFT JOIN folha f   USING (pessoa, dia, tipo)
        LEFT JOIN batidas b USING (pessoa, dia, tipo)
        WHERE f.pessoa IS NULL
        ORDER BY e.dia, e.pessoa""").fetchall()
    return [dict(zip(("pessoa", "dia", "tipo", "hora", "relogio"), linha)) for linha in linhas]


def main() -> None:
    estudo = Estudo("ponto", TABELAS)
    for tabela, linhas in zip(("esperadas", "batidas", "folha"), simular()):
        marcas = ", ".join("?" * len(linhas[0]))
        estudo.banco.executemany(f"INSERT INTO {tabela} VALUES ({marcas})", linhas)
    dados = {"consultas": estudo.executar(), "relogios": RELOGIOS, "pendencias": pendencias(estudo)}
    (SAIDA / "ponto.json").write_text(json.dumps(dados, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    for nome, consulta in dados["consultas"].items():
        print(nome, consulta["linhas"])
    print(len(dados["pendencias"]), dados["pendencias"])


if __name__ == "__main__":
    main()
