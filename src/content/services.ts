/** Poachers: other services' programs that want one of the player's fights. */
import type { Need, Who } from '../rules/types.ts';

/** What undercutting one brings in every year, as a share of Congress's budget. */
export const GRANT = 0.2;
/** One turns up in each of these decades, and never the same one twice. A campaign is over by 1963, so many never see the second. */
export const DECADES = [1950, 1960];

export interface Poacher {
  /** The first year it might turn up. It comes then, or when its decade starts if that's later, or within SPREAD years. */
  from: number;
  who: Who;
  by: string;
  /** What to call it in the middle of a sentence. */
  name: string;
  offer: string;
  say: string;
  /** What helping them hands over, as a whole clause. */
  gives: string;
  /** What the player tells Congress when undercutting them. */
  boast: string;
  /** What happens after each answer. */
  assist: string;
  let: string;
  sabotage: string;
}
/** One for each kind of war. */
export const POACHERS: Record<Need, Poacher> = {
  small: {
    from: 1952,
    who: 'colonel',
    by: 'Col. Brandt, of the Army',
    name: 'Special Forces',
    offer: 'Special Forces want the small wars',
    say: '“Twelve of my people can teach a valley to look after itself. It takes a year, two radios and a goat. Nobody has to buy an *airplane*.”',
    gives: 'the small wars are theirs',
    boast: 'Ranger School is expensive. We already have the planes.',
    assist: 'The Colonel shakes your hand, and takes the small wars with him. They were yours that morning.',
    let: 'The Colonel says he’ll manage. He gives you the impression that he always has.',
    sabotage: 'Congress agrees that a school with a goat is hard to defend. The Colonel says he looks forward to watching you do it.',
  },
  long: {
    from: 1950,
    who: 'admiral',
    by: 'Adm. Tolliver, of the Navy',
    name: 'the supercarrier',
    offer: 'The Navy wants everything far away',
    say: '“You’ve spent years working out how to fly further. We’re going to move the *airfield*. It has a barber.”',
    gives: 'anything far away is theirs',
    boast: 'We can reach it from here. We’ve measured the map.',
    assist: 'The Admiral thanks you, and sails. He’s taken everything more than 200 miles away, and your parking space.',
    let: 'The Admiral says that the sea is very large, and that nobody has to ask you about it.',
    sabotage: 'Congress agrees that a ship is a slow sort of airplane. The Admiral gives you his map. It’s mostly blue.',
  },
  pole: {
    from: 1953,
    who: 'stroud',
    by: 'Gen. Stroud, of the Army',
    name: 'the Army’s missiles',
    offer: 'The Army wants to shoot down the bombers',
    say: '“A ring of missiles around every city. No runways, no weather, no lunch. They sit in a field and *wait*. The farmers are being very good about it.”',
    gives: 'the bombers are theirs',
    boast: 'Nothing gets past a fighter.',
    assist:
      'General Stroud shakes your hand. By spring there’ll be a missile behind every football field, and the bombers will be his problem.',
    let: 'General Stroud leaves you a brochure. The missile on the front is smiling.',
    sabotage:
      'Congress agrees that a missile can’t change its mind. General Stroud asks you to write down the word “nothing”, and sign it.',
  },
  front: {
    from: 1954,
    who: 'moody',
    by: 'Gen. Moody, of the Army',
    name: 'the Army’s helicopters',
    offer: 'The Army wants to look after its own front',
    say: '“My people are down in the mud, and yours go over at six hundred miles an hour and wave. I’d like something that can *stop*.”',
    gives: 'the crowded front is theirs',
    boast: 'We’ll do that on the way past.',
    assist:
      'General Moody takes the crowded front, and four hundred helicopters. He says it’s the first time the Air Force has held a door for him.',
    let: 'General Moody says he’ll pass that on. He means to the people in the mud.',
    sabotage:
      'Congress agrees that an airplane already has wings, and shouldn’t need them to go round. General Moody gives you a list of everyone who’ll be waiting for you.',
  },
  dogfight: {
    from: 1955,
    who: 'lindqvist',
    by: 'Dr. Lindqvist, of the missile people',
    name: 'the ICBM',
    offer: 'The missile people say dogfights are over',
    say: '“It gets there in thirty minutes. Nobody has to fight their way through, because nobody’s *aboard*. We’ve already had one land in the right ocean.”',
    gives: 'nobody needs to fight their way through',
    boast: 'We can get the Bomb through anything.',
    assist: 'Dr. Lindqvist takes the dogfight, by making it unnecessary. She asks whether you’d like to see the hole it lives in.',
    let: 'Dr. Lindqvist says the next one will work. She said that about the last one.',
    sabotage:
      'Congress agrees that a rocket can’t be called back, and asks about the fighters in the way. You hear yourself say “what fighters?”',
  },
};
