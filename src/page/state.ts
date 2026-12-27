/** What the page remembers besides the campaign: this year's decisions, and what's open or ticked. */
import type { Lessons } from '../inquiry.ts';
import type { Act, State } from '../rules/types.ts';

export const ui = {
  /** The campaign as it is now, with this year's decisions made. */
  state: null as State | null,
  /** The desk as it was on 1 January, and everything decided since. Undoing replays the year without one of them. */
  begin: null as State | null,
  today: [] as Act[],
  /** Every decision in the years before this one. */
  log: [] as Act[],
  /** The inquiry's findings, once it has finished. `game` counts campaigns, so that an old inquiry knows to stop. */
  lesson: null as Lessons | null,
  game: 0,
  msg: '',
  copied: false,
  /** What's ticked for the next plane, and whether it's heavy. */
  picks: null as string[] | null,
  long: false,
  old: false,
  /** The last thing pressed on the next plane, and how the plane was before it. `fresh` until the pointer goes somewhere else. */
  done: null as { key: string; long: boolean; old: boolean; items: string[]; fresh: boolean } | null,
  /** The two planes being compared, left and right, and by what. */
  pair: null as [string, string] | null,
  jobs: false,
  perMoney: false,
  tab: 'door' as Tab,
  /** Whether the depot gets every version of the plane on sale, or only the one that's open. */
  every: false,
  /** Which version is going to the depot, which is being retired, and who's going to be told no. */
  sending: null as string | null,
  retiring: null as { v: string } | null,
  snub: [] as string[],
  /** Where a slider was before it was dragged. */
  orderWas: 0,
};
/** Which part of the desk is showing. Buying has a tab only on a phone; on anything wider it's always beside the others. */
export type Tab = 'door' | 'plane' | 'next' | 'lab' | 'fleet' | 'past' | 'buy';
/** The folded lists that are open, so that redrawing the page doesn't shut them. */
export const unfolded = new Set<string>();
