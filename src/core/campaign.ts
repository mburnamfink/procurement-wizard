import { FACTORY, moving } from '../content/demands.ts';
import { EVENT, SCENES, type Fx, type Scene } from '../content/people.ts';
import { EPITAPH, FIRM, MISSION, THEATRE } from '../content/world.ts';
import { assess, questionFor, techOpen } from './assess.ts';
import { between, intBetween, pick, shuffled, stream } from './rng.ts';
import * as R from './rules.ts';
import { MISSIONS, type AircraftType, type Battle, type Bloc, type Decision, type Mission, type News, type Plan, type Program, type Start, type State } from './types.ts';

const cost = (x: number) => `$${x.toFixed(2)}B`;
const year = (s: State) => R.yearOf(s.t);

export function newCampaign(seed: number): State {
  const r = stream(seed, 'world');
  const focus = shuffled(r, MISSIONS).slice(0, 3);
  const s: State = {
    seed, t: 0, phase: 'paper', trust: 6, trail: [], tension: 30, extra: 0, nextExtra: 0, sota: 0, researched: 0, ready: 0.9, strainLater: [],
    types: MISSIONS.map((m): AircraftType => ({
      id: `old-${m}`, name: MISSION[m].old.name, mission: m, firm: R.firmFor(seed, m, 1, 'proven'), gen: 0, q: 0, squadrons: MISSION[m].old.squadrons,
      unit: R.money(MISSION[m].unit * 0.6), room: 1, service: 3, since: 1943, retired: null, proven: true,
      look: { ...MISSION[m].look, shape: MISSION[m].look.shape === 'big' || MISSION[m].look.shape === 'bigprop' ? 'bigprop' : 'prop', nose: 0, hump: false },
      history: [{ year: 1943, text: MISSION[m].old.line }],
    })),
    programs: [], dead: [], lastFunded: R.byMission(() => 1945),
    known: { supersonic: intBetween(r, 2, 3), missiles: intBetween(r, 3, 4), icbm: intBetween(r, 5, 6) },
    theatres: shuffled(r, Object.keys(THEATRE)).slice(0, 3),
    rival: { q: R.byMission(() => 0), n: R.byMission((m) => 7 + (focus.includes(m) ? 2 : 0)), believes: R.byMission(() => 1.4) },
    boasts: 0, believed: false, own: [], strained: null, inflation: r() < 0.55, corridor: [], seen: [], room: null, doors: 2, used: [], votesSold: [], owed: [], collecting: null, factory: false,
    promises: [], bitter: {}, revealed: {}, toldBelief: -1, event: null, eventFacts: {}, warDone: false, blowback: null, lesson: null, hearings: 0, news: [], crises: 0, battles: [], end: null,
  };
  if (!s.types.some((x) => x.firm === 'meridian')) s.types.at(-1)!.firm = 'meridian';
  s.rival.believes = R.byMission((m) => R.ourPower(s, m) + between(r, -0.3, 0.3));
  const lancer = makeProgram(s, { mission: 'fighter', tech: 'proven', rush: false }, 'Lancer');
  lancer.stage = 'development';
  lancer.spent = 0.18;
  lancer.history = [{ year: 1945, text: 'Ordered in the last week of the war, to be ready for it.' }];
  s.programs.push(lancer);
  s.news = [
    { kind: 'lead', head: 'PEACE CONTINUES', body: `You have been appointed to buy the nation’s aircraft. Your predecessor left the job to spend more time with a lawyer. The fleet won the last war, and is now exactly wrong for the next one.` },
    { kind: 'world', head: 'EXPERTS PREDICT SHAPE OF NEXT WAR', body: `Intelligence expects it before 1961, in one of three places: ${s.theatres.map((x) => THEATRE[x]!.name).join(', ')}. The Rival will choose. It will choose wherever it thinks you are weakest.` },
    { kind: 'small', head: 'LANCER “NEARLY READY”', body: 'The new jet fighter needs only money. It has needed only money since 1945.' },
  ];
  drawCorridor(s);
  return s;
}

function makeProgram(s: State, x: Start, name?: string): Program {
  const n = [...s.programs, ...s.dead, ...s.types].filter((p) => p.mission === x.mission && p.name !== 'Lancer').length - 1;
  const names = MISSION[x.mission].names;
  const id = `p${s.programs.length + s.dead.length + s.types.length}-${s.t}-${x.mission}-${x.tech}`;
  const title = name ?? (x.tech === 'icbm' ? 'Longbow' : x.tech === 'atomic' ? 'Perpetua' : names[n % names.length]!);
  const look = { ...MISSION[x.mission].look };
  if (x.tech === 'icbm') look.shape = 'icbm';
  if (x.tech === 'new' && look.shape === 'jet') look.nose = 1;
  return {
    id, name: title, mission: x.mission, tech: x.tech, gen: x.tech === 'proven' || x.tech === 'atomic' ? 1 : 2, firm: R.firmFor(s.seed, x.mission, n + 1, x.tech), stage: x.rush ? 'prototype' : 'study',
    progress: 0, rushed: x.rush, ...R.hiddenTruth(s.seed, id, x.tech, x.rush), mods: { q: 0, unit: 0, room: x.tech === 'new' ? 2 : 1 }, asked: [], audited: false, spent: 0, look,
    history: [{ year: year(s), text: x.rush ? 'Went straight to a prototype, because a study would have taken time to say no.' : 'Began as a study. It was a very encouraging binder.' }],
  };
}

