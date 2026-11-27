import { useCallback, useEffect, useState } from 'react';

// Routing via hash, come nel prototipo: #gioco, #gruppi, #profilo, #gruppo-<id>.
export type Route =
  | { name: 'gioco' }
  | { name: 'gruppi' }
  | { name: 'profilo' }
  | { name: 'gruppo'; id: string };

function parse(hash: string): Route {
  const h = hash.replace(/^#/, '');
  const m = /^gruppo-(.+)$/.exec(h);
  if (m) return { name: 'gruppo', id: decodeURIComponent(m[1]) };
  if (h === 'gruppi' || h === 'profilo') return { name: h };
  return { name: 'gioco' };
}

export const hrefFor = (r: Route) =>
  r.name === 'gruppo' ? `#gruppo-${encodeURIComponent(r.id)}` : `#${r.name}`;

export function useHashRoute() {
  const [route, setRoute] = useState(() => parse(location.hash));

  useEffect(() => {
    const onChange = () => {
      setRoute(parse(location.hash));
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  const navigate = useCallback((r: Route) => {
    location.hash = hrefFor(r);
  }, []);

  return { route, navigate };
}
