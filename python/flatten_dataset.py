import json

# Load your dataset.json
with open("dataset.json", "r", encoding="utf-8") as f:
    outfits = json.load(f)

flattened = []

for outfit in outfits:
    name = outfit.get("name", "Unnamed")
    tags = outfit.get("tags", {})
    features = []

    # Flatten each tag key → value
    for key, values in tags.items():
        if isinstance(values, list):
            for v in values:
                features.append(f"{key}:{v.lower()}")
        elif isinstance(values, str):
            features.append(f"{key}:{values.lower()}")

    flattened.append({
        "name": name,
        "image": outfit.get("image", ""),
        "features": features
    })

# Save to new file
with open("dataset_flattened.json", "w", encoding="utf-8") as f:
    json.dump(flattened, f, indent=2, ensure_ascii=False)

print("✅ dataset_flattened.json created with flattened features!")
