import type { Mission, PersonId } from '../core/types.ts';

export interface Person {
  name: string;
  job: string;
  lean: string;
  vote: boolean;
}
export const PERSON: Record<PersonId, Person> = {
  thackeray: { name: 'Gen. Thackeray', job: 'Fighter generals', lean: 'Right about what a new plane could do. Wrong about when, and for how much.', vote: true },
  oakes: { name: 'Gen. Oakes', job: 'Bomber generals', lean: 'Has one answer. It has eight engines.', vote: true },
  pruitt: { name: 'Miss Pruitt', job: 'Accounts', lean: 'Right about cost. Blind to anything she can’t count.', vote: true },
  crandall: { name: 'Sen. Crandall', job: 'Congress', lean: 'Always right about jobs in one state.', vote: true },
  whitehouse: { name: 'Mr. Ellery', job: 'The White House', lean: 'Wants less news.', vote: true },
  whitlock: { name: 'Whitlock', job: 'Intelligence', lean: 'Right that something is being built. Less sure what.', vote: false },
  okafor: { name: 'Maj. Okafor', job: 'Just back from a squadron', lean: 'Knows what pilots need. Assumes the next war is like the last.', vote: false },
  lyle: { name: 'Mr. Lyle', job: 'Sales, Stratton-Voss', lean: 'Everything he says is technically a sentence.', vote: false },
  admiral: { name: 'Adm. Tolliver', job: 'The Navy', lean: 'Has no vote here, and mentions it.', vote: false },
};

export interface Fx {
  budget?: number;
  nextBudget?: number;
  spend?: number;
  vote?: boolean;
  trail?: number;
  trailText?: string;
  tension?: number;
  trust?: number;
  promise?: Mission;
  factory?: boolean;
  audit?: boolean;
  reveal?: Mission | 'worst';
  belief?: boolean;
  refit?: Mission;
  cheaper?: boolean;
  card?: { mission: Mission; text: string };
  /** The Rival believes the next boast. */
  believed?: boolean;
  /** Learn whether the Rival's parade was real. */
  parade?: boolean;
  /** Production lines stay open this Cycle whatever is ordered. */
  lines?: boolean;
  /** A line for the player's own card. */
  own?: string;
}

export interface Scene {
  id: string;
  who: PersonId;
  /** Earliest and latest Cycle. */
  from?: number;
  to?: number;
  needs?: 'program' | 'development' | 'supersonic' | 'icbm' | 'nofactory' | 'factory' | 'tense' | 'trail' | 'parade';
  free: string;
  hint: string;
  /** Said once the door is shut. {audit}, {worst}, {belief} and {parade} are filled with true facts. */
  secret: string;
  ask: string;
  gain: string;
  fx: Fx;
  yes: string;
  no: string;
}

