import express from 'express';
import type { Request, Response } from 'express';

const router = express.Router();
const cache = new Map<string, { body: Buffer; type: string }>();

router.get('/flags/:file', async (req: Request, res: Response) => {
  const match = /^([a-z]{2})\.png$/.exec(String(req.params.file || '').toLowerCase());
  if (!match) return res.status(400).send('Invalid flag code');

  const code = match[1];
  const cached = cache.get(code);
  if (cached) {
    res.setHeader('Content-Type', cached.type);
    res.setHeader('Cache-Control', 'public, max-age=604800');
    return res.send(cached.body);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6000);

  try {
    const upstream = await fetch(`https://flagcdn.com/w40/${code}.png`, {
      signal: controller.signal,
    });

    if (!upstream.ok) return res.status(404).send('Flag not found');

    const type = upstream.headers.get('content-type') || 'image/png';
    if (!type.startsWith('image/')) {
      return res.status(502).send('Invalid flag response');
    }

    const body = Buffer.from(await upstream.arrayBuffer());
    cache.set(code, { body, type });

    res.setHeader('Content-Type', type);
    res.setHeader('Cache-Control', 'public, max-age=604800');
    return res.send(body);
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      return res.status(504).send('Flag service timed out');
    }
    console.error(`[GET /api/flags/${code}.png] error:`, err);
    return res.status(502).send('Flag unavailable');
  } finally {
    clearTimeout(timeout);
  }
});

export default router;
