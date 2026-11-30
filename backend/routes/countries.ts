import express from 'express';
import type { Request, Response } from 'express';

const router = express.Router();
const STATES_URL = 'https://countriesnow.space/api/v0.1/countries/states';
const cache = new Map<string, string[]>();

router.post('/countries/states', async (req: Request, res: Response) => {
  const country = String(req.body?.country || '').trim().slice(0, 80);
  if (!country) return res.status(400).json({ error: 'Country is required' });

  const cacheKey = country.toLowerCase();
  const cached = cache.get(cacheKey);
  if (cached) return res.json({ states: cached });

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const upstream = await fetch(STATES_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ country }),
      signal: controller.signal,
    });

    if (!upstream.ok) {
      return res.status(502).json({ error: 'State service unavailable' });
    }

    const payload = (await upstream.json()) as {
      data?: { states?: Array<{ name?: unknown }> };
    };

    const states = Array.isArray(payload?.data?.states)
      ? payload.data.states
          .map((entry) => String(entry?.name || '').trim())
          .filter(Boolean)
          .sort((a, b) => a.localeCompare(b))
      : [];

    cache.set(cacheKey, states);
    return res.json({ states });
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      return res.status(504).json({ error: 'State service timed out' });
    }
    console.error('[POST /api/countries/states] error:', err);
    return res.status(502).json({ error: 'Unable to load states' });
  } finally {
    clearTimeout(timeout);
  }
});

export default router;
