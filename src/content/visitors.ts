import type { VisitorId } from '../core/types.ts';
import { ATTR_NAMES, type View } from '../core/view.ts';

export interface VisitorText {
  name: string;
  /** Shown while they wait outside. */
  waiting: string;
  says(v: View): string;
  /** What accepting does, in plain terms. */
  offer(v: View): string;
  accept: string;
  /** Missing for Visitors who only bring information. */
  refuse?: string;
}

const firm = (v: View, id: string) => v.contractors.find((c) => c.id === id)!.name;

export const VISITOR_TEXT: Record<VisitorId, VisitorText> = {
  pilot: {
    name: 'Major Okafor',
    waiting: 'Just back from a squadron. Has not slept.',
    says: () => 'They told me you decide what we fly. I would like five minutes, and I would like you to write it down.',
    offer: () => 'Learn what the next war will reward.',
    accept: 'Listen',
  },
  senator: {
    name: 'Senator Crandall',
    waiting: 'Has brought a map of the district.',
    says: (v) => `${firm(v, v.offers.senatorFirm)} employs eleven thousand of my constituents. I never forget a friend, and I sit on Appropriations.`,
    offer: (v) => `+2 Political Capital. You promise the contract to ${firm(v, v.offers.senatorFirm)}. Breaking your word costs 2 Standing with Congress. Goes in the Paper Trail.`,
    accept: 'Shake hands',
    refuse: 'Decline',
  },
  salesman: {
    name: 'A Mr. Lyle, in sales',
    waiting: 'Has a very good suit and no appointment.',
    says: (v) => `${firm(v, v.offers.salesFirm)} is hosting a few friends at the lodge. Half the committee will be there. Bring a warm coat. We will find you a rifle.`,
    offer: () => '+1 Political Capital. No promises asked. Goes in the Paper Trail.',
    accept: 'Pack a coat',
    refuse: 'Decline',
  },
  auditor: {
    name: 'Miss Pruitt, from Accounts',
    waiting: 'Is carrying six ledgers. Nobody has ever asked to see them.',
    says: () => 'I compared what each company said last time with what we received. I made a table. Would you like to see the table?',
    offer: () => 'Learn how thrifty and how honest every Contractor is.',
    accept: 'See the table',
  },
  engineer: {
    name: 'Dr. Voight, Flight Test',
    waiting: 'Wants to borrow a runway.',
    says: () => 'You are allowed two tests. I have a spare instrument truck, and a form that nobody reads. You could have three.',
    offer: () => '+1 test at the Fly-off.',
    accept: 'Sign the form',
  },
  general: {
    name: 'General Thackeray',
    waiting: 'Won the last war, and will tell you how.',
    says: (v) => `I hear you like to trim. Trim what you want. But ${ATTR_NAMES[v.offers.petLine]} stays exactly as I wrote it. We would have lost without it in '44.`,
    offer: (v) => `+1 Political Capital. You promise to leave ${ATTR_NAMES[v.offers.petLine]} at the Service's figure. Breaking your word costs 2 Standing with the Services.`,
    accept: 'Give your word',
    refuse: 'Decline',
  },
};
