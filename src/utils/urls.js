const clean = (value) => (typeof value === 'string' ? value.trim() : '');

export function toAbsoluteUrl(path) {
  const value = clean(path);
  if (!value) return '';
  if (/^https?:\/\//i.test(value)) return value;
  if (typeof document === 'undefined') return value;
  return new URL(value.replace(/^\/+/, ''), document.baseURI).href;
}
