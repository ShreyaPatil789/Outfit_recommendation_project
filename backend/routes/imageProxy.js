import express from "express";
import axios from "axios";

const router = express.Router();

// GET /api/image?url=<encoded>
router.get("/", async (req, res) => {
  try {
    let { url } = req.query;
    if (!url || typeof url !== "string") {
      return res.status(400).send("Missing url");
    }

    // Only allow http/https
    if (!/^https?:\/\//i.test(url)) {
      return res.status(400).send("Invalid url");
    }

    // Normalize Google image redirect pages to the actual image
    try {
      const u = new URL(url);
      if (u.hostname.includes("google.") && u.pathname.includes("/imgres")) {
        const imgurl = u.searchParams.get("imgurl");
        if (imgurl && /^https?:\/\//i.test(imgurl)) {
          url = imgurl;
        }
      }
    } catch (_) {
      // ignore parse errors and use original url
    }

    const upstream = await axios.get(url, {
      responseType: "arraybuffer",
      headers: {
        // Some providers require a UA and/or no-referrer policy
        "User-Agent": "Mozilla/5.0 (compatible; OutfitProxy/1.0)",
        "Accept": "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
      },
      timeout: 15000,
      maxRedirects: 5,
      // Allow up to 499 so we can decide what to do with content-type; axios will still throw for >=500
      validateStatus: (status) => status >= 200 && status < 500,
    });

    const contentType = upstream.headers["content-type"] || "";
    if (!contentType.toLowerCase().includes("image")) {
      // Not an image; let client fallback
      return res.status(204).end();
    }

    res.setHeader("Content-Type", contentType);
    res.setHeader("Cache-Control", "public, max-age=86400");
    return res.status(200).send(Buffer.from(upstream.data));
  } catch (e) {
    return res.status(502).send("Failed to fetch image");
  }
});

export default router;
