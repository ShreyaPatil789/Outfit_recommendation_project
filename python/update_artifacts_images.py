import json
from pathlib import Path
from urllib.parse import urlparse, parse_qs

ART = Path(__file__).parent / "artifacts" / "outfits.json"
SRC = Path(__file__).parent / "dataset_flattened.json"
BACKUP = Path(__file__).parent / "artifacts" / "outfits.images.backup.json"

START_N = 31
END_N = 50

TRUST_HOSTS = {
    "i.pinimg.com",
    "pinimg.com",
    "encrypted-tbn0.gstatic.com",
    "encrypted-tbn1.gstatic.com",
    "encrypted-tbn2.gstatic.com",
    "encrypted-tbn3.gstatic.com",
    "images.meesho.com",
    "i.imgur.com",
}


def parse_outfit_number(name: str, fallback: int) -> int:
    try:
        return int(str(name).split()[-1])
    except Exception:
        return fallback


def extract_direct_from_google_imgres(url: str) -> str:
    try:
        u = urlparse(url)
        if "/imgres" in u.path and "google." in u.netloc:
            qs = parse_qs(u.query)
            imgurl = qs.get("imgurl", [None])[0]
            if imgurl and imgurl.startswith("http"):
                return imgurl
    except Exception:
        pass
    return url


def prefer_trusted_host(url: str) -> str:
    try:
        host = urlparse(url).netloc.lower()
        if host in TRUST_HOSTS:
            return url
    except Exception:
        pass
    # leave as-is; the proxy/frontend may still handle it
    return url


def main():
    if not ART.exists() or not SRC.exists():
        raise SystemExit("Required files not found: artifacts/outfits.json and dataset_flattened.json")

    art = json.loads(ART.read_text(encoding="utf-8"))
    src = json.loads(SRC.read_text(encoding="utf-8"))

    # quick name -> src lookup
    src_by_name = { (i.get("name") or "").strip(): i for i in src }

    BACKUP.write_text(json.dumps(art, ensure_ascii=False, indent=2), encoding="utf-8")

    updated = 0
    for idx, item in enumerate(art):
        name = (item.get("name") or "").strip()
        n = parse_outfit_number(name, idx + 1)
        if n < START_N or n > END_N:
            continue

        src_item = src_by_name.get(name) if name else None
        if src_item is None and idx < len(src):
            src_item = src[idx]
        if not src_item:
            continue

        src_img = src_item.get("image") or ""
        if not src_img:
            continue

        # If it's a Google imgres page, extract the direct imgurl
        direct = extract_direct_from_google_imgres(src_img)
        direct = prefer_trusted_host(direct)

        if item.get("image") != direct:
            item["image"] = direct
            updated += 1

    ART.write_text(json.dumps(art, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Updated {updated} images for outfits {START_N}-{END_N}. Backup: {BACKUP}")


if __name__ == "__main__":
    main()
