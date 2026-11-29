export function parse(header: string | undefined): Record<string, string> {
  const cookies: Record<string, string> = {};

  for (const part of header?.split(';') ?? []) {
    const eq = part.indexOf('=');
    const key = part.slice(0, eq).trim();

    if (eq === -1 || !key) {
      continue;
    }

    cookies[key] = decodeURIComponent(part.slice(eq + 1).trim());
  }

  return cookies;
}
