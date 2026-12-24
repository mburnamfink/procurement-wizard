/** The starting six. Names are placeholders. Strengths are relative: 3 is last generation's standard. */
import type { Contractor } from '../core/types.ts';

export const CONTRACTORS: Contractor[] = [
  {
    id: 'halvorsen',
    name: 'Halvorsen Aircraft',
    character: 'Honest to a fault. Loses contracts by admitting problems.',
    strengths: { speed: 3, climb: 5, ceiling: 2, range: 3, maxG: 5.5, payload: 2, radar: 2, nav: 2 },
    cash: 30, efficiency: 1.35, appetite: 0.15, salesmanship: 0.1,
  },
  {
    id: 'meridian',
    name: 'Meridian Heavy',
    character: 'Too big to fail, and says so.',
    strengths: { speed: 2, climb: 1.5, ceiling: 4, range: 5.5, maxG: 1.5, payload: 5.5, radar: 3, nav: 4 },
    cash: 70, efficiency: 0.65, appetite: 0.1, salesmanship: 0.5,
  },
  {
    id: 'stratton',
    name: 'Stratton-Voss',
    character: 'Brilliant. Bets the company every time.',
    strengths: { speed: 6, climb: 4.5, ceiling: 5.5, range: 2.5, maxG: 2, payload: 1.5, radar: 2.5, nav: 2.5 },
    cash: 35, efficiency: 1.2, appetite: 0.22, salesmanship: 0.55,
  },
  {
    id: 'tidewater',
    name: 'Tidewater',
    character: 'Builds bricks that come home.',
    strengths: { speed: 2.5, climb: 3, ceiling: 2, range: 4, maxG: 4, payload: 4.5, radar: 3, nav: 3 },
    cash: 42, efficiency: 1, appetite: 0.12, salesmanship: 0.25,
  },
  {
    id: 'pell',
    name: 'Pell Electric',
    character: 'Thinks the airframe is packaging.',
    strengths: { speed: 2.5, climb: 2.5, ceiling: 3, range: 3, maxG: 2, payload: 2, radar: 6, nav: 5.5 },
    cash: 45, efficiency: 1, appetite: 0.14, salesmanship: 0.4,
  },
  {
    id: 'amalgamated',
    name: 'Amalgamated Dynamics',
    character: 'The best brochures in the business.',
    strengths: { speed: 3.5, climb: 3, ceiling: 3, range: 3.5, maxG: 3, payload: 3.5, radar: 3, nav: 3 },
    cash: 65, efficiency: 0.7, appetite: 0.13, salesmanship: 1,
  },
];
