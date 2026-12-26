"""
Gera os dados do painel de demonstração do nvCUPS.

Por que existe
    O painel de verdade é interno e registra o trabalho de pessoas reais.
    Esta versão usa um prédio, setores e usuários inventados, para mostrar
    o que o sistema entrega sem expor ninguém.

Padrões usados
    Dataclass imutável para a configuração, Factory para as impressoras e
    uma única função de saída. A semente fixa torna o resultado reproduzível.

Uso
    python3 ferramentas/gerar_painel_nvcups.py
"""
from __future__ import annotations

import hashlib
import json
import math
import random
from dataclasses import asdict, dataclass
from datetime import date, timedelta
from pathlib import Path

SAIDA = Path(__file__).resolve().parent.parent / "dados" / "nvcups.json"


@dataclass(frozen=True)
class Config:
    """Parâmetros da simulação num lugar só."""
    semente: int = 2027
    dias: int = 90
    fim: date = date(2026, 12, 20)
    registros: int = 60


@dataclass(frozen=True)
class Impressora:
    """Uma impressora fictícia. `media` é o volume típico de páginas por dia útil."""
    id: str
    setor: str
    andar: int
    media: int
    duplex: bool
    toner: int
    plantao: bool  # setores de plantão imprimem também à noite e no fim de semana


def criar_parque(sorteio: random.Random) -> list[Impressora]:
    """Factory: monta o parque a partir de uma tabela simples."""
    base = [
        ("Recepção", 1, 310, True, True), ("Laboratório", 1, 270, True, True),
        ("Almoxarifado", 1, 90, False, False), ("Faturamento", 2, 420, True, False),
        ("Compras", 2, 120, False, False), ("Pessoal", 2, 150, True, False),
        ("Enfermaria A", 3, 240, True, True), ("Enfermaria B", 3, 225, False, True),
        ("Farmácia", 4, 380, True, True), ("Centro cirúrgico", 4, 160, False, True),
        ("Terapia intensiva", 5, 205, True, True), ("Tecnologia", 5, 40, True, False),
    ]
    return [Impressora(f"IMP-{i:02d}", s, a, m, d, sorteio.randint(8, 98), p)
            for i, (s, a, m, d, p) in enumerate(base, start=1)]


def paginas_do_dia(imp: Impressora, dia: date, sorteio: random.Random) -> int:
    """Volume do dia: menor no fim de semana, quase zero em setor administrativo."""
    fator = 1.0 if dia.weekday() < 5 else (0.62 if imp.plantao else 0.02)
    inicio_de_mes = 1.18 if dia.day <= 5 else 1.0  # fechamento costuma pesar
    return max(0, round(imp.media * fator * inicio_de_mes * sorteio.gauss(1, 0.13)))


def peso_da_hora(hora: int, plantao: bool) -> float:
    """Dois picos, manhã e tarde, com base noturna só nos plantões."""
    picos = math.exp(-((hora - 9.5) ** 2) / 5) + 0.85 * math.exp(-((hora - 15) ** 2) / 6)
    return picos + (0.10 if plantao else 0.0)


def codigo(texto: str) -> str:
    """Código curto e verificável, como o que sai carimbado na folha."""
    h = hashlib.sha256(texto.encode()).hexdigest().upper()
    return f"{h[:4]}-{h[4:8]}"


def criar_registros(parque: list[Impressora], cfg: Config, sorteio: random.Random) -> list[dict]:
    """Últimas impressões. Não há título de documento nem nome de pessoa."""
    tipos = ["Sistema de gestão", "Documento de texto", "Planilha", "PDF"]
    linhas = []
    for n in range(cfg.registros):
        imp = sorteio.choices(parque, [p.media for p in parque])[0]
        hora = sorteio.choices(range(24), [peso_da_hora(h, imp.plantao) for h in range(24)])[0]
        dia = cfg.fim - timedelta(days=sorteio.randint(0, 6))
        quando = f"{dia:%d/%m} {hora:02d}:{sorteio.randint(0, 59):02d}"
        linhas.append({"codigo": codigo(f"{n}{quando}"), "quando": quando, "ordem": f"{dia}{quando[6:]}",
                       "usuario": f"Usuário {sorteio.randint(1, 80):03d}", "impressora": imp.id,
                       "origem": sorteio.choices(tipos, [70, 12, 8, 10])[0],
                       "paginas": max(1, round(sorteio.expovariate(1 / 4)))})
    linhas.sort(key=lambda r: r.pop("ordem"), reverse=True)
    return linhas


def gerar(cfg: Config = Config()) -> dict:
    sorteio = random.Random(cfg.semente)
    parque = criar_parque(sorteio)
    dias = [cfg.fim - timedelta(days=cfg.dias - 1 - i) for i in range(cfg.dias)]
    volumes = {p.id: [paginas_do_dia(p, d, sorteio) for d in dias] for p in parque}
    calor = [[sum(p.media * (1 if s < 5 else 0.62 if p.plantao else 0.02) * peso_da_hora(h, p.plantao)
                  for p in parque) for h in range(24)] for s in range(7)]
    teto = max(map(max, calor))
    return {"aviso": "Dados fictícios", "dias": [d.isoformat() for d in dias],
            "impressoras": [asdict(p) for p in parque], "paginas": volumes,
            "calor": [[round(v / teto, 3) for v in linha] for linha in calor],
            "registros": criar_registros(parque, cfg, sorteio)}


if __name__ == "__main__":
    SAIDA.write_text(json.dumps(gerar(), ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"{SAIDA.name}: {SAIDA.stat().st_size / 1024:.0f} KB")
