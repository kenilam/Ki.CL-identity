/**
 * Whether the browser reached the api over https, from the `proto` the api
 * forwards in `Forwarded` (RFC 7239). Without one, the cookies are written
 * for https.
 */
export function secure(header: string | undefined): boolean {
  const proto = header
    ?.split(',')[0]
    ?.split(';')
    .map((pair) => {
      return pair.trim().split('=');
    })
    .find(([name]) => {
      return name?.toLowerCase() === 'proto';
    })?.[1];

  return proto?.replaceAll('"', '').toLowerCase() !== 'http';
}