export const SCENES: Scene[] = [
  // Senator Crandall
  { id: 'cr-letter', who: 'crandall', needs: 'nofactory', to: 4,
    free: '“My father swept the floor at Meridian Heavy. Thirty-one years. They gave him a clock. The week he died, they sent a man round to ask if we still had the broom.”',
    hint: 'The Senator is looking at the clock. It’s on the wall. It’s four minutes slow.',
    secret: '“So don’t think I love them. But there are four thousand people on that floor, and I know which ones have a kid with polio. I can move **$250M** to you by Friday. It’s in a bill about cheese. I need one letter saying the factory stays busy. I’ll read it to them myself, at the gate.”',
    ask: 'Sign the letter: Meridian must get an order or a funded program **every cycle from now on**. +1 Paper Trail.', gain: '+$250M now, and the Senator’s vote.',
    fx: { budget: 0.25, vote: true, factory: true, trail: 1, trailText: 'Signed a letter guaranteeing work for a factory in Senator Crandall’s state.' },
    yes: 'The Senator reads it at the gate, in the rain. People cheer. You find that you mind that more than the money.', no: 'The Senator winds the clock. “No,” the Senator says. “I wouldn’t have, at your age.”' },
  { id: 'cr-tooling', who: 'crandall', needs: 'development', from: 1,
    free: '“I went to see a man at a bank. I’ve known him since he had hair. He used to come to the door himself. This time he sent a *younger man*.”',
    hint: 'The Senator straightens the marlin. It was already straight.',
    secret: '“That’s how you know. They bid sixty on that airplane, knowing it was a hundred. Everybody bids sixty. They meant to make it back later, and now later’s here, and the bank’s sending younger men. Let them go under and you’ll have half an airplane, and I’ll have four thousand people standing in a parking lot.”',
    ask: 'Send the company $100M up front. Call it tooling. +1 Paper Trail.', gain: 'The Senator’s vote, and the cost overrun on your most expensive program shrinks by a third.',
    fx: { spend: 0.1, vote: true, cheaper: true, trail: 1, trailText: 'Paid $100M for “tooling”. No tools have been found.', card: { mission: 'fighter', text: 'Exists because of $100M of tooling. No tools have been found.' } },
    yes: '“You’ve got a gift for vocabulary,” says the Senator.', no: '“I’ll remember you to the parking lot.”' },
  { id: 'cr-dinner', who: 'crandall', from: 2,
    free: '“I lost my first election by nine votes. I found out who the nine were. I sent every one of them a ham at Christmas for twenty years. Do you know what that does to a person? The *second* ham?”',
    hint: 'There’s an invitation on the table. Beside it is a list of nine names, and one of them has just been crossed out.',
    secret: '“The last one died in March. Lovely service. He’d told his daughter to vote for me, out of exhaustion. So there’s a place at my table on Saturday, and I’d like you in it. Laugh at the man who makes landing gear. Pose for one photograph. You’ll never owe me a thing. You’ll just get a ham.”',
    ask: 'Go to the dinner. Be photographed. +1 Paper Trail.', gain: '+1 Trust, and the Senator’s vote.',
    fx: { trust: 1, vote: true, trail: 1, trailText: 'Photographed laughing with a landing gear manufacturer.', own: 'Received a ham at Christmas from Senator Crandall. Did not ask how long for.' },
    yes: 'The ham arrives in December. It’s an excellent ham.', no: '“That’s all right,” says the Senator, and writes your address down.' },
  { id: 'cr-closed', who: 'crandall', from: 3,
    free: '“There was a factory in the next county that made gliders. You remember gliders? Wonderful things. The war ended on a Tuesday. On the Wednesday there were nine hundred people who knew how to make a glider.”',
    hint: 'This time the Senator doesn’t look at the marlin.',
    secret: '“I was new. I voted to close it, because the figures were right. They *were* right. I’ve been back. There’s a man there who still sharpens his tools on a Sunday. I’m not asking for a favor. I’m telling you that when a line closes you don’t get it back by writing a check. The hands go.”',
    ask: 'Pay $50M to keep idle hands on the payroll.', gain: 'The Senator’s vote. No production line closes this cycle, whatever you order.',
    fx: { spend: 0.05, vote: true, lines: true, own: 'Paid nine hundred people to be ready. It never came up at a Hearing, because nobody could find anything wrong with it.' },
    yes: 'For once, there’s no photograph.', no: '“The figures are right,” says the Senator. “They always are.”' },

  // General Thackeray
  { id: 'th-gun', who: 'thackeray', needs: 'program',
    free: '“Speed, altitude, courage. In that order. Anything else you bolt on is an apology.”',
    hint: 'The General is holding a list. There are two names on it.',
    secret: '“Two friends of mine. Fast airplanes. They were promised it’d turn, and it didn’t. I don’t sign for airplanes I haven’t been told the truth about. So tell me the truth about this one, and I’ll do the same.” The General slides over the real reports. **{audit}**',
    ask: 'Promise that fighters are funded or bought **next cycle**, whatever happens.', gain: 'The General’s vote now.',
    fx: { vote: true, promise: 'fighter', audit: true },
    yes: 'The General shakes your hand for slightly too long.', no: 'The General folds the list, and puts it back in the same pocket as before.' },
  { id: 'th-wings', who: 'thackeray', from: 1,
    free: '“My people say we’re short forty squadrons. They said it last year, and the year before. We’ve bought thirty since. We’re short forty.”',
    hint: 'An aide coughs. It might be a signal. It might be the carpet.',
    secret: '“Between us? We have pilots sharing boots. I can’t say so, because then somebody gives me boots. I ask for airplanes. Airplanes come *with* boots, eventually.”',
    ask: 'Slip the General $80M for boots, spares and flying hours, under another heading.', gain: 'The General’s vote, and the fighters get a free refit.',
    fx: { spend: 0.08, vote: true, refit: 'fighter' },
    yes: 'The heading is “Miscellaneous Leather”.', no: '“Then I’ll need forty squadrons,” says the General.' },

  // General Oakes
  { id: 'oa-flight', who: 'oakes', from: 1,
    free: '“You can’t put a rocket in a parade. I’ve tried. It just *lies* there.”',
    hint: 'General Oakes has brought a photograph of a bomber. It’s in a wallet, where other people keep children.',
    secret: '“I’m not a fool. I’ve seen the studies. One day there’ll be a button in a cellar, and some boy who’s never been cold will press it. I’d just like them to go out in formation. One last time. With a band.”',
    ask: 'Pay for a flypast. $50M, plus a band.', gain: 'The General’s vote, whatever you do to the bombers this cycle.',
    fx: { spend: 0.05, vote: true, card: { mission: 'bomber', text: 'Flew over the capital in formation, with a band, at a cost nobody has itemised.' } },
    yes: 'The band knows three tunes. General Oakes cries at all of them.', no: 'The wallet closes.' },
  { id: 'oa-first', who: 'oakes',
    free: '“Wars are won by bombers. I’ve written a book about it. I’ve written it four times.”',
    hint: 'The General would clearly rather have a promise than a plane.',
    secret: '“Give me first call on the next budget and you can have my vote for this one, sight unseen. I don’t need to know what’s in it. I’ve never known what’s in them.”',
    ask: 'Promise that bombers are funded or bought **next cycle**.', gain: 'The General’s vote now.',
    fx: { vote: true, promise: 'bomber' },
    yes: 'The General writes the date in a small black book. There are other dates in it.', no: '“Then I shall read it,” says the General. It’s a terrible threat.' },

  // Miss Pruitt
  { id: 'pr-mood', who: 'pruitt', needs: 'program',
    free: '“That estimate isn’t a number. It’s a mood. I’ve added up what they’ve spent, and what they say they’ve spent, and I’d like you to notice that those are two sentences.”',
    hint: 'She has a folder. She has put her hand flat on top of it.',
    secret: '“I went to the factory. I said I was somebody’s aunt.” She opens the folder. **{audit}**',
    ask: 'Pay for her to have two clerks and a car. $40M.', gain: 'Her vote this cycle.',
    fx: { spend: 0.04, vote: true, audit: true },
    yes: 'She already has the car. It’s in your name.', no: '“You’ve read it now anyway,” she says. “I’d like that noted.”' },
  { id: 'pr-six', who: 'pruitt', from: 1,
    free: '“Every kind of aircraft needs its own spanner. We own eleven thousand kinds of spanner. I’ve met the man who counts them. He’s *not well*.”',
    hint: 'She looks at your fleet the way other people look at a sink.',
    secret: '“Nobody’s asked me what I’d do, so I wrote it down in case. If you’d say it was your idea, they’ll do it. If you say it was mine they’ll form a committee.”',
    ask: 'Take the credit for Miss Pruitt’s plan.', gain: 'Her vote, and +$120M found in the spanners.',
    fx: { vote: true, budget: 0.12 },
    yes: 'You’re congratulated on your grasp of spanners.', no: 'A committee is formed anyway.' },
  { id: 'pr-trail', who: 'pruitt', needs: 'trail', from: 2,
    free: '“I’ve started a folder on you. It’s nothing personal. I start one on everybody. Yours has a tab.”',
    hint: 'She waits. She’s giving you an opportunity, and she isn’t going to say so.',
    secret: '“If a person were to correct the record *before* anyone asked, it would be an adjustment. Afterwards it’s a crime. It’s the same form. It’s only the date that changes.”',
    ask: 'Correct the record. $100M goes back, with an awkward letter.', gain: 'Paper Trail −2.',
    fx: { spend: 0.1, trail: -2 },
    yes: 'She stamps it. It’s the kindest sound you’ve heard all year.', no: 'She adds a second tab.' },

  // White House
  { id: 'wh-quiet', who: 'whitehouse',
    free: '“The President would like less news. Not better news. *Less*.”',
    hint: 'Mr. Ellery hasn’t sat down. He is never quite staying.',
    secret: '“There are talks. There aren’t any talks. If there *were* talks, they’d be going badly, and it would help if you spent a little less, so that we could say we meant to.”',
    ask: 'Hand back $120M, quietly.', gain: 'The White House’s vote, and Tension falls by 8.',
    fx: { spend: 0.12, vote: true, tension: -8 },
    yes: '“This conversation was about parking,” says Mr. Ellery.', no: '“Then I was never here,” he says, and somehow already isn’t.' },
  { id: 'wh-map', who: 'whitehouse', from: 1,
    free: '“The President was shown a map. There was a place on it he hadn’t heard of. He’d like us to be strong there.”',
    hint: 'He has the map. It’s a page torn from a children’s atlas.',
    secret: '“Our people have made a list of where it could go wrong, and the honest version isn’t the one we circulate.” He turns the atlas over. **{belief}**',
    ask: 'Tell nobody where you saw it, and say something calming in public.', gain: 'Tension falls by 5.',
    fx: { belief: true, tension: -5 },
    yes: 'You tell the newspapers that everything is normal. Shares in tinned food rise 4%.', no: '“You’ve seen it now,” he says, unhappily.' },

  // Whitlock, Intelligence
  { id: 'wk-raise', who: 'whitlock',
    free: '“They’re building something. We have a photograph. It’s either a new bomber or the roof of a dairy.”',
    hint: 'Whitlock has two photographs, and has shown you one.',
    secret: '“This is the other one. It’s a dairy. But *nobody’s asked me which one it is*. If the committee were to see the first photograph, next cycle’s budget would be a great deal larger. I’d only be showing them a photograph.”',
    ask: 'Let the committee see the first photograph. +1 Paper Trail.', gain: '+$350M **next** cycle. Tension rises by 15.',
    fx: { nextBudget: 0.35, tension: 15, trail: 1, trailText: 'Allowed a committee to be frightened by a photograph of a dairy.' },
    yes: 'The dairy is given a code name, and a budget line to defeat it.', no: '“Shame,” says Whitlock. “It’s a very good dairy.”' },
  { id: 'wk-dents', who: 'whitlock', needs: 'parade',
    free: '“I went to their parade. I counted everything that went past. Then I noticed something about the paint, and I started counting *that*.”',
    hint: 'Whitlock has drawn a small dent on the back of an envelope, very carefully.',
    secret: '“You can repaint a number. Nobody ever thinks to move a dent.” **{parade}**',
    ask: 'Pay for the envelope. $30M.', gain: 'The committee sees the envelope too: +1 Trust.',
    fx: { spend: 0.03, trust: 1, parade: true },
    yes: 'The committee passes the envelope round. Somebody asks if the dent is classified. It is now.', no: '“You’ve seen the dent,” says Whitlock. “I can’t make you un-see it.”' },
  { id: 'wk-band', who: 'whitlock', needs: 'parade',
    free: '“Everyone photographs the aircraft. I had someone photograph the crowd. When something new goes past, a crowd points. When they’ve seen it rehearsed every night for a week, they look at their shoes.”',
    hint: 'It’s a photograph of a great many shoes.',
    secret: '“Row six. He’s eating a sandwich. Nobody eats a sandwich in front of the end of the world unless he’s been told.” **{parade}**',
    ask: 'Send the man in row six something warmer to wear. $30M.', gain: 'He’ll talk to us again: your next boast abroad will be believed.',
    fx: { spend: 0.03, believed: true, parade: true },
    yes: 'It’s a good coat. It has a pocket that isn’t on the label.', no: 'Whitlock puts the shoes away. “It gets cold there,” Whitlock says.' },
  { id: 'wk-roof', who: 'whitlock', needs: 'parade',
    free: '“I can tell you with confidence that it’s either the greatest threat this nation has ever faced, or it’s a Tuesday. I’ve asked for a second photograph.”',
    hint: 'The second photograph has already come. It’s face down.',
    secret: '“People think it’s all microfilm. It’s mostly laundry. If you’ve really got four hundred crews, you’ve got four hundred crews’ worth of *shirts*.” **{parade}**',
    ask: 'Put the laundry on the payroll. $30M.', gain: 'You’ll know what the Rival thinks of you, too.',
    fx: { spend: 0.03, belief: true, parade: true },
    yes: 'The laundry is given a code name. It’s “Laundry”. Nobody suspects.', no: '“Then we’ll be guessing about shirts again,” says Whitlock.' },
  { id: 'wk-calls', who: 'whitlock', from: 1,
    free: '“Their attaché rings me at home. We’re not supposed to know each other. He asks after my roses. I haven’t got roses. I’ve been trying to work out for two years what the roses are.”',
    hint: 'Whitlock has bought some roses, in case.',
    secret: '“He rang last night and didn’t mention them. He said it had been a long winter, and that his superiors were *very interested in one place in particular*. I think he was frightened. I think the roses were just roses.” **{belief}**',
    ask: 'Ring him back, and be kind. It isn’t allowed. +1 Paper Trail.', gain: 'Tension falls by 10.',
    fx: { belief: true, tension: -10, trail: 1, trailText: 'Allowed an unrecorded telephone call about roses.' },
    yes: 'They talk for an hour, about roses. The world is slightly safer, and it can never be mentioned.', no: 'The telephone rings for a while, and stops.' },
  { id: 'wk-worst', who: 'whitlock', from: 1,
    free: '“People ask how I sleep. I sleep very well. I sleep in the office, in case somebody rings to tell me why I shouldn’t.”',
    hint: 'Whitlock lost somebody getting this. You can tell, because there’s no joke in the next sentence.',
    secret: '“We have someone who’s seen it. Had. This is what was sent.” **{worst}**',
    ask: 'Use it, and don’t ask how it came. $50M to a family with no name.', gain: 'Nothing. It’s owed.',
    fx: { spend: 0.05, reveal: 'worst', own: 'Once paid $50M for stationery. No stationery was delivered, and none was expected.' },
    yes: 'You sign for “stationery”.', no: 'Whitlock nods. “I’d still use it,” Whitlock says.' },
  { id: 'wk-belief', who: 'whitlock', from: 2,
    free: '“We know what they have. We don’t know what they think *we* have. They think a great deal about it. They have a building.”',
    hint: 'A thin envelope. Whitlock is holding it by the corner.',
    secret: '“Straight out of the building.” **{belief}** “They’ve got you graded. It’s like a school report. You’re good at some things and *not applying yourself* at others.”',
    ask: 'Pay the person in the building. $40M.', gain: 'Your next boast abroad will be believed. The person in the building will see to it.',
    fx: { spend: 0.04, belief: true, believed: true },
    yes: 'The money goes into a piano. Don’t ask.', no: '“Keep the report,” says Whitlock. “The piano stays empty.”' },

  // Major Okafor
  { id: 'ok-ditch', who: 'okafor',
    free: '“I spent a week with the infantry. They don’t know the names of any of your planes. They know the *sound* of one of them. The Bricklayer. They like the sound.”',
    hint: 'The Major doesn’t have a vote, and has noticed who does.',
    secret: '“Nobody in that corridor asked about Close Support. Not one. I counted. There are people in a ditch right now whose air cover is a line item nobody’s defending. I’ve got a mechanic who can make those old things half a war better. He needs parts, and for no one to ask him anything.”',
    ask: '$50M of parts, off the books of anyone who’d object.', gain: 'Your best Close Support aircraft gets a refit without using its room to grow.',
    fx: { spend: 0.05, refit: 'close', card: { mission: 'close', text: 'Improved by one mechanic, off the books. His name is stencilled inside the cowling, very small.' } },
    yes: 'The Major salutes. It isn’t required, and it isn’t a joke.', no: '“I’ll tell them you’re thinking about it,” says the Major.' },
  { id: 'ok-truth', who: 'okafor', needs: 'program',
    free: '“I flew your prototype. It’s lovely. It goes exactly where it wants.”',
    hint: 'The Major is choosing words the way you’d choose stepping stones.',
    secret: '“There’s a report, and there’s what I said out loud when I landed. I’ve got both.” **{audit}**',
    ask: 'Put the Major’s real words on file. The generals won’t enjoy it: −1 Trust.', gain: 'The overrun on your most expensive program shrinks by a third, because somebody finally wrote down why.',
    fx: { audit: true, trust: -1, cheaper: true },
    yes: 'The words are typed up. The typist asks to be excused from the second page.', no: '“Then I’ll say it was lovely,” says the Major.' },
  { id: 'ok-spares', who: 'okafor', from: 2,
    free: '“Half my squadron’s flying. The other half is what the first half is made of.”',
    hint: 'There’s oil on the Major’s sleeve. Majors don’t usually have oil.',
    secret: '“If you want to know who’s ready, don’t read the readiness report. Walk past the hangars at night. The ones with lights on are the ones in trouble. I walked past all of them.” **{worst}**',
    ask: 'Send $60M of spares to the hangars with the lights on.', gain: '+1 Trust, from the squadrons.',
    fx: { spend: 0.06, trust: 1, reveal: 'worst' },
    yes: 'Two weeks later the lights go off, one hangar at a time.', no: 'The lights stay on.' },

  // Mr. Lyle, in sales
  { id: 'ly-lodge', who: 'lyle', needs: 'program',
    free: '“We don’t *sell* aircraft. We listen to nations.” He has left a brochure on your chair. You’re sitting on it.',
    hint: 'Mr. Lyle keeps saying the word “lodge”.',
    secret: '“There’s a lodge. There’s a lake at the lodge. My engineers think much more clearly when a customer has been to the lake. Costs come *right* down. I couldn’t explain it. It’s the air.”',
    ask: 'Go to the lake. +2 Paper Trail.', gain: 'The overrun on your most expensive program shrinks by a third, and he finds you $100M in “early payment credits”.',
    fx: { cheaper: true, budget: 0.1, trail: 2, trailText: 'Spent four days at a contractor’s lake. Caught nothing. Declared nothing.', card: { mission: 'fighter', text: 'Its price was settled on a lake, by two people and no fish.' } },
    yes: 'There’s a small boat with your name on it. It was painted before you said yes.', no: '“The lake will be there,” says Mr. Lyle. It sounds like a diagnosis.' },
  { id: 'ly-foreign', who: 'lyle', from: 2,
    free: '“A friendly government has asked about our older models. *Very* friendly. New government. Lovely uniforms.”',
    hint: 'He doesn’t say which government. He says it twice.',
    secret: '“They’ll take your old aircraft, the lot, no questions, cash. I should say that *they* have asked for no questions. I had several.”',
    ask: 'Sell them the old stock. +1 Paper Trail, and Tension rises by 5.', gain: '+$200M now.',
    fx: { budget: 0.2, tension: 5, trail: 1, trailText: 'Sold surplus aircraft to a new government with lovely uniforms.' },
    yes: 'The cheque clears. The country’s name changes the following week.', no: '“I’ll tell them you had questions,” says Mr. Lyle.' },

  // Admiral Tolliver
  { id: 'ad-vote', who: 'admiral',
    free: '“Five votes on that committee, and not one of them floats. I mention it merely as an observation. I’ve observed it to the newspapers.”',
    hint: 'The Admiral has a hangar full of Petrels, and no illusions about them.',
    secret: '“I’ll be frank, since the door’s shut and nobody can quote me. My flyers are landing worn-out aircraft on a moving postage stamp in the dark. I won’t tell you how many we lost doing it last year. I’ll tell you it was peacetime.”',
    ask: 'Find $70M for the Petrels.', gain: 'Your best carrier aircraft gets a refit without using its room to grow. +1 Trust.',
    fx: { spend: 0.07, refit: 'naval', trust: 1, card: { mission: 'naval', text: 'Refitted after an Admiral said a number out loud behind a closed door.' } },
    yes: 'The Admiral doesn’t say thank you. The Admiral writes down the names of the ships.', no: '“I’ll observe that too,” says the Admiral.' },
  { id: 'ad-carrier', who: 'admiral', from: 1,
    free: '“The Air Force says ships are obsolete. The Air Force has never had to *park* anywhere it wasn’t invited.”',
    hint: 'The Admiral has rolled up a chart, and is tapping it like a cane.',
    secret: '“Their submarines have been following my carriers. I haven’t reported it, because someone would tell me to stop moving. But from where they sit they see a good deal of us, and I know what they’ve been counting.” **{belief}**',
    ask: 'Let the Admiral’s report go missing for a month. +1 Paper Trail.', gain: 'The White House hears nothing. Tension falls by 4.',
    fx: { belief: true, tension: -4, trail: 1, trailText: 'Mislaid a report about submarines.' },
    yes: 'The report is filed under “Fish”.', no: 'The report goes in on Monday. Tuesday is unpleasant.' },
];

