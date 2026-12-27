/** What the papers say each year, and how it ends. Every bad outcome has to name the decision that caused it. */
import type { Need, News } from '../rules/types.ts';
import { NEED, NOUN } from './wars.ts';

const usd = (n: number) => `$${n.toLocaleString('en-US')}`,
  wheres = (ks: Need[]) => ks.map((k) => NEED[k].where);

export const STORIES = {
  jar: (plane: string, navy: number, left: number): News => ({
    head: 'THE NAVY HAS FOUND THE JAR',
    tone: 'bad',
    body: `You’d saved more than a year’s budget for the ${plane}. An Admiral asked whether anybody was using it. He’s taken **$${navy}M**, which leaves **$${left}M**.`,
  }),
  /** How every crisis story starts. `lost` is the fights that went badly, if there was more than one. */
  scene: (place: string, theirs: string, fought: Need[], lost: Need[], claimed: Need[]): string => {
    const why = lost.length
      ? ` You had to win ${fought.length > 2 ? 'all of it' : 'both'}, and lost ${lost.map((k) => `the ${NOUN[k]}`).join(' and ')}.${lost.some((k) => claimed.includes(k)) ? ' You’d told Congress that the Air Force could handle that.' : ''}`
      : '';
    return `The Rival came to ${place} with ${theirs}, and it was fought ${wheres(fought).join(', and ')}.${why}`;
  },
  held: (plane: string, place: string, scene: string, shot: number, lost: number, sooner: string): News => ({
    head: `${plane.toUpperCase()} HOLDS ${place.toUpperCase()}`,
    tone: 'good',
    body: `${scene} You shot down **${shot}** and lost **${lost}**. The rest of theirs went home.${sooner ? ` The Rival is hurrying: its next plane, the **${sooner}**, will arrive **a year sooner**.` : ''} Congress is pleased, and would like to be photographed.`,
  }),
  beaten: (place: string, scene: string, shot: number, lost: number, seats: boolean, found: number, plane: string): News => ({
    head: `BEATEN OVER ${place.toUpperCase()}`,
    tone: 'bad',
    body: `${scene} You shot down **${shot}** and lost **${lost}**${seats ? '. Most of the crews got out, because somebody had asked for a seat that let them' : ', and many of the people in them'}. Congress is frightened, and has found $${found}M. It would like the ${plane} fixed at once.`,
  }),
  absent: (place: string, scene: string, atDepot: boolean): News => ({
    head: `LAST WAR’S PLANES SENT TO ${place.toUpperCase()}`,
    tone: 'bad',
    body: `${scene} ${atDepot ? 'Your new planes were at the depot' : 'You had nothing new to send'}, so the crews went in planes from the last war. Few came back. Congress has asked what it’s been paying for, and the Navy has brought a slide.`,
  }),
  /** What the Rival learned, and what it'll do in half of the war because of it. */
  vote: (came: Need, half: Need, held: boolean, given: boolean): News =>
    held
      ? {
          head: 'THE RIVAL WILL TRY SOMETHING ELSE',
          body: given
            ? `It won’t try a ${NOUN[came]} again. Its other idea was a ${NOUN[half]}, and that’s somebody else’s job now. **That half of the war won’t happen**, and half of the planes in it will go to the other half.`
            : `It won’t try a ${NOUN[came]} again. It still has its other idea. **Half of the war will be fought ${NEED[half].where}.**`,
        }
      : {
          head: 'THE RIVAL WILL DO THAT AGAIN',
          tone: 'bad',
          body: `It worked. **Half of the war will be fought ${NEED[half].where}**, because you lost this one. You can’t say nobody told you.`,
        },
  /** A year before the Rival may have something they can't fight. */
  outrun: (planes: string[], theirs: string, speed: number, share: number): News => ({
    head: 'MAJ. OKAFOR HAS DONE A SUM',
    tone: 'bad',
    body: `“We won’t catch one. I’ve stopped asking them to *try*.” By next year the Rival may be flying the ${theirs}, at ${speed.toLocaleString('en-US')} mph. Some of your **${planes.map((p) => `${p}s`).join(' and ')}** don’t do ${share}% of that. Against a ${theirs}, **they’re worth nothing, and any that meet one are shot down**. A small war is different. Nobody comes up to meet you there.`,
  }),
  /** A year before they start to wear out. */
  worn: (planes: string[], ready: number, keep: number): News => ({
    head: 'MISS PRUITT IS LOOKING FOR WHEELS',
    tone: 'bad',
    body: `“The man who made the wheels has retired. We’ve written to him *twice*.” The oldest **${planes.map((p) => `${p}s`).join(' and ')}** are wearing out. From next year, every year keeps **${ready} more in 100** in the hangar, and adds **${keep}%** to what they cost to keep. The depot can overhaul them, once they’re worn. It’s under In service.`,
  }),
  trap: (plane: string, worth: number, theirs: string[], lost: number, since: number, slice: number): News => ({
    head: `THE ${plane.toUpperCase()} WAS SENT TO THE FRONT`,
    tone: 'bad',
    body: `There weren’t enough good planes to go ahead of it. Each was worth ${worth.toFixed(2)} of a ${theirs.join(' or ')}, and **${lost} didn’t come back**. You’d kept it in service since ${since}. Congress has read their names aloud, and then yours. That’s 1 slice, or **$${Math.round(slice)}M a year**.`,
  }),
  warNext: (fights: Need[], sent: number, more: number, hint: string): News => ({
    head: 'THE NEXT ONE IS THE WAR',
    body: `Everyone agrees there’ll be one more. It’ll be fought **${wheres(fights).join(' and ')}**, against **${sent}** of theirs if it comes this year, and ${more} or more for every year it doesn’t. Yours will go wherever they’re most use.${fights.length > 1 ? ` **You have to win ${fights.length > 2 ? 'all of it' : 'both'}.**` : ''} ${hint} Nobody will say when. Whitlock says it like a man reading out a menu.`,
  }),
  crisisNext: (either: Need[], sent: number, more: number, claimed: Need[]): News => ({
    head: 'WHITLOCK HAS BEEN LISTENING',
    body: `The next one will be fought **${wheres(either).join(' or ')}**, against **${sent}** of theirs if it comes this year, and ${more} or more for every year it doesn’t.${either.length > 1 ? ' Whitlock couldn’t hear which kind. Somebody was running a bath.' : ''}${claimed.map((k) => ` There’ll be a ${NOUN[k]} as well, because you said you’d handle it.`).join('')}`,
  }),
  letter: (by: string, thing: string, promised: number, slice: number): News => ({
    head: `${by.toUpperCase()} HAS KEPT THE LETTER`,
    tone: 'bad',
    body: `You promised ${thing} in ${promised}, and it isn’t there. The letter has been read out in Congress, in your voice. That’s 3 slices, or **$${Math.round(3 * slice)}M a year**.`,
  }),
  ready: (plane: string, speed: number, climb: number, price: number, last: string): News => ({
    head: `THE ${plane.toUpperCase()} IS READY`,
    tone: 'good',
    body: `It does **${speed} mph**, climbs **${climb.toLocaleString('en-US')} feet a minute**, and costs **${usd(price)}**. The ${last} line has closed. The last one off it was signed by everybody, including some people who’d never been seen before.`,
  }),
  /** `planned` is when Congress expected it, if research brought it sooner. */
  breakthrough: (
    b: { head: string; body: string },
    planned: number | null,
    more: number,
    was: number,
    now: number,
    drawing?: string,
  ): News => ({
    head: b.head,
    body: `${b.body} ${planned ? `Your research brought it forward. Congress hadn’t planned to pay for planes this good until **${planned}**, and still doesn’t.` : `Congress has seen what the Rival might do with it, and found **$${more}M a year** more.`} A plain clean sheet begun now would do **${now.toLocaleString('en-US')} mph**. Last year’s would have done ${was.toLocaleString('en-US')}.${drawing ? ` The ${drawing} was drawn before this, and will be the last to know.` : ''}`,
  }),
  hurried: (gadget: string, now: number, was: number): News => ({
    head: 'THE GADGET PEOPLE ARE AHEAD OF THEMSELVES',
    tone: 'good',
    body: `**${gadget}** will be here in **${now}**, not ${was}. Everything else on the bench has got a little smaller too. Two things have been swept up by accident. A plane begun now would get the benefit. The ones you’ve got won’t.`,
  }),
  heard: (what: string, since: number, more: number): News => ({
    head: `CONGRESS HAS HEARD ABOUT ${what.toUpperCase()}`,
    tone: 'good',
    body: `You’ve had it since ${since}. Congress has now seen what the Rival might do with it, and found **$${more}M a year** more. It would like to know why nobody told it.`,
  }),
  warned: (plane: string, price: number, limit: number, plan: number, next: number): News => ({
    head: `CONGRESS HAS SEEN THE PRICE OF THE ${plane.toUpperCase()}`,
    tone: 'bad',
    body: `It’s ${usd(price)} each, and Congress won’t pay more than **${usd(limit)}**. You have **this year** to bring it down. If it’s still over next year, they’ll buy ${next} instead of ${plan}, and each one will cost more.`,
  }),
  cut: (plane: string, was: number, before: number, plan: number, built: number, price: number): News => ({
    head: `CONGRESS CUTS THE ${plane.toUpperCase()}`,
    tone: 'bad',
    body: `At ${usd(was)} each, it’s too expensive, so Congress will buy ${plan} instead of ${before}. ${built >= plan ? `You already have ${built}, so **the line has closed**. Only a clean sheet will get you more planes.` : `The cost of designing it is now shared among fewer planes, so **each one now costs ${usd(price)}.** Congress is shocked by the price.`}`,
  }),
};

