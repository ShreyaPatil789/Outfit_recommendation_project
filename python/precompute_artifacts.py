# precompute_artifacts.py
import json
import numpy as np
from sklearn.preprocessing import MultiLabelBinarizer
import joblib
from pathlib import Path

DATA = Path("dataset_flattened.json")
OUT_DIR = Path("artifacts")
OUT_DIR.mkdir(exist_ok=True)

with DATA.open("r", encoding="utf-8") as f:
    outfits = json.load(f)

all_features = [o["features"] for o in outfits]
mlb = MultiLabelBinarizer()
outfit_matrix = mlb.fit_transform(all_features)  # shape: (N_outfits, N_features)

# Save artifacts
joblib.dump(mlb, OUT_DIR / "mlb.pkl")
np.save(OUT_DIR / "outfit_matrix.npy", outfit_matrix)
with (OUT_DIR / "outfits.json").open("w", encoding="utf-8") as f:
    json.dump(outfits, f, ensure_ascii=False, indent=2)

print("Saved:", OUT_DIR / "mlb.pkl", OUT_DIR / "outfit_matrix.npy", OUT_DIR / "outfits.json")
print("Feature space size:", len(mlb.classes_))