export interface EventChoice {
  label: string;
  note: string;
}
export interface EventInfo {
  head: string;
  body: string;
  choices: EventChoice[];
}
/** Text for things that land on the desk and must be answered. Braces are filled from the state. */
export const EVENT: Record<string, EventInfo> = {
  foreignwar: {
    head: 'Somebody else’s war',
    body: 'A small country you’ve signed something with is being invaded by a small country the Rival has signed something with. Both have asked for help. It would be a chance to find out whether **{type}** actually works. It’s also a war, with people in it.',
    choices: [
      { label: 'Stay out', note: 'Nothing is learned, except by the Rival.' },
      { label: 'Send old aircraft and advisers', note: 'You’ll learn how strong the Rival really is in {mission}. Tension +4.' },
      { label: 'Sell them your best', note: '+$150M, and {type} becomes proven. It may be captured, or its owners may change their minds about you.' },
      { label: 'Send your own squadrons', note: '{type} becomes proven and improves. You learn the Rival’s true strength. You will lose crews. Tension +10.' },
    ],
  },
  hearing: {
    head: 'You are invited to a Hearing',
    body: 'A committee has some of your letters. It would like you to read them aloud. The Paper Trail stands at **{trail}**, and your lawyer has started calling you “the client” to your face.',
    choices: [
      { label: 'Tell the truth', note: 'Trust −2. The Paper Trail is halved. Your friends will remember.' },
      { label: 'Deny everything', note: '{odds}% chance of conviction, which ends the game. Otherwise nothing sticks.' },
      { label: 'Blame a junior clerk', note: '{odds2}% chance of conviction. Trust −1. Paper Trail −2. The clerk has a family.' },
    ],
  },
  reserves: {
    head: 'They’re moving',
    body: 'Trains have been running toward the border for nine nights with their lights off. It will be one of three places. You have one reserve, and it can only be in one of them. If the Rival sees it arrive, it may go somewhere else, which may be what you want.',
    choices: [
      { label: 'Send the reserve to {a}', note: '{an}. Stronger there, if that’s where they come.' },
      { label: 'Send the reserve to {b}', note: '{bn}. Stronger there, if that’s where they come.' },
      { label: 'Send the reserve to {c}', note: '{cn}. Stronger there, if that’s where they come.' },
      { label: 'Keep it at home, and say so', note: 'Helps nowhere. Tension −8, Trust +1. The President sleeps.' },
    ],
  },
  bailout: {
    head: '{firm} can’t make the payroll',
    body: 'You signed a fixed price. Prices rose, and the company has been paying for your aircraft out of its own pocket. It has now reached the bottom of the pocket. **{program}** is half built.',
    choices: [
      { label: 'Bail them out', note: '−$150M this cycle. The program carries on.' },
      { label: 'Let them struggle', note: 'The program loses a cycle while the lawyers eat.' },
    ],
  },
};
