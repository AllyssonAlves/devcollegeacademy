// Aceita os endereços comuns do YouTube e do Google Drive. Devolve null se o link não servir.
export const parseVideo = (value) => {
  let url;
  try { url = new URL(value.trim()); } catch (e) { return null; }
  const host = url.hostname.replace(/^(www|m)\./, '');
  if (url.protocol !== 'https:') return null;
  if (host === 'drive.google.com') return { type: 'drive', link: url.href };
  if (host !== 'youtube.com' && host !== 'youtu.be') return null;
  const id = host === 'youtu.be'
    ? url.pathname.slice(1)
    : url.searchParams.get('v') || (url.pathname.match(/^\/(?:live|embed|shorts)\/([^/]+)/) || [])[1];
  if (!/^[\w-]{11}$/.test(id || '')) return null;
  return { type: 'youtube', link: `https://youtu.be/${id}`, embed: `https://www.youtube-nocookie.com/embed/${id}?rel=0` };
};