// ---- The corridor

const fits = (s: State, x: Scene): boolean => {
  if (s.used.includes(x.id) || s.t < (x.from ?? 0) || s.t > (x.to ?? 9)) return false;
  switch (x.needs) {
    case 'program': return s.programs.length > 0;
    case 'development': return s.programs.some((p) => p.stage === 'development');
    case 'nofactory': return !s.factory;
    case 'factory': return s.factory;
    case 'tense': return s.tension > 55;
    case 'trail': return R.trailWeight(s) >= 2;
    case 'supersonic': return s.t >= s.known.supersonic;
    case 'icbm': return s.t >= s.known.icbm;
    default: return true;
  }
};

function drawCorridor(s: State): void {
  const r = stream(s.seed, `corridor ${s.t}`);
  const out: Scene[] = [];
  for (const x of shuffled(r, SCENES.filter((y) => fits(s, y)))) if (out.length < 4 && !out.some((o) => o.who === x.who)) out.push(x);
  s.corridor = out.map((x) => x.id);
  s.seen = [];
  s.room = null;
  s.doors = s.collecting ? 1 : 2;
  s.collecting = null;
  s.votesSold = [];
}

export const sceneOf = (id: string): Scene => {
  const x = SCENES.find((y) => y.id === id);
  if (!x) throw new Error(`no scene ${id}`);
  return x;
};

/** Going back costs double, and the person is owed a favor as well. */
export function termsOf(s: State): Fx {
  const fx = sceneOf(s.room!.scene).fx;
  if (!s.room!.back) return fx;
  const spend = (fx.spend ?? 0) * 2;
  return { ...fx, spend: spend || 0.08, trail: (fx.trail ?? 0) > 0 ? fx.trail! + 1 : fx.trail ?? 0 };
}

function dearest(s: State): Program | null {
  return s.programs.reduce<Program | null>((a, p) => (!a || R.askOf(p) > R.askOf(a) ? p : a), null);
}

function applyInfo(s: State, fx: Fx): void {
  if (fx.audit) for (const p of s.programs) p.audited = true;
  if (fx.belief) s.toldBelief = s.t;
  if (fx.reveal) s.revealed[fx.reveal === 'worst' ? R.worstOf((m) => R.gapIn(s, m)) : fx.reveal] = s.t;
}

function applyDeal(s: State, x: Scene, fx: Fx): void {
  s.extra = R.money(s.extra + (fx.budget ?? 0) - (fx.spend ?? 0));
  s.nextExtra += fx.nextBudget ?? 0;
  s.tension = R.clamp(s.tension + (fx.tension ?? 0), 0, 100);
  s.trust = R.clamp(s.trust + (fx.trust ?? 0), 0, 10);
  if ((fx.trail ?? 0) > 0) s.trail.push({ year: year(s), text: fx.trailText ?? 'An arrangement.', weight: fx.trail! });
  if ((fx.trail ?? 0) < 0) {
    let n = -fx.trail!;
    for (const y of s.trail) { const d = Math.min(n, y.weight); y.weight -= d; n -= d; }
    s.trail = s.trail.filter((y) => y.weight > 0);
  }
  if (fx.vote) s.votesSold.push(x.who as Bloc);
  if (fx.factory) s.factory = true;
  if (fx.believed) s.believed = true;
  if (fx.own) s.own.push({ year: year(s), text: fx.own });
  if (fx.promise) s.promises.push({ to: x.who as Bloc, due: s.t + 1, mission: fx.promise });
  if (fx.cheaper) { const p = dearest(s); if (p && p.mult > 1) p.mult = 1 + (p.mult - 1) * (2 / 3); }
  if (fx.refit) { const y = bestIn(s, fx.refit); if (y) { y.q += 0.3; if (!fx.card) y.history.push({ year: year(s), text: 'Refitted under the heading “Miscellaneous Leather”.' }); } }
  if (fx.card) {
    const target = fx.cheaper ? dearest(s) : fx.refit ? bestIn(s, fx.refit) : bestIn(s, fx.card.mission);
    target?.history.push({ year: year(s), text: fx.card.text });
  }
  if (s.room!.back) { s.owed.push(x.who); s.collecting = x.who; s.own.push({ year: year(s), text: `Went back down the corridor to ask again. Everybody saw.` }); }
}

const bestIn = (s: State, m: Mission): AircraftType | null => R.typesIn(s, m).reduce<AircraftType | null>((a, x) => (!a || R.typePower(x, 1) > R.typePower(a, 1) ? x : a), null);

// ---- Events

