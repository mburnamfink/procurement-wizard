/** Replays saved campaigns and prints what the player did, with the hidden numbers beside it.
 *  Usage: npm run replay -- log.json [more.json]. See docs/playtests.md. */
import fs from 'node:fs';
import { decide, newCampaign } from '../src/core/campaign.ts';
import * as R from '../src/core/rules.ts';
import { assess, questionFor } from '../src/core/assess.ts';
import { MISSIONS as M } from '../src/core/types.ts';
import { viewOf } from '../src/core/view.ts';
for (const file of process.argv.slice(2)) {
  const { rules = 1, seed, log } = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (rules !== R.RULES) { console.log(`${file} was played on rules ${rules}, and this is rules ${R.RULES}. Check out the commit it was played on. See docs/playtests.md.`); continue; }
  let s = newCampaign(seed);
  console.log(`\n##### ${file.split('/').pop()} seed ${seed}, war options: ${s.theatres}`);
  const total: Record<string, number> = {};
  try { for (const d of log) {
    if (d.t === 'event') console.log(`  event ${s.event}: choice ${d.choice}`);
    if (d.t === 'deal') console.log(`  deal ${s.room!.scene}: ${d.accept}`);
    if (d.t === 'submit') {
      const a = assess(s, d.plan), p = d.plan;
      const opened = s.corridor.filter((x) => s.seen.includes(x)).length;
            for (const l of a.lines) total[l.kind] = (total[l.kind] ?? 0) + l.cost;
      total.unspent = (total.unspent ?? 0) + a.left;
      console.log(`${1947 + 2 * s.t}: funds ${a.funds.toFixed(2)} left ${a.left.toFixed(2)} votes ${a.yes} talked ${opened}/4 | ${a.lines.map((l) => `${l.label} ${l.cost}`).join(', ')} | show ${p.show.kind} ${p.show.mission ?? ''} | retire ${p.retire} | starts ${p.starts.map((x: any) => `${x.mission}/${x.tech}${x.rush ? '/rush' : ''}`)}`);
      for (const x of s.programs) { const q = questionFor(s, x); if (q && p.answers[x.id] !== undefined) console.log(`    asked ${x.name}: ${q.id} -> ${q.options[p.answers[x.id]]!.label}`); }
      console.log('    true gap    ', M.map((m) => `${m} ${R.gapIn(s, m).toFixed(1)}`).join('  '));
      console.log('    Rival thinks', M.map((m) => `${m} ${(s.rival.believes[m] - R.rivalPower(s, m)).toFixed(1)}`).join('  '));
    }
    s = decide(s, d);
  } } catch (e) { console.log('replay stopped:', (e as Error).message); }
  console.log('spent', Object.entries(total).map(([k, v]) => `${k} ${v.toFixed(2)}`).join('  '), '| trust', s.trust.toFixed(1), 'tension', s.tension.toFixed(0), 'trail', R.trailWeight(s));
  for (const b of s.battles) console.log('battle', b.place, b.outcome, b.missions.map((m) => `${m.mission} ${m.gap.toFixed(2)} [${m.types}]`).join(' + '));
  console.log('END', s.end?.head, '|', viewOf(s).fate.name, '| fleet', s.types.filter((x) => x.retired === null).map((x) => `${x.name} ${Math.round(x.squadrons)}`).join(', '));
}
