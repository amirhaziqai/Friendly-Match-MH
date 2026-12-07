export async function onRequest({ request }) {
  const requestUrl = new URL(request.url);
  const id = requestUrl.searchParams.get('id') || '';
  if (!/^[A-Za-z0-9_-]{10,200}$/.test(id)) {
    return new Response('Invalid logo id', { status: 400 });
  }

  const upstream = await fetch(`https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}&sz=w1000`, {
    headers: { Accept: 'image/avif,image/webp,image/png,image/jpeg,image/*' },
    redirect: 'follow',
  });
  if (!upstream.ok) return new Response('Logo could not be loaded', { status: upstream.status });

  const finalUrl = new URL(upstream.url);
  if (!(finalUrl.hostname === 'drive.google.com' || finalUrl.hostname.endsWith('.googleusercontent.com'))) {
    return new Response('Unexpected image source', { status: 502 });
  }
  const contentType = upstream.headers.get('content-type') || '';
  if (!contentType.toLowerCase().startsWith('image/')) {
    return new Response('The Drive file is not a public image', { status: 415 });
  }

  return new Response(upstream.body, {
    headers: {
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800',
      'Access-Control-Allow-Origin': '*',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}


