export function withBase(path = '') {
  return `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
}

export function imageURL(path: string) {
  if (/^https?:\/\//i.test(path)) return path;
  return withBase(path);
}
