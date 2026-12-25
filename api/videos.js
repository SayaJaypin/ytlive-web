export default async function handler(req, res) {
  // CORS: allow the YT Live page to call this endpoint from an embedded WebView.
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Accept, Content-Type');
  res.setHeader('Access-Control-Max-Age', '86400');
  res.setHeader('Vary', 'Origin');
  res.setHeader('Cache-Control', 'no-store');

  // Some embedded browsers send a preflight request before GET.
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  const key = process.env.YOUTUBE_API_KEY;
  if (!key) return res.status(500).json({ error: 'YOUTUBE_API_KEY belum disetel di Vercel.' });

  const q = String(req.query.q || '').trim().slice(0, 100);
  const category = String(req.query.category || '').toLowerCase();
  const regionCode = 'ID';
  const base = 'https://www.googleapis.com/youtube/v3/';

  try {
    let ids = [];
    if (q) {
      const p = new URLSearchParams({ part: 'snippet', type: 'video', maxResults: '15', q, regionCode, safeSearch: 'moderate', key });
      const r = await fetch(base + 'search?' + p);
      const d = await r.json();
      if (!r.ok) throw new Error(d.error?.message || 'YouTube search API error');
      ids = (d.items || []).map(x => x.id?.videoId).filter(Boolean);
    } else if (category === 'live') {
      const p = new URLSearchParams({ part: 'snippet', type: 'video', eventType: 'live', maxResults: '15', q: 'Indonesia', regionCode, key });
      const r = await fetch(base + 'search?' + p);
      const d = await r.json();
      if (!r.ok) throw new Error(d.error?.message || 'YouTube live API error');
      ids = (d.items || []).map(x => x.id?.videoId).filter(Boolean);
    } else {
      const p = new URLSearchParams({ part: 'snippet,statistics', chart: 'mostPopular', regionCode, maxResults: '15', key });
      if (category === 'music') p.set('videoCategoryId', '10');
      if (category === 'gaming') p.set('videoCategoryId', '20');
      const r = await fetch(base + 'videos?' + p);
      const d = await r.json();
      if (!r.ok) throw new Error(d.error?.message || 'YouTube videos API error');
      const items = (d.items || []).map(v => ({
        videoId: v.id,
        title: v.snippet?.title || '',
        channelTitle: v.snippet?.channelTitle || '',
        thumbnail: v.snippet?.thumbnails?.high?.url || v.snippet?.thumbnails?.medium?.url || '',
        viewCount: v.statistics?.viewCount || 0,
        publishedAt: (v.snippet?.publishedAt || '').slice(0, 10)
      }));
      return res.status(200).json({ items });
    }

    if (!ids.length) return res.status(200).json({ items: [] });
    const p = new URLSearchParams({ part: 'snippet,statistics', id: ids.join(','), key });
    const r = await fetch(base + 'videos?' + p);
    const d = await r.json();
    if (!r.ok) throw new Error(d.error?.message || 'YouTube details API error');

    const byId = new Map((d.items || []).map(v => [v.id, v]));
    const items = ids.map(id => byId.get(id)).filter(Boolean).map(v => ({
      videoId: v.id,
      title: v.snippet?.title || '',
      channelTitle: v.snippet?.channelTitle || '',
      thumbnail: v.snippet?.thumbnails?.high?.url || v.snippet?.thumbnails?.medium?.url || '',
      viewCount: v.statistics?.viewCount || 0,
      publishedAt: (v.snippet?.publishedAt || '').slice(0, 10)
    }));
    return res.status(200).json({ items });
  } catch (e) {
    console.error('[YT LIVE API]', e);
    return res.status(502).json({ error: e.message || 'YouTube API tidak dapat dihubungi.' });
  }
}
