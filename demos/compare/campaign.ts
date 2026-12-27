/** A real campaign, played by a script up to 1956, so that the demos have a fleet to compare. */
import * as M from '../../src/rules/model.ts';

export function campaign(seed = 7): M.State {
  let s = M.newGame(seed);
  const go = (a: M.Act) => {
    if (!M.refuse(s, a)) s = M.act(s, a);
  };
  go({ t: 'choose', heavy: false });
  const fixes: Record<number, M.Fix[]> = { 1950: ['fit:sight', 'engine'], 1952: ['fit:tail', 'fit:sight', 'engine'], 1955: ['engine'] };
  while (s.phase !== 'end' && s.year < 1956) {
    if (s.phase === 'news') {
      go({ t: 'read' });
      continue;
    }
    if (s.poacher) go({ t: 'poach', a: 'let' });
    if (s.visitor) go({ t: 'answer', a: s.year % 2 ? 'fit' : 'no' });
    if (s.visitor === 'contest') go({ t: 'answer', a: 'climb' });
    if (!s.next) for (const f of fixes[s.year] ?? []) go({ t: 'fix', f });
    if (s.year === 1950) go({ t: 'clean', long: false, items: ['tooling', 'tail'] });
    if (s.year === 1953) go({ t: 'clean', long: true, items: ['cannon', 'sight', 'radar', 'crew', 'tanks'] });
    go({ t: 'order', n: Math.floor(M.most(s) * 0.8) });
    go({ t: 'submit' });
  }
  if (s.phase === 'news') go({ t: 'read' });
  return s;
}
