import type { Need } from '../core/types.ts';

export const NEEDS: Need[] = [
  {
    id: 'dogfight',
    name: 'Dogfights far from home',
    stages: { reach: { range: 1 }, fight: { maxG: 0.6, radar: 0.4 }, survive: { maxG: 0.6, speed: 0.4 } },
    hint: 'We meet them at the far end of our fuel, and then it is a turning fight. Whoever pulls harder goes home. Give me range, and give me something that can turn.',
    headline: 'PENINSULA TALKS COLLAPSE. Airfields "too distant to matter," says Air Staff',
    story: 'The war came on a distant peninsula. Fighters met at the limit of their fuel and fought in circles.',
  },
  {
    id: 'night',
    name: 'Night ambushes',
    stages: { reach: { range: 0.6, speed: 0.4 }, fight: { radar: 1 }, survive: { radar: 0.6, speed: 0.4 } },
    hint: 'They come at night now. My wingman was hit by something neither of us ever saw. Radar, sir. And enough speed and range to be there.',
    headline: 'PENINSULA TALKS COLLAPSE. Residents report engines after dark',
    story: 'The war came on a distant peninsula, mostly at night. The side that saw first usually won.',
  },
  {
    id: 'scramble',
    name: 'Border scrambles',
    stages: { reach: { climb: 0.6, speed: 0.4 }, fight: { maxG: 1 }, survive: { speed: 0.6, climb: 0.4 } },
    hint: 'We get four minutes of warning. If I am not at altitude by then I am a spectator. Climb and speed, and then it has to turn.',
    headline: 'BORDER INCIDENTS DOUBLE. Alert crews "drinking a great deal of coffee"',
    story: 'It was a war of short warnings along the border. Fighters launched late and climbed into the fight.',
  },
  {
    id: 'fighterBomber',
    name: 'A fighter-bomber war',
    stages: { reach: { range: 1 }, fight: { payload: 0.6, nav: 0.4 }, survive: { speed: 1 } },
    hint: 'Nobody up there to fight, sir. We spend all day looking for bridges, and we can barely carry enough to scratch one. Payload and range. And speed to get out.',
    headline: 'BORDER INCIDENTS DOUBLE. Rival engineers seen building bridges',
    story: 'The Rival kept its fighters at home. Ours spent the war hunting bridges and supply columns.',
  },
];
