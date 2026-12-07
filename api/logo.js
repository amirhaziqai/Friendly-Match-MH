export default async function handler(req, res) {
  const id = typeof req.query?.id === 'string' ? req.query.id : '';
  if (!/^[A-Za-z0-9_-]{10,200}$/.test(id)) return res.status(400).send('Invalid logo id');
  const upstream = await fetch(`https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}&sz=w1000`, {
    headers: { Accept: 'image/avif,image/webp,image/png,image/jpeg,image/*' },
    redirect: 'follow',
  });
  if (!upstream.ok) return res.status(upstream.status).send('Logo could not be loaded');
  const finalUrl = new URL(upstream.url);
  if (!(finalUrl.hostname === 'drive.google.com' || finalUrl.hostname.endsWith('.googleusercontent.com'))) return res.status(502).send('Unexpected image source');
  const contentType = upstream.headers.get('content-type') || '';
  if (!contentType.toLowerCase().startsWith('image/')) return res.status(415).send('The Drive file is not a public image');
  res.setHeader('Content-Type', contentType);
  res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  return res.status(200).send(Buffer.from(await upstream.arrayBuffer()));
}