/** How the war went, worst first. */
export const OUTCOMES: { name: string; line: string; card: string }[] = [
  {
    name: 'HUMILIATING DEFEAT',
    line: 'The brochures were found in excellent condition.',
    card: 'Was there for the war, and so were the people in it.',
  },
  {
    name: 'COSTLY STALEMATE',
    line: 'The line on the map is where it was. It has been a very expensive line.',
    card: 'Was there for the war. Nobody won it.',
  },
  {
    name: 'VICTORY',
    line: 'It was the right force at the right time. The time was picked by somebody else.',
    card: 'Was there for the war, and won it.',
  },
];
/** What becomes of you: the war first, then the size of your empire. */
export const FATES: [string, string][][] = [
  [
    ['CALLED TO TESTIFY', 'It’s on television. The Admiral has brought a slide for every question.'],
    ['VICE PRESIDENT, SALES', 'The company that built it was impressed by how many you bought.'],
    ['PROMOTED', 'You lost the war, and most of the budget still goes through your office. Nobody else knows where anything is.'],
  ],
  [
    ['THE SAME DESK', 'It’s in Alaska now. They sent it ahead.'],
    ['EARLY RETIREMENT', 'Your golf swing is coming along. Every evening at the club, you win the war again, with the salt and pepper.'],
    [
      'SECRETARY OF THE NAVY',
      'Congress agrees that it was the Navy’s fault. You’ve been sent over there to fix the nuclear submarine program. So far, it floats.',
    ],
  ],
  [
    ['CONSULTANT', 'You won the war, and the Navy got the money. You’re paid three times as much to say it was their idea.'],
    ['A CORNER OFFICE', 'It has a window. The window faces the Navy.'],
    [
      'SECRETARY OF DEFENSE',
      'You now decide which planes are sensible. The Admiral has to stand up when you come in, so he now holds all his meetings standing.',
    ],
  ],
];
/** Running out of slices: what happens to the country, and to you. */
export const REMOVED = [
  'NO VERDICT',
  'You were removed before the war. Somebody else will have to lose it.',
  'REPLACED BY THE NAVY',
  'Your desk has gone to an Admiral. He’s put a hook on it.',
] as const;
