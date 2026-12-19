"""Train the PyTorch diabetes-risk network and compare it with logistic regression.

Data: CDC Diabetes Health Indicators (UCI id 891), saved as data/diabetes.csv.
"""
import copy
import json
from pathlib import Path

import numpy as np
import pandas as pd
import torch
import torch.nn as nn
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (average_precision_score, brier_score_loss, precision_recall_curve,
                             precision_score, recall_score, roc_auc_score)
from sklearn.model_selection import train_test_split

from features import FEATURES, TARGET
from risk_model import RiskModel

ROOT = Path(__file__).parent
SEED = 42


def main():
    torch.manual_seed(SEED)
    df = pd.read_csv(ROOT / "data" / "diabetes.csv")
    assert len(df) > 250_000, "data/diabetes.csv is incomplete; download it again"
    X = df[list(FEATURES)].to_numpy(np.float32)
    y = df[TARGET].to_numpy(np.float32)

    # 70% train, 15% validation, 15% test
    X_train, X_rest, y_train, y_rest = train_test_split(X, y, test_size=0.3, stratify=y, random_state=SEED)
    X_val, X_test_raw, y_val, y_test = train_test_split(X_rest, y_rest, test_size=0.5, stratify=y_rest, random_state=SEED)

    # scaling is learned from the training rows only
    mean, std = X_train.mean(0), X_train.std(0) + 1e-8
    X_train, X_val, X_test = [(a - mean) / std for a in (X_train, X_val, X_test_raw)]

    net = nn.Sequential(nn.Linear(len(FEATURES), 64), nn.ReLU(), nn.Linear(64, 32), nn.ReLU(), nn.Linear(32, 1))
    loss_fn = nn.BCEWithLogitsLoss()
    opt = torch.optim.Adam(net.parameters(), lr=3e-3, weight_decay=1e-5)
    xt, yt = torch.from_numpy(X_train), torch.from_numpy(y_train)

    def predict(a):
        net.eval()
        with torch.no_grad():
            return torch.sigmoid(net(torch.from_numpy(a)).squeeze(1)).numpy()

    best_auc, best_state = 0.0, None
    for epoch in range(10):
        net.train()
        for idx in torch.randperm(len(xt)).split(1024):
            opt.zero_grad()
            loss_fn(net(xt[idx]).squeeze(1), yt[idx]).backward()
            opt.step()
        auc = roc_auc_score(y_val, predict(X_val))
        print(f"epoch {epoch + 1:2d}  validation ROC-AUC {auc:.4f}", flush=True)
        if auc > best_auc:
            best_auc, best_state = auc, copy.deepcopy(net.state_dict())
    net.load_state_dict(best_state)

    # flag threshold: best F1 on the validation rows, never on the test rows
    p, r, t = precision_recall_curve(y_val, predict(X_val))
    f1 = 2 * p[:-1] * r[:-1] / (p[:-1] + r[:-1] + 1e-9)
    threshold = float(t[f1.argmax()])

    def report(prob):
        return {"roc_auc": round(float(roc_auc_score(y_test, prob)), 4),
                "pr_auc": round(float(average_precision_score(y_test, prob)), 4),
                "brier": round(float(brier_score_loss(y_test, prob)), 4)}

    prob = predict(X_test)
    baseline = LogisticRegression(max_iter=1000).fit(X_train, y_train)
    weights = {}
    for i, layer in enumerate(m for m in net if isinstance(m, nn.Linear)):
        weights[f"w{i}"] = layer.weight.detach().numpy()
        weights[f"b{i}"] = layer.bias.detach().numpy()
    (ROOT / "model").mkdir(exist_ok=True)
    np.savez(ROOT / "model" / "model.npz", mean=mean, std=std, threshold=threshold, **weights)

    # the NumPy copy used by the server must agree with PyTorch
    served = RiskModel()
    gap = max(abs(served.predict(dict(zip(FEATURES, row))) - q) for row, q in zip(X_test_raw[:500], prob[:500]))
    assert gap < 1e-4, gap

    metrics = {
        "rows": len(df), "test_rows": len(y_test), "positive_rate": round(float(y.mean()), 4),
        "neural_net": report(prob) | {
            "threshold": round(threshold, 4),
            "recall": round(float(recall_score(y_test, prob >= threshold)), 4),
            "precision": round(float(precision_score(y_test, prob >= threshold)), 4)},
        "logistic_regression": report(baseline.predict_proba(X_test)[:, 1]),
        "numpy_vs_torch_max_gap": float(f"{gap:.2e}"),
    }
    (ROOT / "model" / "metrics.json").write_text(json.dumps(metrics, indent=2))
    print(json.dumps(metrics, indent=2))


if __name__ == "__main__":
    main()
