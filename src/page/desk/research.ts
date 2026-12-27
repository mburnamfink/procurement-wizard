/** Paying the engine and wing people. */
import { btn, undoBtn } from '../parts.ts';
import type { Act, State } from '../../rules/types.ts';
import * as M from '../../rules/model.ts';

/** The people who find things out. They can't say when. */
export function research(g: State): string {
  const said = {
    engines: [
      'The engine people would like some money. They won’t say what for, in case it works.',
      'The engine people report that it’s going very well. They can’t say what “it” is.',
      'The engine people report that it’s going very well. They’ve asked for a bigger building, further away.',
      'The engine people report that it’s going very well. The report is singed.',
    ],
    wings: [
      'The wing people have a tunnel with nothing in it but wind. They’d like more wind.',
      'The wing people report that it’s going very well. They’ve worn out the wind.',
      'The wing people report that it’s going very well. The new wing is so thin that they’ve mislaid it.',
      'The wing people report that it’s going very well. They’d rather you didn’t visit.',
    ],
  };
  const row = (lab: M.Lab) => {
    const a: Act = { t: 'research', lab },
      no = M.refuse(g, a),
      n = g.funded[lab];
    return `<p class="reply">${said[lab][Math.min(n, 3)]}</p>${btn(a, `<span class="line"><b>Fund the ${lab === 'engines' ? 'engine' : 'wing'} people for a year</b><span class="to">$${M.labCost(g)}M</span></span><span class="what">The next ${lab === 'engines' ? 'engine' : 'wing'} breakthrough comes a year sooner.${n ? ` You’ve paid for ${n} year${n > 1 ? 's' : ''} so far.` : ''}${no ? ` <span class="fact">${no}</span>` : ''}</span>`, 'feature')}`;
  };
  return `<section class="panel lab"><h2>Research</h2><p>Nobody knows how close they are. If it was coming next year anyway, the money’s wasted.${g.next ? ` <b class="bad">The ${g.next.name} is already drawn, and won’t get it.</b>` : ''}</p>
    ${g.lab ? `<p class="reply">You’ve paid the ${g.lab === 'engines' ? 'engine' : 'wing'} people for ${g.year}. They’ve closed the door.</p>${undoBtn('research')}` : `<div class="rowbtns">${row('engines')}${row('wings')}</div>`}
    <p class="fact">A breakthrough makes new planes better and dearer. If you’ve hurried it, Congress pays no more until the year it would have come anyway.</p></section>`;
}
