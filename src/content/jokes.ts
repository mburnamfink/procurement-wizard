/** Every line that can go in a plane's history. The easiest way to read or change them is the spreadsheet: `npm run jokes` makes it, and `npm run jokes -- save` puts it back here.
 *  A campaign uses all of an event's lines before it repeats one. `often` says how many an event needs. Words in {braces} are filled in by the game. */
export type Often = 'most campaigns' | 'some campaigns' | 'few campaigns';
/** The fewest lines each needs. */
export const ENOUGH: Record<Often, number> = { 'most campaigns': 5, 'some campaigns': 4, 'few campaigns': 3 };
export interface Event {
  when: string;
  often: Often;
  /** The words in {braces} its lines may use. */
  uses?: string[];
  lines: string[];
}
export const JOKES: Record<string, Event> = {
  'choose:light': {
    when: 'You choose the light Lancer',
    often: 'most campaigns',
    lines: [
      'Designed as a small, sensible fighter. It was finished on time, and nobody could account for it.',
      'Designed as a small, sensible fighter. There was room left over, and people had started to notice.',
      'Designed as a small fighter, by people who’d been asked for a small fighter. It was the last time.',
      'Designed small, simple and cheap. Three committees were formed to find out how.',
      'Designed as a small fighter with nothing on it that it didn’t need. A list was started.',
    ],
  },
  'choose:heavy': {
    when: 'You choose the heavy Lancer',
    often: 'most campaigns',
    lines: [
      'Designed as a large, sensible fighter, with room to grow. This was heard as an invitation.',
      'Designed as a large fighter, with empty space in the nose. Everybody who saw it had an idea about the space.',
      'Designed as a large, sensible fighter. The hangar doors were also sensible, and had to be replaced.',
      'Designed large, in case it was ever needed for something else. It was needed for everything else.',
      'Designed as a large fighter with a strong floor. Nobody would say what the floor was for.',
    ],
  },
  begun: {
    when: 'A new plane is started: the first line in its own history',
    often: 'most campaigns',
    uses: ['last'],
    lines: [
      'Begun as a sensible replacement for the {last}, which had also been sensible.',
      'Begun on a clean sheet of paper. The {last} had been begun on the same pad.',
      'Begun to do everything the {last} did, without everything the {last} had.',
      'Begun after a study found that the {last} was not the {last} it used to be.',
      'Begun with a promise to learn from the {last}. The lessons were filed under L, and then under {last}.',
    ],
  },
  moved: {
    when: 'A new plane is started: the last fix in the old one’s history',
    often: 'most campaigns',
    uses: ['next'],
    lines: [
      'Its engineers were moved to a new drawing, the {next}. They took the kettle.',
      'Its engineers left for the {next}. One stayed behind to answer the phone, and then the phone was moved.',
      'Declared finished, because the {next} needed the desks.',
      'Its engineers were given the {next} to think about. They stopped returning its calls.',
      'Its drawings were turned over, and the {next} was begun on the back.',
    ],
  },
  entered: {
    when: 'The first ones are bought',
    often: 'most campaigns',
    lines: [
      'Entered service.',
      'Entered service. There was a band. They played the Rival’s national anthem.',
      'Entered service with a manual. The manual came in several trucks.',
      'Entered service at a ceremony. The ribbon was cut on the third try, by a committee.',
      'Entered service. The squadrons said it was great, and asked where the rest of it was.',
    ],
  },
  'entered:faults': {
    when: 'The first ones are bought, with corners cut',
    often: 'few campaigns',
    uses: ['faults'],
    lines: [
      'Entered service, with {faults}.',
      'Entered service, with {faults}. They were listed in the manual under “Character”.',
      'Entered service, with {faults} and a very positive press release.',
    ],
  },
  early: {
    when: 'You buy some before the plane is finished',
    often: 'few campaigns',
    uses: ['n'],
    lines: [
      '{n} were bought before the drawings were finished. The test pilots and the squadrons are now the same people.',
      '{n} were bought unfinished. The missing parts were delivered later, to a different base.',
      '{n} were bought early, to save time. The time was then spent on the {n}.',
    ],
  },
  promised: {
    when: 'You promise somebody “the next version”',
    often: 'most campaigns',
    uses: ['by', 'thing'],
    lines: [
      '{by} was promised {thing}, in the next version. There’s always a next version.',
      '{by} was promised {thing}. The study began by asking what a promise was.',
      '{by} was told that {thing} would be looked into. Somebody was paid to look.',
      '{by} was promised {thing}, and wrote down the date. Nobody else did.',
      '{by} was promised {thing}, warmly, with a hand on the shoulder. The hand was not in the minutes.',
    ],
  },
  broken: {
    when: 'A promise runs out',
    often: 'most campaigns',
    uses: ['thing'],
    lines: [
      'Was still without {thing}. The promise was found in writing, and was genuine.',
      'Was still without {thing}. The study had concluded that it would have been a good idea.',
      'Was still without {thing}. Congress was shown the letter, and then shown it again, larger.',
      'Was still without {thing}. It was explained that “the next version” had been a figure of speech.',
      'Was still without {thing}, after three years of studying it. The study won an award.',
    ],
  },
  cut: {
    when: 'Congress cuts the order because of the price',
    often: 'most campaigns',
    uses: ['was', 'now'],
    lines: [
      'Congress cut the order from {was} to {now}, because of the price. This raised the price.',
      'Congress cut the order from {was} to {now}. Each one now has to carry the paperwork for more of the others.',
      'Congress saved money by ordering {now} and not {was}. The savings came to more than the original price.',
      'The order went from {was} to {now}. The factory had already bought {was} of the little brass plates.',
      'Congress found the price shocking, and cut the order from {was} to {now}. It then found the price more shocking.',
    ],
  },
  held: {
    when: 'You win a crisis',
    often: 'most campaigns',
    uses: ['place'],
    lines: [
      'Held {place}. The Rival took notes.',
      'Held {place}. Eleven people have since explained that it was their idea.',
      'Held {place}. Congress asked whether it could be held again next year, for less.',
      'Held {place}. The brochure was reprinted, with the brochure’s own photograph on the front.',
      'Held {place}, and was called a bargain by several people who’d called it other things.',
    ],
  },
  beaten: {
    when: 'You lose a crisis',
    often: 'most campaigns',
    uses: ['place'],
    lines: [
      'Beaten over {place}. Crews were lost.',
      'Beaten over {place}. The report ran to nine hundred pages. The crews’ own account was one, and was left out.',
      'Beaten over {place}. Everybody at the Pentagon agreed that somebody at the Pentagon was responsible.',
      'Beaten over {place}. Those who’d been there said what was wrong with it. They’d said so before.',
      'Beaten over {place}, by a plane that had been described in a meeting as “unlikely”. Crews were lost.',
    ],
  },
  'beaten:seat': {
    when: 'You lose a crisis, but every plane has an ejection seat',
    often: 'few campaigns',
    uses: ['place'],
    lines: [
      'Beaten over {place}. Most of the crews got out.',
      'Beaten over {place}. Most of the crews got out, and had some remarks.',
      'Beaten over {place}. Most of the crews came home, and Miss Pruitt crossed out a very large number.',
    ],
  },
  absent: {
    when: 'A crisis comes and you have nothing there',
    often: 'some campaigns',
    uses: ['place'],
    lines: [
      'Wasn’t at {place}. Others went, in older planes.',
      'Wasn’t at {place}. It was on order, on paper, or on its way.',
      'Wasn’t at {place}. The crews who went were told that something much better was coming.',
      'Missed {place}. An inquiry found that it would have been very useful there.',
    ],
  },
  trap: {
    when: 'An old plane is sent to the front because there’s nothing better',
    often: 'few campaigns',
    uses: ['place'],
    lines: [
      'Sent to the front at {place}, because there was nothing better to send.',
      'Sent to the front at {place}. On the chart in Washington, it was still marked “new”.',
      'Sent to the front at {place}, years after somebody should have said stop. Memos saying so were later found in a sealed-up restroom.',
    ],
  },
  'end:0': {
    when: 'The war is a humiliating defeat',
    often: 'some campaigns',
    lines: [
      'Was there for the war. Pilots earned a lot of medals. Survivors don’t talk much.',
      'Was there for the war. The people who flew it did everything that could be done with it. They needed more.',
      'Was there for the war. Afterwards, nobody could remember who’d approved it. There were forty signatures.',
      'Was there for the war it got, having been built for several others.',
    ],
  },
  'end:1': {
    when: 'The war is a costly stalemate',
    often: 'some campaigns',
    lines: [
      'Was there for the war. Nobody won it.',
      'Was there for the war, which stopped where it had started. Both sides put up a monument.',
      'Was there for the war. Both sides announced that they’d won, on the same afternoon.',
      'Was there for the war, and did about half of what was wanted. The invoice was for all of it.',
    ],
  },
  'end:2': {
    when: 'The war is won',
    often: 'some campaigns',
    lines: [
      'Was there for the war, and won it.',
      'Was there for the war, and won it. One is outside a museum, on a pole, painted the wrong color.',
      'Was there for the war, and won it. It’s now said to have been simple, cheap and everybody’s idea.',
      'Was there for the war, and won it. A committee has been formed to make sure it’s done differently next time.',
    ],
  },
  excused: {
    when: 'You help another service take over a fight',
    often: 'some campaigns',
    uses: ['fight', 'who'],
    lines: [
      'Excused from {fight}, which went to {who}.',
      'Relieved of {fight}. {who} sent a card.',
      'Told that {fight} belonged to {who} now, and that it had probably always wanted to.',
      'Handed {fight} to {who}, with a smile and one slice of the budget. They kept the plate.',
    ],
  },
  volunteered: {
    when: 'You undercut another service and claim its fight',
    often: 'some campaigns',
    uses: ['fight'],
    lines: [
      'Volunteered for {fight}. It hadn’t been asked.',
      'Volunteered for {fight}, at a hearing, by somebody who wouldn’t be going.',
      'Said to be ideal for {fight}. The brochure was changed the same afternoon.',
      'Volunteered for {fight}. Nobody had told the plane, or the people in it, or the people who fix it.',
    ],
  },
  guard: {
    when: 'You send a version to the Guard',
    often: 'some campaigns',
    uses: ['n', 'model'],
    lines: [
      'The {model} model went to the Guard. The Governor has had his picture taken with all {n} of them.',
      'The {model} model went to the Guard, which waxed it.',
      'All {n} of the {model} model went to the Guard. The Governor has asked whether one could be put on a float.',
      'The {model} model went to the Guard, to be flown at weekends by people who remember it fondly.',
    ],
  },
  'guard:out': {
    when: 'The Guard gives up an old kind for a newer one',
    often: 'few campaigns',
    uses: ['n', 'model'],
    lines: [
      'The Guard gave up its last {n} of the {model} model. The Governor had been offered something newer.',
      'The Guard sent back {n} of the {model} model. They’d never been cleaner.',
      'The Guard parted with its last {n} of the {model} model. The Governor kept a propeller. It had never had a propeller.',
    ],
  },
  scrap: {
    when: 'You scrap a version, and nobody minds',
    often: 'few campaigns',
    uses: ['model'],
    lines: [
      'The {model} model was scrapped. Nobody came.',
      'The {model} model was scrapped. It made a great many saucepans.',
      'The {model} model was scrapped. The man at the scrapyard asked what it had been for.',
    ],
  },
  'scrap:missed': {
    when: 'You scrap a version that people got something onto',
    often: 'few campaigns',
    uses: ['model', 'people'],
    lines: [
      'The {model} model was scrapped. {people} came to the gate, to ask about one part of it.',
      'The {model} model was scrapped. {people} asked for the part back, and drove home with it on the roof.',
      'The {model} model was scrapped. {people} wrote to say how well that one part had been going.',
    ],
  },
  overhaul: {
    when: 'The depot overhauls a worn version',
    often: 'some campaigns',
    uses: ['n', 'model'],
    lines: [
      '{n} of the {model} model were taken apart, cleaned and put back. There was a box of parts left over. Nobody has asked about the box.',
      '{n} of the {model} model were made as good as new. The depot found two sandwiches and a hat.',
      '{n} of the {model} model were overhauled. The man who made the wheels came out of retirement, for a day, and was given a cake.',
      '{n} of the {model} model were taken to pieces and put together again. Some are now slightly different ones.',
    ],
  },
  refit: {
    when: 'The depot fits something to planes in service',
    often: 'most campaigns',
    uses: ['n', 'thing'],
    lines: [
      '{n} went back to the depot for {thing}. They came out heavier, with a plus sign.',
      '{n} went back to the depot for {thing}. The hole it goes in was cut in the usual place, and then in the right one.',
      '{n} went back for {thing}. The depot had been sent the parts, the drawings, and the drawings for something else.',
      '{n} were given {thing} at the depot. A sticker was added, to say so. The sticker needed a drawing.',
      '{n} went back to the depot for {thing}, a year after everybody agreed it should have been there to begin with.',
    ],
  },
  stretch: {
    when: 'The fix: make it longer',
    often: 'few campaigns',
    lines: [
      'Made longer, so that more could be put in it. More was put in it.',
      'Made longer. The new part went in the middle, and looks surprised to be there.',
      'Made longer, to carry what had been added since it was too short.',
    ],
  },
  drop: {
    when: 'The fix: take something out',
    often: 'few campaigns',
    uses: ['Thing'],
    lines: [
      '{Thing} came out again. The brackets stayed in.',
      '{Thing} came out again. The switch is still there, and people like to press it.',
      '{Thing} came out again, and went into a warehouse, beside the others.',
    ],
  },
  mend: {
    when: 'The fix: put right a corner that was cut',
    often: 'few campaigns',
    uses: ['fault'],
    lines: [
      'Fixed: “{fault}.” It cost more than doing it properly would have.',
      'Fixed: “{fault}.” The man who’d suggested the saving was promoted, for suggesting the repair.',
      'Fixed: “{fault}.” Several crews said they’d got used to it, and asked for it back.',
    ],
  },
  'engine:0': {
    when: 'The fix: a better engine',
    often: 'some campaigns',
    lines: [
      'Given a better engine.',
      'Given a better engine. The old one had been described the same way.',
      'Given a better engine. It’s the same engine, run faster.',
      'Given a better engine. The last one was installed backwards.',
    ],
  },
  'engine:1': {
    when: 'The fix: water injection',
    often: 'few campaigns',
    lines: [
      'Given water injection. It carries a tank of water to pour into the engine, which is meant to be on fire.',
      'Given water injection. It was easier than figuring out the proper way to keep the engine from melting.',
      'Given water injection. It leaves a long black cloud behind it, pointing to where it is.',
    ],
  },
  'engine:2': {
    when: 'The fix: a bigger engine',
    often: 'few campaigns',
    lines: [
      'Given a bigger engine. Definitely louder. Possibly more thrust.',
      'Given a bigger engine. The plane was let out at the sides, like trousers.',
      'Given a bigger engine, which needed more fuel, which needed a bigger engine.',
    ],
  },
  'engine:3': {
    when: 'The fix: the engine from a bomber',
    often: 'few campaigns',
    lines: [
      'Given the engine from a bomber. The bomber has asked after it.',
      'Given the engine from a bomber. On a failure, bombers face the dreaded seven engine landing. Fighter pilots hit the silk.',
      'Given the engine from a bomber. General Oakes has asked for a receipt.',
    ],
  },
  'corner:starter': {
    when: 'Cut a corner: the small starter motor',
    often: 'few campaigns',
    lines: [
      'Given a smaller starter motor. It prefers the spring.',
      'Given a smaller starter motor. On cold mornings, two men and a truck are included.',
      'Given a smaller starter motor. The Rival has been asked to avoid January.',
    ],
  },
  'corner:filter': {
    when: 'Cut a corner: no air filters',
    often: 'few campaigns',
    lines: [
      'Built without air filters. Sand was described as “a foreign issue”.',
      'Built without air filters. The engine has since eaten most of a beach.',
      'Built without air filters, by people whose offices were indoors.',
    ],
  },
  'corner:glue': {
    when: 'Cut a corner: glue the skin on',
    often: 'few campaigns',
    lines: [
      'Had its skin glued on. The rivets were returned for a refund.',
      'Had its skin glued on. It’s kept indoors when it looks like rain.',
      'Had its skin glued on. The glue was tested in a desert, by the glue company.',
    ],
  },
  'corner:radio': {
    when: 'Cut a corner: the radio on the gun circuit',
    often: 'few campaigns',
    lines: [
      'Wired so that the radio works or the guns do.',
      'Wired to save forty yards of cable. It can ask for help, or not need any.',
      'Wired so that firing the guns ends the conversation.',
    ],
  },
  'corner:bearing': {
    when: 'Cut a corner: the cheap engine bearings',
    often: 'few campaigns',
    lines: [
      'Fitted with bearings good for ten flights. The eleventh was called “extended testing”.',
      'Fitted with cheaper bearings, and more expensive mechanics.',
      'Fitted with bearings good for ten flights. The logbook only went up to nine.',
    ],
  },
  'corner:spar': {
    when: 'Cut a corner: holes in the wing beam',
    often: 'few campaigns',
    lines: [
      'Had holes drilled in the wing beam, to save weight. The wings hum. It’s in a minor key.',
      'Had holes drilled in the wing beam. Somebody was asked how many, and said “until it felt light”.',
      'Had holes drilled in the wing beam. The pieces that came out were made into very good ashtrays.',
    ],
  },
  'fit:cannon': {
    when: '20mm cannon',
    often: 'some campaigns',
    lines: [
      'Machine guns replaced with 20mm cannon, after a Major showed somebody a photograph of a Sickle with forty holes in it, landing.',
      'Given 20mm cannon. There are fewer shells, and each one is taken more seriously.',
      'Given 20mm cannon, once it was pointed out that the Rival’s planes weren’t reading the hit reports.',
      'Given four 20mm cannon. Major Okafor laughed for five minutes before he ran out of breath.',
    ],
  },
  'fit:rockets': {
    when: 'Rocket packs',
    often: 'some campaigns',
    lines: [
      'Guns replaced with twenty-four rockets, which go everywhere, and so include the target.',
      'Given twenty-four rockets. At the demonstration, the audience was the only thing not hit, and was asked to move back anyway.',
      'Given rocket packs. They’re fired all at once, so that nobody has to choose.',
      'Guns replaced with rockets. The target is now anything in the county.',
    ],
  },
  'fit:flaps': {
    when: 'Blown flaps',
    often: 'some campaigns',
    lines: [
      'Given flaps that blow engine air over the wing, so that it could slow down and look at a bridge.',
      'Given blown flaps. After ten years spent making it faster, it was a large bill for making it slower.',
      'Given blown flaps. They run on the mechanics’ curses.',
      'Given flaps that let it fly slowly. General Thackeray left the room during the presentation.',
    ],
  },
  'fit:gatling': {
    when: 'A Gatling gun',
    often: 'some campaigns',
    lines: [
      'Given a Gatling gun, from an idea General Thackeray’s grandfather kept on a cart.',
      'Given a Gatling gun. It fires a hundred rounds a second, and carries enough for about six seconds.',
      'Given a Gatling gun, which was new in 1862. The research took eight years.',
      'Given a Gatling gun. General Thackeray was invited to fire it, and refused to give it back.',
    ],
  },
  'fit:missiles': {
    when: 'Guided missiles',
    often: 'few campaigns',
    lines: [
      'Given missiles that follow heat. They’ve followed the sun, twice.',
      'Given missiles that follow heat. They hit two times in three, on a nice day, with a flare, on a string.',
      'Given guided missiles. Mr. Lyle says the ones that missed were guided somewhere else.',
    ],
  },
  'fit:sight': {
    when: 'A radar gunsight',
    often: 'some campaigns',
    lines: [
      'Given a radar gunsight, replacing a bent wire and character.',
      'Given a radar gunsight. The bent wire was kept, in case.',
      'Given a gunsight that does the arithmetic. It shows its work, in green.',
      'Given a radar gunsight, which knows exactly how far away things are, including the ground.',
    ],
  },
  'fit:radar': {
    when: 'Search radar',
    often: 'most campaigns',
    lines: [
      'Fitted with a search radar made by an oven company. It finds bombers, and ham.',
      'Fitted with a search radar. The nose was made bigger to hold it, and the rest was made bigger to hold the nose.',
      'Fitted with a search radar. It warms up in three minutes, and cooks a turkey in forty-five.',
      'Fitted with a search radar, from Senator Crandall’s state. So is the plug.',
      'Fitted with a search radar. It can see a bomber through cloud, and has made the crew’s lunch hot.',
    ],
  },
  'fit:crew': {
    when: 'A second crewman',
    often: 'some campaigns',
    lines: [
      'Given a second seat, so that one person could fly it while the other worked out where they were.',
      'Given a second crewman, to work the radar, watch behind, and say “I told you so”.',
      'Given a second seat. The brochure calls it “a conversation”.',
      'Given a second crewman, after it was noticed that one person had been doing four jobs, and had mentioned it.',
    ],
  },
  'fit:tanks': {
    when: 'Drop tanks',
    often: 'most campaigns',
    lines: [
      'Given drop tanks, so that it could wave goodbye later.',
      'Given drop tanks. They’re to be brought back if possible, according to a form.',
      'Given drop tanks. The bomber crews have been told, and have stopped waving.',
      'Given drop tanks. A farmer has written to say he has eleven of them, and would like the set.',
      'Given drop tanks, to go further, for the price of a tank each time it did.',
    ],
  },
  'fit:hardy': {
    when: 'Easy maintenance',
    often: 'most campaigns',
    lines: [
      'Given panels that open. The wing now stays on while somebody changes a light bulb.',
      'Given panels that open. It turned out there’d been a wrench in there since 1949.',
      'Made easy to repair. The mechanics were asked what they wanted, and it took them some time to believe it.',
      'Given panels at the height of a person. The old ones had been at the height of a drawing.',
      'Made easier to repair. The light bulb was changed, and there was applause.',
    ],
  },
  'fit:tail': {
    when: 'An all-moving tail',
    often: 'most campaigns',
    lines: [
      'Given a tail that moves all at once. General Thackeray compared it favorably with a cow.',
      'Given a tail that moves all at once, so that pulling the stick would once again do something.',
      'Given an all-moving tail. It was kept secret for three years, from everybody except the people behind it.',
      'Given an all-moving tail, after the old one was found to be giving advice.',
      'Given a tail that moves all at once. The cow was thanked for its contribution.',
    ],
  },
  'fit:armor': {
    when: 'Armor',
    often: 'most campaigns',
    lines: [
      'Given armor behind the seat, at the request of the people in it.',
      'Given armor. The meeting that approved it was held with everybody’s back to a wall.',
      'Given armor behind the seat. It was the first request anybody could remember that explained itself.',
      'Given armor. An economist proposed putting it only where the holes had been. The planes with the other holes couldn’t comment.',
      'Given armor behind the seat. It weighs as much as a piano and sounds better when bullets ricochet off it.',
    ],
  },
  'fit:seat': {
    when: 'An ejection seat',
    often: 'some campaigns',
    lines: [
      'Given an ejection seat, after Miss Pruitt worked out what a pilot cost.',
      'Given an ejection seat. It’s the only part of the plane that’s been designed to leave.',
      'Given an ejection seat. Miss Pruitt’s sum was so convincing that it was classified.',
      'Given an ejection seat, so that the crew could stop being included in the price.',
    ],
  },
  'fit:tooling': {
    when: 'Proper tooling',
    often: 'some campaigns',
    lines: [
      'Built with proper tools. The union rep had a fit. The union rep also fit in the press.',
      'Built with proper tools. For the first time, a door from one fitted another.',
      'Built with proper tools. The man who’d been signing them has been given a pen, and a watch.',
      'Built with proper tools, which made each one cheaper, and each change of mind dearer.',
    ],
  },
  'fit:bombs': {
    when: 'Racks for the Bomb',
    often: 'most campaigns',
    lines: [
      'Strengthened to carry the Bomb, so that General Oakes would talk to it.',
      'Strengthened to carry the Bomb. The Bomb was then made smaller, and the strength was kept.',
      'Given racks for the Bomb. Nobody has asked a small war what it thinks of this.',
      'Given racks for the Bomb. General Oakes has introduced it to his bombers, who were polite.',
      'Strengthened to carry the Bomb. The manual has a chapter on dropping it, and one word for afterwards.',
    ],
  },
  'fit:camera': {
    when: 'Spy cameras',
    often: 'some campaigns',
    lines: [
      'Fitted with cameras. The President has seen a great many airfields, and asks who mows them.',
      'Fitted with cameras. The photographs are so secret that Whitlock has only been told the captions.',
      'Fitted with cameras. The first roll was of the Rival’s airfields, and somebody’s thumb.',
      'Fitted with cameras. The President has one of the pictures on the wall, upside down. Nobody has said.',
    ],
  },
  'fit:hook': {
    when: 'An arrestor hook',
    often: 'some campaigns',
    lines: [
      'Carries a hook, for an Admiral to walk past.',
      'Carries a hook, in case it ever meets a ship. It hasn’t met a ship.',
      'Carries a hook. The Admiral comes on Thursdays to see that it’s still there.',
      'Carries a hook. It caught on a fence once, and the Navy issued a statement.',
    ],
  },
  'fit:earl': {
    when: 'Wings by Earl',
    often: 'some campaigns',
    lines: [
      'Its wings were made by a man called Earl, who builds caskets. The joints are excellent.',
      'Its wings were made by Earl. They’re lined with satin, which was not in the drawing.',
      'Its wings were made by Earl, a craftsman. He asked, quietly, how long they’d need to last.',
      'Its wings were made by Earl. The Senator cut the ribbon, and Earl had made the ribbon box.',
    ],
  },
  'fit:atomic': {
    when: 'The atomic rocket',
    often: 'few campaigns',
    lines: [
      'Guns replaced with one atomic rocket. It’s for use over somewhere else.',
      'Given one atomic rocket. It can’t miss, in the sense that a flood can’t.',
      'Given an atomic rocket. The instructions begin with “First, be leaving”.',
    ],
  },
  'fit:probe': {
    when: 'A refueling probe',
    often: 'few campaigns',
    lines: [
      'Given a probe, to drink from General Oakes’s bombers. It says thank you on the radio.',
      'Given a refueling probe. General Oakes has started referring to it as “one of the children”.',
      'Given a refueling probe. It can now stay up longer than anybody has thought about the seat.',
    ],
  },
  'fit:radarmissiles': {
    when: 'Radar missiles',
    often: 'few campaigns',
    lines: [
      'Guns taken out, because nobody would ever see the enemy again. A museum has them.',
      'Given radar missiles, for enemies too far away to see. The rules say to go and look first.',
      'Guns taken out, to make room for the future. The hole was covered with a plate, and the plate has screws.',
    ],
  },
  'fit:transistors': {
    when: 'Transistors',
    often: 'few campaigns',
    lines: [
      'Rebuilt with transistors, by an oven company. The ovens are now the size of a pea.',
      'Rebuilt with transistors. Six hundred pounds of glass came out, and one man dropped the replacement and couldn’t find it.',
      'Rebuilt with transistors. It works so often that the mechanics have asked if something’s wrong.',
    ],
  },
  'fit:legs': {
    when: 'The generals’ contest, won for range',
    often: 'some campaigns',
    lines: [
      'Won a contest for range, for General Oakes. General Thackeray watched it leave, and went home.',
      'Won a contest for range. The cup was presented at the far end, and had to be posted.',
      'Won a contest for range, for General Oakes, who has had the cup made into a lamp.',
      'Won a contest for range. The judges ran out of map, and then of sandwiches.',
    ],
  },
  'fit:climb': {
    when: 'The generals’ contest, won for climbing',
    often: 'some campaigns',
    lines: [
      'Won a contest for climbing, for General Thackeray. It came down again quite soon, for fuel.',
      'Won a contest for climbing. The judges lay on their backs in a field, and some of them enjoyed it.',
      'Won a contest for climbing, for General Thackeray, who said “up” several times afterwards, to nobody.',
      'Won a contest for climbing. It was made lighter by taking out things that people had asked for. They were told on Monday.',
    ],
  },
};
