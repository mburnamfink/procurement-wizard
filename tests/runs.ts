import { BOTS, play } from '../src/core/bots.ts';
import { gapOf } from '../src/core/view.ts';

/** Generations against the Rival, over the same 120 Programs for every bot. */
export const runs = (name: string) =>
  Array.from({ length: 120 }, (_, i) => {
    const s = play(BOTS[name]!, i + 1);
    return gapOf(s, s.bids.find((b) => b.contractor === s.award!.contractor)!);
  });
export const mean = (gaps: number[]) => gaps.reduce((a, b) => a + b) / gaps.length;
