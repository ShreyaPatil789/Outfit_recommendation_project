#!/usr/bin/env python3
"""
fix_unsplash_images.py
- Reads dataset.json (assumes an array of outfit objects with an 'image' field)
- For any image URL that points to source.unsplash.com or unsplash.com/photos,
  performs an HTTP GET (allow_redirects=True) to obtain the final URL.
- Replaces image with the final redirect URL IF it looks like an images.unsplash.com URL.
- Saves a new file dataset_fixed_images.json and a CSV of failures.
"""

import json
import csv
import time
import requests
from urllib.parse import urlparse
from tqdm import tqdm

INFILE = "dataset.json"
OUTFILE = "dataset_fixed_images.json"
FAILFILE = "failed_images.csv"
HEADERS = {"User-Agent": "Mozilla/5.0 (compatible; FixScript/1.0)"}
SLEEP_BETWEEN = 1.0  # seconds; be polite to Unsplash

def looks_like_unsplash_page(url):
    return "source.unsplash.com" in url or "unsplash.com/photos" in url

def is_images_unsplash(url):
    return "images.unsplash.com" in url

def fix_images():
    with open(INFILE, "r", encoding="utf-8") as f:
        data = json.load(f)

    failures = []
    updated = []

    for item in tqdm(data, desc="Processing outfits"):
        img = item.get("image", "")
        if not img:
            updated.append(item)
            continue

        if looks_like_unsplash_page(img):
            try:
                # HEAD first (faster) but some endpoints require GET to redirect
                resp = requests.get(img, headers=HEADERS, timeout=15, allow_redirects=True)
                final = resp.url
                # Validate content-type if possible
                ctype = resp.headers.get("content-type", "")
                if resp.status_code == 200 and "image" in ctype and is_images_unsplash(final):
                    item["image"] = final
                else:
                    # keep original but mark as failed for manual check
                    failures.append((item.get("name",""), img, final, resp.status_code, ctype))
                time.sleep(SLEEP_BETWEEN)
            except Exception as e:
                failures.append((item.get("name",""), img, str(e), "", ""))
                time.sleep(SLEEP_BETWEEN)
        # else: not an unsplash link — leave as-is
        updated.append(item)

    # write output
    with open(OUTFILE, "w", encoding="utf-8") as f:
        json.dump(updated, f, indent=2, ensure_ascii=False)

    # failures CSV
    if failures:
        with open(FAILFILE, "w", newline='', encoding="utf-8") as csvf:
            w = csv.writer(csvf)
            w.writerow(["name", "original_url", "final_or_error", "status_code", "content_type"])
            w.writerows(failures)

    print(f"\n✅ Done. Output: {OUTFILE}")
    if failures:
        print(f"⚠️ Some images could not be auto-fixed. See {FAILFILE} for details.")
    else:
        print("All unsplash links resolved successfully.")

if __name__ == "__main__":
    fix_images()