function drawEvent(s: State): void {
  const r = stream(s.seed, `event ${s.t}`);
  s.event = null;
  if (R.trailWeight(s) >= 5 && s.hearings === 0) {
    s.event = 'hearing';
    s.hearings++;
    s.eventFacts = { trail: R.trailWeight(s), odds: R.convictionOdds(s), odds2: R.convictionOdds(s, true) };
  } else if (s.strained && s.programs.some((p) => p.id === s.strained!.program)) {
    s.event = 'bailout';
    s.eventFacts = { firm: FIRM[s.strained.firm].name, program: s.programs.find((p) => p.id === s.strained!.program)!.name };
  } else if (!s.warDone && s.t >= 2 && (s.t >= 4 || r() < 0.5)) {
    const x = shuffled(r, s.types.filter((y) => y.retired === null && y.gen >= 1))[0] ?? pick(r, s.types.filter((y) => y.retired === null));
    s.warDone = true;
    s.event = 'foreignwar';
    s.eventFacts = { type: x.name, id: x.id, mission: MISSION[x.mission].name, m: x.mission };
  }
  s.strained = null;
}

function resolveEvent(s: State, choice: number): void {
  const f = s.eventFacts;
  const r = stream(s.seed, `resolve ${s.t}`);
  if (choice < 0 || choice >= EVENT[s.event!]!.choices.length) throw new Error('no such choice');
  if (s.event === 'foreignwar') {
    const x = s.types.find((y) => y.id === f.id)!;
    const m = x.mission;
    if (choice === 0) { s.rival.q[m] += 0.1; s.own.push({ year: year(s), text: 'Stayed out of somebody else’s war. Nobody thanked you, which is how you could tell.' }); }
    if (choice === 1) { s.revealed[m] = s.t; s.tension += 4; }
    if (choice === 2) {
      s.extra = R.money(s.extra + 0.15); x.proven = true;
      s.blowback = { due: s.t + intBetween(r, 1, 2), mission: m, how: r() < 0.5 ? 'captured' : 'turned', name: x.name, year: year(s) };
      x.history.push({ year: year(s), text: 'Sold to a friendly government for somebody else’s war. It worked.' });
    }
    if (choice === 3) {
      const lost = Math.min(x.squadrons, intBetween(r, 1, 2));
      x.squadrons -= lost; x.proven = true; x.q += 0.2; s.revealed[m] = s.t; s.tension += 10;
      s.blowback = r() < 0.4 ? { due: s.t + 2, mission: m, how: 'captured', name: x.name, year: year(s) } : null;
      x.history.push({ year: year(s), text: `Sent to somebody else’s war. ${lost === 1 ? 'One squadron' : 'Two squadrons'} did not come back. What they learned is in every aircraft built since.` });
    }
    if (choice > 0) s.lesson = { mission: m, until: s.t + 2 };
  }
  if (s.event === 'bailout') {
    const p = s.programs.find((y) => y.name === f.program)!;
    if (choice === 0) { s.extra = R.money(s.extra - 0.15); p.history.push({ year: year(s), text: `Its builder went broke making it, and was paid $0.15B not to.` }); }
    else { p.progress = -0.5; p.history.push({ year: year(s), text: 'Spent two years half built, while lawyers ate lunch around it.' }); }
  }
  if (s.event === 'hearing') {
    const roll = r() * 100;
    const guilty = (choice === 1 && roll < Number(f.odds)) || (choice === 2 && roll < Number(f.odds2));
    if (choice === 0) { s.trust -= 2; for (const x of s.trail) x.weight /= 2; s.own.push({ year: year(s), text: 'Told a Hearing the truth. It took the stenographer by surprise.' }); }
    if (choice === 1) s.own.push({ year: year(s), text: 'Denied everything at a Hearing, including the date.' });
    if (choice === 2) { s.trust -= 1; let n = 2; for (const x of s.trail) { const d = Math.min(n, x.weight); x.weight -= d; n -= d; } s.trail = s.trail.filter((x) => x.weight > 0); s.own.push({ year: year(s), text: 'Blamed a junior clerk at a Hearing. The clerk had a family, and still does.' }); }
    if (guilty) finish(s, 'convicted', 'CONVICTED', `The letters were read aloud. You had a clear, confident signature. The heaviest entry was from ${s.trail.at(-1)?.year ?? year(s)}: “${s.trail.at(-1)?.text ?? 'An arrangement.'}”`);
  }
  s.event = null;
  checkLosses(s);
  if (!s.end) s.phase = 'desk';
}

// ---- The budget

