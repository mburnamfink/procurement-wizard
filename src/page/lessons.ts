/** What Mr. Lyle teaches, and when. Each lesson is an idea. It names no buttons and has no numbers of its own, so it only needs rewriting when the idea changes.
 *  How he's shown, and how a button is found, is in guide.ts. */
import type { Tab } from './state.ts';
import type { Act, State } from '../rules/types.ts';
import * as M from '../rules/model.ts';

/** Things on the page worth pointing at that aren't buttons. Whatever draws one marks it with `data-see`. */
export type Sight = 'slices' | 'forecast' | 'gear' | 'promises';
/** Something the player can do, something to look at, or a whole tab. */
export type Point = { act: Act['t'] } | { see: Sight } | { tab: Tab };
export interface Lesson {
  id: string;
  /** Whether this is the moment. `taught` is the lessons he's finished. */
  when: (s: State, taught: ReadonlySet<string>) => boolean;
  /** Mr. Lyle, who's always right about what to press and wrong about why. */
  say: string | ((s: State) => string);
  /** What's true. */
  fact: (s: State) => string;
  at?: Point;
}
/** Which tab each thing is on, for when it isn't showing. Null if it's never on a tab. */
export const HOME: Record<Act['t'] | Sight, Tab | null> = {
  choose: null,
  read: null,
  submit: null,
  answer: 'door',
  poach: 'door',
  fix: 'plane',
  refit: 'fleet',
  clean: 'next',
  research: 'lab',
  scrap: 'fleet',
  guard: 'fleet',
  order: 'buy',
  early: 'buy',
  save: 'buy',
  slices: null,
  forecast: 'buy',
  promises: 'buy',
  gear: 'next',
};
const desk = (s: State) => s.phase === 'desk',
  where = (s: State, join: string) =>
    M.maybe(s)
      .map((n) => `**${M.NEED[n].where}**`)
      .join(` ${join} `);

