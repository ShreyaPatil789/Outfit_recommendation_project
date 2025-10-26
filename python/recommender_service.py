# recommender_service.py
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import joblib
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity
import json
from typing import List, Optional
from pathlib import Path
import uvicorn

ART = Path("artifacts")
mlb = joblib.load(ART / "mlb.pkl")
outfit_matrix = np.load(ART / "outfit_matrix.npy")
with (ART / "outfits.json").open("r", encoding="utf-8") as f:
    outfits = json.load(f)

# Ensure artifact alignment: truncate to the minimum size across data files
num_rows_matrix = int(outfit_matrix.shape[0])
num_outfits = int(len(outfits))
if num_outfits != num_rows_matrix:
    n = min(num_rows_matrix, num_outfits)
    outfits = outfits[:n]
    outfit_matrix = outfit_matrix[:n]

app = FastAPI(title="Outfit Recommender")

class RecommendRequest(BaseModel):
    preferences: Optional[List[str]] = []   # e.g. ["occasion:casual", "color:black", ...]
    top_k: Optional[int] = 12
    # Optional: allow simple filters (gender, size) to prune candidates before scoring
    gender: Optional[str] = None
    size: Optional[str] = None

@app.post("/recommend")
def recommend(req: RecommendRequest):
    # Keep raw tokens for vectorization (case-sensitive to match mlb classes)
    prefs_raw = list(req.preferences or [])
    # Also keep lowercase tokens for comparisons/filters
    prefs = [p.lower() for p in prefs_raw]
    if not prefs_raw:
        raise HTTPException(status_code=400, detail="preferences array required")

    # Transform user prefs to vector (unknown tokens are ignored)
    try:
        user_vec = mlb.transform([prefs_raw])  # shape (1, n_features)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

    # Optional filtering (prune candidate indices using outfit['features'])
    candidate_idxs = list(range(len(outfits)))
    # Our artifacts store flattened feature strings under 'features', not structured 'tags'.
    # Apply filters by checking presence of tokens like 'gender:<val>' or 'sizes:<val>' in features.
    if req.gender:
        g = req.gender.lower()
        gender_token = f"gender:{g}"
        unisex_token = "gender:unisex"
        candidate_idxs = [
            i for i in candidate_idxs
            if (gender_token in [x.lower() for x in outfits[i].get("features", [])])
            or (unisex_token in [x.lower() for x in outfits[i].get("features", [])])
        ]
    if req.size:
        s = req.size.lower()
        size_token = f"sizes:{s}"
        candidate_idxs = [
            i for i in candidate_idxs
            if size_token in [x.lower() for x in outfits[i].get("features", [])]
        ]

    if not candidate_idxs:
        return {"recommendations": []}

    # Optional strict color pre-filtering: if user has color prefs and any candidates match, keep only those
    color_prefs_pre = {p.lower() for p in (req.preferences or []) if p.lower().startswith("colors:")}
    if color_prefs_pre:
        color_match_idxs = [
            i for i in candidate_idxs
            if any(cp in [x.lower() for x in outfits[i].get("features", [])] for cp in color_prefs_pre)
        ]
        if color_match_idxs:
            candidate_idxs = color_match_idxs

    # Build candidate matrix and compute similarity
    # Defensive: cap indices in case artifacts are misaligned
    max_idx = int(outfit_matrix.shape[0])
    candidate_idxs = [i for i in candidate_idxs if 0 <= i < max_idx]
    if not candidate_idxs:
        return {"recommendations": []}
    candidate_matrix = outfit_matrix[candidate_idxs]
    scores = cosine_similarity(user_vec, candidate_matrix)[0]  # length = len(candidate_idxs)

    # Combine cosine with token overlap to better reflect explicit matches
    prefs_set = set(prefs)
    color_prefs = {p for p in prefs if p.startswith("colors:")}
    occasion_prefs = {p for p in prefs if p.startswith("occasion:")}
    general_prefs = prefs_set - color_prefs - occasion_prefs
    overlaps = []
    color_overlaps = []
    occasion_overlaps = []
    general_overlaps = []
    for i in candidate_idxs:
        feats = [x.lower() for x in outfits[i].get("features", [])]
        overlap = len(prefs_set.intersection(feats))
        overlaps.append(overlap)
        color_overlap = len(color_prefs.intersection(feats))
        color_overlaps.append(color_overlap)
        occasion_overlap = len(occasion_prefs.intersection(feats))
        occasion_overlaps.append(occasion_overlap)
        general_overlap = len(general_prefs.intersection(feats))
        general_overlaps.append(general_overlap)
    overlaps = np.array(overlaps, dtype=float)
    color_overlaps = np.array(color_overlaps, dtype=float)
    occasion_overlaps = np.array(occasion_overlaps, dtype=float)
    general_overlaps = np.array(general_overlaps, dtype=float)

    # If everything is zero similarity, use overlap to rank
    all_zero = bool(np.allclose(scores, 0.0))

    # Final ranking: sort by (color_overlap desc, occasion_overlap desc, general_overlap desc, score desc)
    ranked_local = np.lexsort(( -scores, -general_overlaps, -occasion_overlaps, -color_overlaps ))  # ascending by tuple; we'll reverse
    ranked_local = ranked_local[::-1]

    # Prefer to drop items with zero color-overlap if any exist; otherwise fall back to general overlap
    has_color = np.any(color_overlaps > 0)
    if has_color:
        ranked_local = [i for i in ranked_local if color_overlaps[i] > 0]
    else:
        has_occasion = np.any(occasion_overlaps > 0)
        if has_occasion:
            ranked_local = [i for i in ranked_local if occasion_overlaps[i] > 0]
        else:
            has_overlap = np.any(general_overlaps > 0)
            if has_overlap:
                ranked_local = [i for i in ranked_local if general_overlaps[i] > 0]

    top_k = min(req.top_k or 12, len(ranked_local))
    ranked_local = ranked_local[:top_k]
    ranked_global_idxs = [candidate_idxs[i] for i in ranked_local]

    recommendations = []
    # Precompute user norm once for stable scoring; guard zero-norm
    user_norm = float(np.linalg.norm(user_vec))
    for idx_local, idx_global in zip(ranked_local, ranked_global_idxs):
        o = outfits[idx_global].copy()
        o["_overlap"] = int(overlaps[idx_local])
        o["_color_overlap"] = int(color_overlaps[idx_local])
        o["_occasion_overlap"] = int(occasion_overlaps[idx_local])
        o["_general_overlap"] = int(general_overlaps[idx_local])
        # stable cosine score against global outfit row
        denom = user_norm * (float(np.linalg.norm(outfit_matrix[idx_global])) + 1e-9)
        if denom > 0:
            o["_score"] = float(np.dot(user_vec, outfit_matrix[idx_global].T) / denom)
        else:
            o["_score"] = 0.0
        recommendations.append(o)

    # If still empty (e.g., strict filters yielded nothing), return empty list
    return {"recommendations": recommendations}

if __name__ == "__main__":
    uvicorn.run("recommender_service:app", host="0.0.0.0", port=5001, reload=False)