function submit(s: State, p: Plan): void {
  const a = assess(s, p);
  if (a.problems.length) throw new Error(a.problems.join(' '));
  for (const [id, n] of Object.entries(p.buys)) if (!Number.isInteger(n) || n < 0 || n > R.maxOrder || (n > 0 && !s.types.some((x) => x.id === id && R.onSale(s, x)))) throw new Error('bad order');
  for (const x of p.starts) if (!techOpen(s, x.tech) || (x.tech !== 'proven' && !techFits(x))) throw new Error('that technology doesn’t exist yet');
  const news: News[] = [];
  const passed = a.yes >= 3;
  if (passed) {
    if (a.yes >= 4) s.trust = Math.min(10, s.trust + 1);
    news.push({ kind: 'small', head: a.yes === 5 ? 'BUDGET PASSES UNANIMOUSLY' : `BUDGET PASSES, ${a.yes} TO ${5 - a.yes}`, body: a.yes === 5 ? 'Observers are trying to find out what went wrong.' : a.yes === 4 ? 'You are described as “a safe pair of hands”, by people who have been in them.' : 'The losing side has asked for the winners’ names, for Christmas cards.' });
    spend(s, p, news);
  } else {
    s.trust -= 1;
    news.push({ kind: 'trouble', head: `BUDGET FAILS, ${a.yes} TO ${5 - a.yes}`, body: 'Last year’s budget was photocopied instead. Nothing was started, nothing was bought, and every program lost two years. You are described as “a learning experience”.' });
    for (const x of s.programs) x.history.push({ year: year(s), text: 'Stood still for two years, because a budget didn’t pass.' });
  }
  settlePromises(s, passed ? p : null, news);
  if (p.ops === 'thin' && passed) { s.strainLater = [0.15, 0.25]; s.ready -= 0.03; }
  else { const hit = s.strainLater.shift() ?? 0; s.ready = R.clamp(s.ready - hit + (hit ? 0 : 0.08), 0.4, 1); if (hit >= 0.1) news.push({ kind: 'trouble', head: 'SQUADRONS SHORT OF PARTS', body: 'This is the bill for the operations money you saved. Mechanics are building one working aircraft out of three hopeful ones.' }); }
  if (passed) show(s, p, news);
  world(s, p, news, passed);
  s.news = news;
  s.extra = R.money(s.nextExtra);
  s.nextExtra = 0;
  s.t++;
  checkLosses(s);
  if (s.end) return;
  if (s.t >= R.CYCLES) { finalWar(s); return; }
  for (const x of s.types) x.service++;
  drawCorridor(s);
  drawEvent(s);
  s.phase = 'paper';
}

const techFits = (x: Start) => (x.tech === 'new' ? ['fighter', 'defense', 'naval', 'bomber'].includes(x.mission) : x.mission === 'bomber');

function spend(s: State, p: Plan, news: News[]): void {
  const y = year(s);
  for (const id of p.retire) {
    const x = s.types.find((z) => z.id === id)!;
    x.retired = y;
    x.history.push({ year: y, text: x.gen === 0 ? 'Retired. The mechanics kept the good spanners.' : 'Retired early, to save money on spanners.' });
  }
  for (const x of s.types) {
    const n = p.buys[x.id] ?? 0;
    if (n > 0 && x.retired === null) {
      if (!x.history.some((h) => h.text.startsWith('Ordered'))) x.history.push({ year: y, text: `Ordered in numbers: ${n} squadrons at ${cost(x.unit)} each.` });
      x.squadrons += n;
      s.lastFunded[x.mission] = y;
    }
    if (p.refits.includes(x.id) && x.retired === null) {
      if (x.room < 1) throw new Error('no room to grow');
      const rockets = s.t >= s.known.missiles && (x.mission === 'fighter' || x.mission === 'defense' || x.mission === 'naval');
      x.q += rockets ? 0.5 : 0.35;
      x.room--;
      if (rockets) x.look = { ...x.look, rockets: true };
      else if (!x.look.hump) x.look = { ...x.look, hump: true };
      s.lastFunded[x.mission] = y;
      x.history.push({ year: y, text: rockets ? 'Refitted with guided rockets, which mostly guide.' : 'Refitted with new electronics. They went where the ashtray had been.' });
    }
  }
  if (p.research) s.researched = 1;
  const next: Program[] = [];
  for (const x of s.programs) {
    const how = p.programs[x.id] ?? 'fund';
    if (how === 'kill') { bury(s, x, 'killed'); news.push({ kind: 'plane', head: `${x.name.toUpperCase()} CANCELLED`, body: `${cost(x.spent)} was spent. ${EPITAPH(x, 'killed')}` }); continue; }
    const contract = p.contracts[x.id];
    const paid = R.fundCost(x, how, contract);
    x.spent = R.money(x.spent + paid);
    if (how === 'hold') { x.history.push({ year: y, text: 'Kept warm for two years at almost no cost, and almost no progress.' }); next.push(x); continue; }
    s.lastFunded[x.mission] = y;
    const q = questionFor(s, x);
    if (q) {
      const o = q.options[p.answers[x.id]!]!;
      x.asked.push(q.id);
      x.mods = { q: x.mods.q + o.q, unit: x.mods.unit + o.unit, room: x.mods.room + o.room };
      x.look = { ...x.look, ...o.look };
      x.history.push({ year: y, text: o.card });
    }
    if (x.stage === 'development') {
      if (contract === 'plus' && s.inflation && s.t >= 2 && s.t <= 4) { s.nextExtra -= R.money(paid * 0.2); news.push({ kind: 'trouble', head: 'PRICES RISE', body: `${x.name} is on cost-plus, so the difference is yours: ${cost(paid * 0.2)} comes out of the next budget.` }); }
      if (contract === 'fixed' && (x.mult > 1.6 || (s.inflation && s.t >= 2 && s.t <= 4))) s.strained = { program: x.id, firm: x.firm };
    }
    x.progress += how === 'slow' ? 0.5 : 1;
    if (x.progress >= 1) { x.progress = 0; if (advance(s, x, news)) next.push(x); } else next.push(x);
  }
  for (const x of p.starts) { const made = makeProgram(s, x); made.spent = R.startCost(x); s.lastFunded[x.mission] = y; made.progress = 0; s.programs = next; if (advance(s, made, news)) next.push(made); }
  s.programs = next;
}