/** The first one that's due and hasn't been taught is the one he gives. */
export const LESSONS = [
  {
    id: 'size',
    when: (s) => s.phase === 'choice',
    say: '“They’re both *marvelous*. We make both. You can only have one, which I’ve raised with people.”',
    fact: (s) =>
      `The light one is for dogfights, and for buying in numbers. The heavy one is for bombers and long distances. The first crisis will be fought ${where(s, 'or')}, so pick for those. If you can’t tell, each card says how many you could buy, and how many it would take.`,
    at: { act: 'choose' },
  },
  {
    id: 'slices',
    when: desk,
    say: '“That’s your share of the budget. When it’s gone, so are you. I’d be *very* sorry. I’d have to learn a new name.”',
    fact: (s) =>
      `You have **${s.slices}** slices of the defense budget. They’re your money every year, and your score at the end. Saying no costs some, and so do starting a new plane and losing a crisis. Lose them all and you’re out.`,
    at: { see: 'slices' },
  },
  {
    id: 'visitor',
    when: (s) => desk(s) && !!s.visitor && !s.answer,
    say: (s) =>
      s.visitor !== 'contest' && M.item(s.visitor!).who === 'lyle'
        ? '“People will come in and *ask* for things. This one’s me. I’d hear him out.”'
        : '“People will come in and *ask* for things. I’d say yes. I’m often one of them.”',
    fact: () =>
      'Everybody wants something added to your plane, and you have to answer before the year can end. Each answer shows what it costs. Yes changes the plane, for better and worse. No costs you slices. A promise costs money every year, and much more if you break it.',
    at: { act: 'answer' },
  },
  {
    id: 'service',
    when: (s) => desk(s) && !!s.poacher && !s.stance[s.poacher],
    say: '“I *admire* the other services. We sell to them as well.”',
    fact: (s) =>
      `They want to take over ${M.NOUN[s.poacher!]} fights. **Help**, and you never have to win one again, but a slice is gone for good. **Undercut** them, and you get a slice and their money, but you have to win that fight every time. Leave them alone, and nothing changes.`,
    at: { act: 'poach' },
  },
  {
    id: 'report',
    when: (s) => s.phase === 'news' && s.fought.at(-1)?.year === s.year - 1,
    say: '“You won, or you didn’t. Either way, I’d say you want *more planes*.”',
    fact: () =>
      'The table shows how many of yours could fly, how many got there, and what each was worth against one of theirs. If you lost, one of those three is the reason, and it’s what to change next.',
    at: { act: 'read' },
  },
  {
    id: 'forecast',
    when: desk,
    say: '“It’s a picture of a war. The green is *you*. People like to see more green. I can get you more green.”',
    fact: (s) =>
      `There’s a **${M.odds(s)}%** chance of a fight this year, and it goes up every quiet year. Each bar is one kind of fight. Get the green past the red line and you’d win it. The words under the name say what kind of plane it needs.`,
    at: { see: 'forecast' },
  },
  {
    id: 'buy',
    when: (s) => desk(s) && !s.order && s.plane.built < s.plane.plan && M.most(s) > 0,
    say: '“I’ve worked out how many you need. It’s *all* of them. I didn’t even use a pencil.”',
    fact: () =>
      'Only planes you’ve bought can fight. Choose how many, and watch the green move. Every plane also costs money to keep, every year after this one. Some of whatever you don’t spend disappears.',
    at: { act: 'order' },
  },
  {
    id: 'year',
    when: (s) => desk(s) && !M.refuse(s, { t: 'submit' }),
    say: '“Press that and a whole year goes by. You won’t feel a thing. I’ve *never* felt a thing.”',
    fact: () =>
      'Everything you’ve decided happens at once, and then you find out whether anybody came. Until you press it, you can undo any of it.',
    at: { act: 'submit' },
  },
  {
    id: 'promise',
    when: (s) => desk(s) && s.owed.length > 0,
    say: '“A *promise*! I love those. They’re free, and then one day they aren’t.”',
    fact: (s) =>
      `You’ve promised ${M.low(M.item(s.owed[0]!.id).name)} by **${s.owed[0]!.due}**. You pay for a study every year until it’s on a plane. If it never is, you lose slices.`,
    at: { see: 'promises' },
  },
  {
    id: 'fix',
    when: (s) => desk(s) && s.year > M.FIRST && !s.next && !s.fixed && M.fixes(s).length > 0,
    say: '“One change a year. I asked for two. They said it’s a *plane*, not a hotel.”',
    fact: () =>
      'You can change the plane you’re buying once a year. Every pound makes it slower, and every dollar means fewer of them, so each choice shows what it does in the fights that may be coming. It only changes the ones you buy from now on.',
    at: { act: 'fix' },
  },
  {
    id: 'crisis',
    when: (s) => desk(s) && s.past > 0 && !M.isWar(s),
    say: '“You and the Rival are *learning* from each other. It’s practically a friendship.”',
    fact: (s) => {
      const f = s.fought.at(-1)!;
      return `Each crisis settles half of the war. ${f.how === 'held' ? 'You held this one, so the Rival will try its other idea' : 'You lost this one, so the Rival will do it again'}${M.gone(s).includes(f.half) ? ', except that it’s somebody else’s job now' : `. That half will be fought **${M.NEED[f.half].where}**`}. You can start getting ready now.`;
    },
    at: { tab: 'past' },
  },
  {
    id: 'design',
    when: (s) => desk(s) && !s.next && s.year > s.plane.begun + 1 && !M.refuse(s, { t: 'clean', long: false, items: [] }),
    say: '“A clean sheet! *Anything* can go on it. I’ve brought a list. Put it all on, and we’ll see if it leaves the ground.”',
    fact: () =>
      `Nothing is free. A gadget helps in some fights, and costs weight, money and days in the hangar. Try one, watch the shape of the plane change, and take it off again if you don’t like it. When you’re happy, start the plane. It takes **${M.YEARS} years** and costs **${M.cleanCost([])} slices**, and the old plane gets no more fixes.`,
    at: { see: 'gear' },
  },
  {
    id: 'jar',
    when: (s) => desk(s) && !!s.next && !s.save && M.mostSave(s) > 0,
    say: '“It’s being drawn. You could *save up*. I’ve left you a jar. It has our name on it.”',
    fact: (s) =>
      `The ${s.next!.name} will be ready in **${s.ready}**. Money you save for it is there when it arrives. But a jar can’t fight, so if something may come first, buy planes.`,
    at: { act: 'save' },
  },
  {
    id: 'rumor',
    when: (s) => desk(s) && M.rumors(s).length > 0,
    say: '“Something’s *coming*. I can’t say what. It’s in the brochure.”',
    fact: () =>
      'Now and then there’s a breakthrough, and only a plane started after it can use it. So before you start one, look for rumors. You can wait for it, or pay for research to hurry it.',
    at: { tab: 'lab' },
  },
  {
    id: 'old',
    when: (s) => desk(s) && s.fleet.length > 0 && s.told.length > 0,
    say: '“Old planes! People get *attached*. We’ve stopped making the parts, out of respect.”',
    fact: () =>
      `Some of your planes are getting too old or too slow. After **${M.WEAR.from} years** they wear out: fewer can fly, and they cost more to keep. You can overhaul them, send them to the National Guard, or scrap them. An overhaul doesn’t make them faster.`,
    at: { tab: 'fleet' },
  },
  {
    id: 'war',
    when: (s) => desk(s) && M.isWar(s),
    say: '“There’ll be a war. I’m told it’s *bad* for business. I’ve never seen the figures.”',
    fact: (s) =>
      `The next one is the war, and it’s the last. It’ll be fought ${where(s, 'and')}${M.kinds(s).length > 1 ? ', all at the same time, and **you have to win every part of it**. Doing well in one doesn’t make up for another' : ''}. It could come any year.`,
    at: { see: 'forecast' },
  },
  {
    id: 'bye',
    when: (s, taught) => desk(s) && taught.has('war'),
    say: '“That’s everything I know. Here’s my *card*. I’ll be back, but next time I’ll want something.”',
    fact: () => 'If you need him again, there’s a button at the bottom of the visitors’ page. He’s never busy.',
  },
] as const satisfies readonly Lesson[];
export type LessonId = (typeof LESSONS)[number]['id'];

/** Which lesson covers each thing a player can do. A new kind of action won't compile until it's here. Null means nobody needs telling. */
export const COVERS: Record<Act['t'], LessonId | null> = {
  choose: 'size',
  answer: 'visitor',
  poach: 'service',
  fix: 'fix',
  order: 'buy',
  scrap: 'old',
  guard: 'old',
  refit: 'old',
  clean: 'design',
  save: 'jar',
  research: 'rumor',
  submit: 'year',
  read: 'report',
  // Buying unfinished planes is a last resort, and says so where it's offered.
  early: null,
};
/** What he'd teach now, if anything. */
export const due = (s: State, taught: ReadonlySet<string>): Lesson | undefined =>
  LESSONS.find((l) => !taught.has(l.id) && l.when(s, taught));
