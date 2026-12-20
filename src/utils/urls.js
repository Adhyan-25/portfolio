const clean = (value) => (typeof value === 'string' ? value.trim() : '');

export function toAbsoluteUrl(path) {
  const value = clean(path);
  if (!value) return '';
  if (/^https?:\/\//i.test(value)) return value;
  if (typeof document === 'undefined') return value;
  return new URL(value.replace(/^\/+/, ''), document.baseURI).href;
}

export function projectUrl(slug) {
  return `/projects/${encodeURIComponent(slug)}`;
}

export function projectSlugFromPath(pathname) {
  const match = pathname.match(/^\/projects\/([^/]+)\/?$/);
  if (!match) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
}