function bury(s: State, x: Program, how: string): void {
  x.history.push({ year: year(s), text: EPITAPH(x, how) });
  s.dead.push({ name: x.name, mission: x.mission, look: x.look, from: x.history[0]!.year, to: year(s), spent: x.spent, history: x.history });
}

/** Move a paid-up Program to its next stage. Returns false when it leaves the list. */
function advance(s: State, x: Program, news: News[]): boolean {
  if (x.stage === 'study') { x.stage = 'prototype'; return true; }
  if (x.stage === 'prototype') {
    x.stage = 'development';
    const over = x.mult > 1.5;
    if (x.tech === 'atomic') news.push({ kind: 'plane', head: 'PERPETUA MAY FLY FOREVER', body: 'The atomic-powered bomber’s engine runs beautifully. It cannot currently be stood near. The physicists give it one chance in three, and are paid by the chance.' });
    else news.push({ kind: 'plane', head: `${x.name.toUpperCase()} FLIES`, body: `${x.bias > 0 ? 'The test pilot landed smiling.' : x.bias < -0.25 ? 'The test pilot landed, and asked for a chair.' : 'The test pilot called it “an aircraft”.'} The bill for finishing it is now ${cost(R.askOf(x))}${over ? ', which is not the number anybody remembers saying' : ''}.` });
    return true;
  }
  if (x.tech === 'atomic') { bury(s, x, 'atomic'); s.trust -= 1; news.push({ kind: 'plane', head: 'PERPETUA RETIRED BEFORE USE', body: EPITAPH(x, 'atomic') }); return false; }
  const type: AircraftType = {
    id: `t-${x.id}`, name: x.name, mission: x.mission, firm: x.firm, gen: x.gen, q: R.programQuality(s, x), squadrons: 2, unit: R.programUnit(x), room: Math.max(0, x.mods.room), service: -1, since: year(s) + 2, retired: null,
    proven: false, look: x.look, history: [...x.history, { year: year(s) + 2, text: `Entered service. Developing it cost ${cost(x.spent)}.${x.mult > 1.6 ? ' The brochure had said about half that.' : ''}` }],
  };
  s.types.push(type);
  news.push({ kind: 'plane', head: `${x.name.toUpperCase()} ENTERS SERVICE`, body: `The first two squadrons have arrived. More will cost ${cost(type.unit)} each. ${x.look.hump ? 'It has a hump. Everyone has agreed not to mention the hump.' : 'It’s handsome from most sides.'}` });
  return false;
}

function settlePromises(s: State, p: Plan | null, news: News[]): void {
  for (const x of s.promises.filter((y) => y.due === s.t)) {
    const m: Mission[] = x.mission === 'fighter' ? ['fighter', 'defense'] : [x.mission];
    const kept = !!p && (s.lastFunded && m.some((k) => s.lastFunded[k] === year(s)));
    if (!kept) {
      s.trust -= 1; s.bitter[x.to] = s.t + 2;
      news.push({ kind: 'trouble', head: 'A PROMISE IS MISSED', body: `You gave your word that ${MISSION[x.mission].name} would be looked after. It wasn’t. That vote is closed to you for two budgets, and the story isn’t.` });
    }
  }
  s.promises = s.promises.filter((y) => y.due > s.t);
  if (s.factory && p && !FACTORY.ok(s, p, 0) && !s.types.some((x) => x.firm === 'meridian' && (p.buys[x.id] ?? 0) > 0)) {
    const busy = s.programs.some((x) => x.firm === 'meridian' && moving(p, x)) || s.programs.some((x) => x.firm === 'meridian' && x.history[0]!.year === year(s));
    if (!busy) { s.trust -= 1; news.push({ kind: 'trouble', head: 'FACTORY FALLS SILENT', body: 'You signed a letter saying Meridian Heavy would always have work. The Senator has read it aloud on the radio, with pauses.' }); }
  }
}

