"""
Gera dados/churn.json, usado pelo simulador de churn do site.

Treina o mesmo modelo do projeto Telecom X (Random Forest com SMOTE no treino) e
ordena os clientes de TESTE do maior para o menor risco. O arquivo final guarda
só uma sequência de 0 e 1 (1 = cancelou de fato), sem nenhum dado de cliente.

Uso: python3 gerar_churn.py caminho/TelecomX_Data_Final_Ajustado.csv
"""
import json
import sys

import numpy as np
import pandas as pd
from imblearn.over_sampling import SMOTE
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split


def ordenar_por_risco(caminho: str) -> np.ndarray:
    """Devolve o resultado real (0 ou 1) dos clientes de teste, em ordem de risco."""
    base = pd.read_csv(caminho)
    y = (base["Evasao"] == "Sim").astype(int)
    x = pd.get_dummies(base.drop(columns=["ID_Cliente", "Evasao"]), drop_first=True).astype(float)
    x_treino, x_teste, y_treino, y_teste = train_test_split(x, y, test_size=0.2, random_state=42, stratify=y)
    x_bal, y_bal = SMOTE(random_state=42).fit_resample(x_treino, y_treino)
    modelo = RandomForestClassifier(n_estimators=100, max_depth=8, random_state=42).fit(x_bal, y_bal)
    return y_teste.to_numpy()[np.argsort(-modelo.predict_proba(x_teste)[:, 1])]


if __name__ == "__main__":
    ordem = ordenar_por_risco(sys.argv[1])
    with open("dados/churn.json", "w", encoding="utf-8") as arquivo:
        json.dump({"clientes": len(ordem), "cancelaram": int(ordem.sum()), "ordem": "".join(map(str, ordem))}, arquivo)
    print(len(ordem), "clientes,", ordem.sum(), "cancelaram;", ordem[:145].sum(), "nos 145 de maior risco")
