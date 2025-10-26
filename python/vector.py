import json
import numpy as np
from sklearn.preprocessing import MultiLabelBinarizer
from sklearn.metrics.pairwise import cosine_similarity

# Step 1: Load flattened dataset
with open("dataset_flattened.json", "r", encoding="utf-8") as f:
    outfits = json.load(f)

# Step 2: Extract features
all_features = [o["features"] for o in outfits]

mlb = MultiLabelBinarizer()
outfit_matrix = mlb.fit_transform(all_features)

print("✅ Feature space size:", len(mlb.classes_))

# Step 3: Example user preferences (replace with real user prefs from DB)
user_prefs = [
    "occasion:casual",
    "bodyType:slim",
    "color:black",
    "skinTone:fair",
    "gender:men"
]

# Encode user preferences into same vector space
user_vector = mlb.transform([user_prefs])

# Step 4: Compute similarity
scores = cosine_similarity(user_vector, outfit_matrix)[0]

# Step 5: Rank top N outfits
top_indices = np.argsort(scores)[::-1][:10]  # Top 10
recommendations = [outfits[i] for i in top_indices]

print("\n🎯 Recommended Outfits:")
for r in recommendations:
    print(f"- {r['name']} ({r['image']})")
