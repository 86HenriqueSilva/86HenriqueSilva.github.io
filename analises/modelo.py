"""
Avalia o modelo de cancelamento e grava dados/modelo.json.

Mesma receita do projeto no GitHub: 80% treino, 20% teste com a mesma proporção
de cancelamento, SMOTE só no treino e Random Forest. As métricas saem do TESTE,
com clientes que o modelo nunca viu.

Uso: python3 analises/modelo.py TelecomX_Data_Final_Ajustado.csv
"""
import json
import sys
from pathlib import Path

import pandas as pd
from imblearn.over_sampling import SMOTE
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import confusion_matrix, roc_auc_score, roc_curve
from sklearn.model_selection import train_test_split

SAIDA = Path(__file__).parent.parent / "dados" / "modelo.json"


def avaliar(caminho: str) -> dict:
    base = pd.read_csv(caminho)
    y = (base["Evasao"] == "Sim").astype(int)
    x = pd.get_dummies(base.drop(columns=["ID_Cliente", "Evasao"]), drop_first=True).astype(float)
    x_tr, x_te, y_tr, y_te = train_test_split(x, y, test_size=0.2, random_state=42, stratify=y)
    x_bal, y_bal = SMOTE(random_state=42).fit_resample(x_tr, y_tr)
    modelo = RandomForestClassifier(n_estimators=100, max_depth=8, random_state=42).fit(x_bal, y_bal)
    risco = modelo.predict_proba(x_te)[:, 1]
    cortes = [[c / 100, *map(int, confusion_matrix(y_te, risco >= c / 100, labels=[0, 1]).ravel())] for c in range(10, 91, 5)]
    fpr, tpr, _ = roc_curve(y_te, risco)
    passo = max(1, len(fpr) // 60)
    return {"treino": len(y_tr), "treino_sim": int(y_tr.sum()), "teste": len(y_te), "teste_sim": int(y_te.sum()),
            "auc": round(roc_auc_score(y_te, risco), 3), "auc_treino": round(roc_auc_score(y_tr, modelo.predict_proba(x_tr)[:, 1]), 3),
            "cortes": cortes,  # corte, ficou e o modelo acertou, alarme falso, perdido, encontrado
            "roc": [[round(float(a), 3), round(float(b), 3)] for a, b in list(zip(fpr, tpr))[::passo]] + [[1, 1]]}


if __name__ == "__main__":
    SAIDA.write_text(json.dumps(avaliar(sys.argv[1]), separators=(",", ":")), encoding="utf-8")
    print(SAIDA.read_text()[:160])
