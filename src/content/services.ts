/** Poachers: other services' programs that want one of the player's fights. */
import type { Need, Who } from '../rules/types.ts';

/** What undercutting one brings in every year, as a share of Congress's budget. */
export const GRANT = 0.2;
/** Poachers: other services' programs that would do one of the player's fights. One so far, to find out whether the choice is any good. */
export const POACHERS: Partial<
  Record<
    Need,
    {
      from: number;
      who: Who;
      by: string;
      name: string;
      say: string;
      offer: string;
      boast: string;
      assist: string;
      let: string;
      sabotage: string;
    }
  >
> = {
  small: {
    from: 1952,
    who: 'colonel',
    by: 'Col. Brandt, of the Army',
    name: 'Special Forces',
    offer: 'Special Forces want the small wars',
    say: '“Twelve of my people can teach a valley to look after itself. It takes a year, two radios and a goat. Nobody has to buy an *airplane*.”',
    boast: 'Ranger School is expensive. We already have the planes.',
    assist: 'The Colonel shakes your hand, and takes the small wars with him. They were yours that morning.',
    let: 'The Colonel says he’ll manage. He gives you the impression that he always has.',
    sabotage: 'Congress agrees that a school with a goat is hard to defend. The Colonel says he looks forward to watching you do it.',
  },
};
