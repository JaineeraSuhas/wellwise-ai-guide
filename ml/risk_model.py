"""Run the trained network with NumPy, so the server does not need PyTorch."""
from pathlib import Path

import numpy as np

from features import FEATURES

PATH = Path(__file__).parent / "model" / "model.npz"


class RiskModel:
    def __init__(self, path=PATH):
        data = np.load(path)
        self.mean, self.std = data["mean"], data["std"]
        self.threshold = float(data["threshold"])
        self.layers = [(data[f"w{i}"], data[f"b{i}"]) for i in range(3)]

    def predict(self, values):
        x = (np.array([values[n] for n in FEATURES], np.float32) - self.mean) / self.std
        for weight, bias in self.layers[:-1]:
            x = np.maximum(weight @ x + bias, 0)
        weight, bias = self.layers[-1]
        return float(1 / (1 + np.exp(-(weight @ x + bias)[0])))
