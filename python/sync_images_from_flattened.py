import json
from pathlib import Path

ART = Path(__file__).parent / "artifacts" / "outfits.json"
SRC = Path(__file__).parent / "dataset_flattened.json"
BACKUP = Path(__file__).parent / "artifacts" / "outfits.backup.json"

# For outfits 31..50, copy the image URL from dataset_flattened.json into artifacts/outfits.json
# Matching by outfit "name" primarily; if names differ, fallback to index position.

START_N = 31
END_N = 50

def parse_number(name: str, default: int) -> int:
    try:
        return int(str(name).split()[-1])
    except Exception:
        return default

def main():
    if not ART.exists() or not SRC.exists():
        raise SystemExit("Required files not found. Ensure artifacts/outfits.json and dataset_flattened.json exist.")

    art = json.loads(ART.read_text(encoding="utf-8"))
    src = json.loads(SRC.read_text(encoding="utf-8"))

    # Build a lookup by name from source
    src_by_name = { (item.get("name") or "").strip(): item for item in src }

    # Backup artifacts before modifying
    BACKUP.write_text(json.dumps(art, ensure_ascii=False, indent=2), encoding="utf-8")

    updated = 0
    for idx, item in enumerate(art):
        name = (item.get("name") or "").strip()
        n = parse_number(name, idx + 1)
        if n < START_N or n > END_N:
            continue

        src_item = src_by_name.get(name)
        if src_item is None:
            # fallback by index
            if idx < len(src):
                src_item = src[idx]
        if not src_item:
            continue

        src_img = src_item.get("image")
        if not src_img:
            continue

        if item.get("image") != src_img:
            item["image"] = src_img
            updated += 1

    ART.write_text(json.dumps(art, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Updated {updated} images from dataset_flattened.json. Backup saved to {BACKUP}")

if __name__ == "__main__":
    main()