function show(s: State, p: Plan, news: News[]): void {
  const m = p.show.mission;
  if (p.show.kind === 'quiet' || !m) return;
  const bel = s.rival.believes;
  if (p.show.kind === 'reveal') { bel[m] = R.ourPower(s, m); s.tension += 2; news.push({ kind: 'world', head: 'RIVAL ATTACHÉ GIVEN TOUR', body: `He was shown your real ${MISSION[m].name} squadrons, and counted them twice. He now believes exactly what is true, which is a novelty for him.` }); return; }
  const real = s.programs.some((x) => x.mission === m && x.stage !== 'study') || s.types.some((x) => x.mission === m && x.gen >= 1 && x.retired === null);
  const odds = s.believed ? 1 : R.clamp((real ? 0.8 : 0.5) - s.boasts * 0.1, 0.2, 0.9);
  const ok = stream(s.seed, `boast ${s.t}`)() < odds;
  s.believed = false; s.boasts++; s.tension += 6;
  const star = s.programs.find((x) => x.mission === m && x.stage !== 'study')?.name ?? bestIn(s, m)?.name ?? 'an aircraft';
  if (ok) bel[m] += 1.1; else bel[m] = R.ourPower(s, m) - 0.3;
  s.own.push({ year: year(s), text: `Announced a record for ${star} that it had never set.` });
  const target = s.types.find((x) => x.name === star) ?? s.programs.find((x) => x.name === star);
  target?.history.push({ year: year(s), text: 'Set a world record in a press release.' });
  news.push({ kind: 'world', head: `${star.toUpperCase()} BREAKS RECORD`, body: `You announced it in Paris. The Rival’s delegation took four hundred photographs. ${s.boasts > 1 ? 'Some of them were of your face.' : 'So did your own Congress.'} Whether they believed you is another matter.` });
}

function world(s: State, p: Plan, news: News[], passed: boolean): void {
  const r = stream(s.seed, `year ${s.t}`);
  const next = s.t + 1;
  s.sota += 0.05 + (s.researched ? 0.07 : 0);
  if (s.researched) { s.researched = 0; const k = (['supersonic', 'missiles', 'icbm'] as const).find((x) => s.known[x] > next); if (k && r() < 0.4) s.known[k]--; }
  // The Rival builds: jets early, supersonic late, and first where it cares most.
  const focus = MISSIONS.filter((m) => s.rival.n[m] >= 9 && MISSION[m]);
  for (const m of MISSIONS) {
    const keen = focus.includes(m);
    const top = m === 'close' || m === 'lift' ? 0.9 : keen ? 1.6 : 1.15;
    const pace = m === 'close' || m === 'lift' ? 0.15 : keen ? 0.26 : 0.19;
    s.rival.q[m] = Math.max(s.rival.q[m], Math.min(top, s.rival.q[m] + pace * between(r, 0.7, 1.25)));
    if (r() < 0.3) s.rival.n[m] += keen ? 0.6 : 0.4;
    s.rival.believes[m] += (R.ourPower(s, m) - s.rival.believes[m]) * 0.5 + between(r, -0.08, 0.08);
  }
  const script: [number, string, string][] = [
    [8, 'RIVAL TESTS ATOMIC BOMB', 'It was expected in 1953. Intelligence says it is “ahead of the estimate, but only in the sense of time”.'],
    [14, 'WAR ON A DISTANT PENINSULA', 'Nobody important lived there until Tuesday.'],
    [4, 'ARMS TALKS OPEN', 'Both sides brought maps. Neither side recognised the other’s.'],
    [-12, 'RIVAL’S LEADER DIES', 'His successors were all standing very close by at the time, and say so.'],
    [-5, 'SUMMIT “CORDIAL”', 'The two leaders discussed kitchens for an hour. Kitchens are thought to be safe.'],
    [12, 'RIVAL PUTS OBJECT IN SPACE', 'It’s the size of a melon and says “beep”. Congress has asked whether you have a melon.'],
    [3, 'TROOPS MASS, UNMASS, MASS', 'Satellite states describe the exercise as “routine”, using the same sentence.'],
  ];
  const [d, head, body] = script[s.t]!;
  s.tension += d - 3;
  news.push({ kind: 'world', head, body });
  if (R.gapIn(s, 'bomber') > 0.6) { s.tension += 5; news.push({ kind: 'world', head: 'RIVAL “ALARMED” BY YOUR BOMBERS', body: 'You are well ahead. They have started sleeping with the lights on, and one hand near a telephone.' }); }
  if (next === s.known.supersonic - 1) news.push({ kind: 'lead', head: 'RUMOR: FASTER THAN SOUND', body: 'A test pilot has gone faster than sound and come back. A supersonic plane can be started now, by the brave. Everything built before it is about to look like furniture.' });
  if (next === s.known.supersonic) news.push({ kind: 'lead', head: 'SOUND BARRIER “MOSTLY BROKEN”', body: 'Supersonic flight works, more or less. New fighters, interceptors, naval jets and bombers can use it. The early ones are expensive and unreliable, like the people selling them.' });
  if (next === s.known.missiles) news.push({ kind: 'lead', head: 'GUIDED ROCKET FINDS TARGET', body: 'It has been hitting things since March, some of them intended. Refits for fighters, interceptors and naval jets now do more.' });
  if (next === s.known.icbm - 1) news.push({ kind: 'lead', head: 'RUMOR: BOMBER WITHOUT A CREW', body: 'Engineers propose a rocket that crosses an ocean and lands on a city. It’s called an ICBM. General Oakes has asked where the pilot sits.' });
  if (s.blowback && s.blowback.due === s.t) {
    const b = s.blowback;
    s.rival.q[b.mission] += 0.3; s.trust -= 1; s.blowback = null;
    news.push({ kind: 'trouble', head: b.how === 'captured' ? `${b.name.toUpperCase()} FOUND IN RIVAL HANGAR` : 'FRIENDLY GOVERNMENT STOPS BEING FRIENDLY', body: b.how === 'captured' ? `One you sent abroad in ${b.year} was captured nearly intact. The Rival has copied it, including a mistake.` : `The aircraft you sold in ${b.year} are now flown by the people you sold them to defend against. People have been killed with them. The Rival’s engineers were invited to look.` });
    s.own.push({ year: year(s), text: b.how === 'captured' ? `Sent ${b.name} abroad in ${b.year}. The Rival got one too.` : `Sold ${b.name} to a government in ${b.year}. It was used on that country’s own people.` });
  }
  const chance = s.t === 0 ? 0 : 0.14 + s.tension / 350 + (p.ops === 'thin' ? 0.15 : 0);
  if (s.crises < 3 && s.t < R.CYCLES - 1 && r() < chance) crisis(s, news, passed);
}

