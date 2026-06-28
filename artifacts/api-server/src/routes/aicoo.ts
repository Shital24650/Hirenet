import { Router } from "express";

const AICOO_BASE = "https://www.aicoo.io/api/v1";

const router = Router();

router.all("/aicoo/*splat", async (req, res) => {
  const splat = (req.params as Record<string, string>).splat;
  const authorization = req.headers.authorization;

  try {
    const upstream = await fetch(`${AICOO_BASE}/${splat}`, {
      method: req.method,
      headers: {
        ...(authorization ? { Authorization: authorization } : {}),
        "Content-Type": "application/json",
      },
      body: req.method !== "GET" && req.method !== "HEAD"
        ? JSON.stringify(req.body)
        : undefined,
    });

    const data = await upstream.json();
    res.status(upstream.status).json(data);
  } catch (e) {
    res.status(502).json({ error: "Proxy error", message: String(e) });
  }
});

export default router;