const CRISIS: Record<Mission, [string, string]> = {
  fighter: ['the Eastern air corridor', 'Rival fighters tested your patrols for eleven days.'],
  defense: ['the northern coast', 'Rival bombers flew toward you, turned around, and did it again closer.'],
  bomber: ['the bases at Halt', 'Both sides put their bombers on alert, to see who would blink.'],
  close: ['a border valley', 'A brigade was surrounded, and asked for help from the air.'],
  naval: ['the Gulf', 'Two fleets spent a month in the same small piece of sea.'],
  lift: ['a city with its roads closed', 'It needed everything flown in: coal, milk, coffins, chocolate.'],
};

export function causesFor(s: State, m: Mission, gap: number): string {
  const best = bestIn(s, m);
  const n = R.typesIn(s, m).reduce((a, x) => a + x.squadrons, 0);
  const last = s.lastFunded[m];
  if (!best) return `${MISSION[m].name}: you had retired everything that did this job.`;
  if (gap >= 0.4) return `${MISSION[m].name}: ${best.name} was better than what it met${best.proven && best.gen > 0 ? ', and had already been tested in somebody else’s war' : ''}.`;
  if (s.ready < 0.75) return `${MISSION[m].name}: a quarter of the squadrons couldn’t fly. That was the operations money you saved.`;
  if (last <= 1945) return `${MISSION[m].name}: you never put a dollar into it. The crews flew ${best.name}, from the last war.`;
  if (gap >= -0.5) return `${MISSION[m].name}: ${Math.round(n)} squadrons, the best of them in ${best.name}, were about as good as what they met.`;
  if (best.gen === 0) return `${MISSION[m].name}: the crews were still flying ${best.name}, from the last war. You last spent money here in ${last}.`;
  if (n < s.rival.n[m] * 0.6) return `${MISSION[m].name}: ${best.name} was good enough, but there were only ${Math.round(n)} squadrons.`;
  return `${MISSION[m].name}: ${best.name} was a step behind what it met. You last spent money here in ${last}.`;
}

function hurt(s: State, m: Mission, n: number): number {
  let left = n, lost = 0;
  for (const x of R.typesIn(s, m)) { const d = Math.min(left, Math.max(0, x.squadrons - 1)); x.squadrons -= d; left -= d; lost += d; }
  return lost;
}

function crisis(s: State, news: News[], passed: boolean): void {
  s.crises++;
  const m = R.worstOf((k) => s.rival.believes[k] - R.rivalPower(s, k));
  const gap = R.gapIn(s, m);
  const outcome = R.outcomeOf(gap);
  const lost = hurt(s, m, outcome === 'disaster' ? 2 : outcome === 'costly' ? 1 : 0);
  s.trust += outcome === 'triumph' ? 1 : outcome === 'costly' ? -1 : outcome === 'disaster' ? -2 : 0;
  s.tension += outcome === 'triumph' ? 5 : 2;
  const [place, line] = CRISIS[m];
  const cause = causesFor(s, m, gap) + (passed ? '' : ' The budget that might have helped didn’t pass.');
  const b: Battle = { place, missions: [{ mission: m, gap, types: R.typesIn(s, m).map((x) => x.name).join(' and ') }], outcome, causes: [cause], lost };
  s.battles.push(b);
  bestIn(s, m)?.history.push({ year: year(s), text: outcome === 'triumph' ? `Won an argument over ${place}.` : outcome === 'held' ? `Held the line over ${place}.` : `Was sent to ${place}, and should have been replaced first. ${lost ? 'Crews were lost.' : ''}`.trim() });
  const verdict = { triumph: 'They went home. So did everyone you sent.', held: 'It held, narrowly.', costly: `It cost ${lost ? 'a squadron' : 'more than it should have'}.`, disaster: `It was lost${lost ? `, with ${lost === 1 ? 'a squadron' : 'two squadrons'}` : ''}.` }[outcome];
  news.unshift({ kind: 'lead', head: `CRISIS: ${place.toUpperCase()}`, body: `${line} They chose it because they thought you were weakest there. ${verdict} ${cause}` });
}

function finalWar(s: State): void {
  const [place, a, b] = s.theatres.map((id): [string, Mission, Mission] => [id, ...THEATRE[id]!.missions])
    .reduce((x, y) => (believedGap(s, y[0]) < believedGap(s, x[0]) ? y : x));
  const ga = R.gapIn(s, a), gb = R.gapIn(s, b);
  const gap = R.pairGap(ga, gb);
  const outcome = R.outcomeOf(gap);
  const lost = (outcome === 'disaster' ? 4 : outcome === 'costly' ? 2 : outcome === 'held' ? 1 : 0);
  const cut = hurt(s, a, Math.ceil(lost / 2)) + hurt(s, b, Math.floor(lost / 2));
  const theatre = THEATRE[place]!;
  s.battles.push({ place: theatre.name, missions: [a, b].map((m) => ({ mission: m, gap: m === a ? ga : gb, types: R.typesIn(s, m).map((x) => x.name).join(' and ') })), outcome, causes: [causesFor(s, a, ga), causesFor(s, b, gb)], lost: cut });
  for (const m of [a, b]) bestIn(s, m)?.history.push({ year: 1961, text: { triumph: `Fought over ${theatre.name}, and won.`, held: `Fought over ${theatre.name} to a line on a map.`, costly: `Fought over ${theatre.name}. Too many crews didn’t come back.`, disaster: `Was lost over ${theatre.name}, with most of its crews.` }[outcome] });
  if (outcome === 'disaster') finish(s, 'defeat', 'DEFEAT', `The Rival came to ${theatre.name}, because it believed you were weakest there. It was right.`);
  else {
    s.trust = R.clamp(s.trust + (outcome === 'triumph' ? 2 : outcome === 'held' ? 0 : -2), 0, 10);
    if (s.trust <= 0) fired(s);
    else finish(s, 'survived', outcome === 'triumph' ? 'VICTORY' : outcome === 'held' ? 'THE LINE HOLDS' : 'A COSTLY PEACE', `The Rival came to ${theatre.name}, because it believed you were weakest there. ${{ triumph: 'It was mistaken.', held: 'It was nearly right.', costly: 'It was right enough.' }[outcome]}`);
  }
}
export const believedGap = (s: State, id: string) => { const [a, b] = THEATRE[id]!.missions; const g = (m: Mission) => s.rival.believes[m] - R.rivalPower(s, m); return R.pairGap(g(a), g(b)); };

const fired = (s: State) => finish(s, 'fired', 'FIRED', 'The services have stopped returning your calls, and Congress has started. You’re given a clock. It’s already running slow.');
function checkLosses(s: State): void {
  s.trust = R.clamp(s.trust, 0, 10);
  if (s.end) return;
  if (s.tension >= 100) finish(s, 'nuclear', 'THE LAST EDITION', 'Someone picked up a telephone and wasn’t believed. Every aircraft you bought performed exactly as specified.');
  else if (s.trust <= 0) fired(s);
  s.tension = R.clamp(s.tension, 0, 100);
}
function finish(s: State, kind: NonNullable<State['end']>['kind'], head: string, body: string): void {
  s.end = { kind, head, body };
  s.phase = 'end';
  s.event = null;
  for (const x of [...s.programs]) { x.history.push({ year: year(s), text: 'Still unfinished when you left. Your successor has asked what it’s for.' }); s.dead.push({ name: x.name, mission: x.mission, look: x.look, from: x.history[0]!.year, to: year(s), spent: x.spent, history: x.history }); }
  s.programs = [];
}

export function decide(state: State, d: Decision): State {
  const s = structuredClone(state);
  const need = (phase: State['phase']) => { if (s.phase !== phase) throw new Error(`can’t do that now (${s.phase})`); };
  switch (d.t) {
    case 'read': need('paper'); s.phase = s.event ? 'event' : 'desk'; break;
    case 'event': need('event'); resolveEvent(s, d.choice); break;
    case 'call': {
      need('desk');
      if (!s.corridor.includes(d.scene) || (s.room && !s.room.done)) throw new Error('not in the corridor');
      const back = s.seen.includes(d.scene);
      if (back && (s.doors < 1 || s.used.includes(d.scene))) throw new Error('nothing more to discuss');
      if (!back) s.seen.push(d.scene);
      s.room = { scene: d.scene, door: false, done: false, back };
      break;
    }
    case 'door': {
      need('desk');
      if (!s.room || s.room.done || s.room.door || s.doors < 1) throw new Error('the door is staying open');
      s.doors--; s.room.door = true; s.used.push(s.room.scene);
      applyInfo(s, sceneOf(s.room.scene).fx);
      break;
    }
    case 'deal': {
      need('desk');
      if (!s.room?.door || s.room.done) throw new Error('no deal on the table');
      if (d.accept) applyDeal(s, sceneOf(s.room.scene), termsOf(s));
      s.room.done = true;
      checkLosses(s);
      break;
    }
    case 'dismiss': need('desk'); if (s.room?.door && !s.room.done) throw new Error('answer first'); s.room = null; break;
    case 'submit': need('desk'); submit(s, d.plan); break;
  }
  return s;
}
