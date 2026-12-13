import { describe, expect, it } from 'vitest';
import {
  cameraMoving,
  drawScene,
  drawnView,
  stageSize,
  tile,
  type Draw,
  type Figure,
  type Scene,
} from '../../lib/scene/scene';
import { motionTokens } from '../../ui/motion';
import {
  answerBeat,
  carryingCrystal,
  crystalCarried,
  heraldOf,
  phaseEntered,
  phases,
  phaseSeconds,
  rested,
  restedAgain,
  reveal,
  toHeroesOf,
  befriending,
  type Beat,
  type Evasion,
} from './beats';
import { answerFight, dropsOf, startFight, tryAgain, type Fight } from './battle';
import {
  backdrop,
  clearing,
  fightView,
  foeFocus,
  framing,
  handOver,
  afterHanding,
  handingStands,
  heldWeapons,
  heroAt,
  inwardFor,
  purseHeight,
  purseReach,
  purseTop,
  victorySpots,
  swellShift,
  swellSize,
  underPlates,
  underVictoryPlates,
  victoryView,
  type Party,
  type Staging,
} from './clearing';
import { dogs, type Companion } from './companions';
import type { Hero } from './heroes';
import type { Scenery } from './lands';
import { monsters, sizeOf, type Foe } from './monsters';
import { petFigure, type Pet } from './pets';
import type { Verdict } from './tasks';
import { wards } from './wards';
import type { Crystal } from './crystals';
import type { Weapon } from './weapons';

/**
 * The fight, played beat by beat as the fight's screen plays it (`Fight.tsx`), through the
 * puppet theatre, with one to four players on the phones it is made for, so what a child must
 * see is checked at every moment as a rule, not shot by shot: whose turn it is, whose each
 * balloon is, nothing under the plates or cut at the frame's edge, nothing come from nowhere,
 * and no long stretch where nothing happens.
 */

/** The players, in their seats round the table, each with a hero and some with a pet. */
const table: readonly { id: string; hero: Hero; pet?: Pet }[] = [
  { id: 'a', hero: 'Knight', pet: 'panda' },
  { id: 'b', hero: 'Samurai' },
  { id: 'c', hero: 'Monkey', pet: 'hamster' },
  { id: 'd', hero: 'NinjaGreen', pet: 'dino' },
];

/** The canvases of the phones the fight is made for: each of the stage's pixels in phone pixels. */
const scales = [7, 6] as const;

/** A fight against a monster, set up as the fight's screen sets it up. */
interface Setup {
  foe: Foe;
  scenery: Scenery;
  players: number;
  friend?: Companion;
  reward: number;
}

/** What the fight's screen works out from its setup, as `Fight.tsx` does. */
function prepare({ foe, players, friend, reward }: Setup) {
  const monster = monsters[foe];
  const ward = monster.ward ?? 'shield';
  const guarding = wards[ward];
  const seated = table.slice(0, players);
  const seen = {
    pet: seated[0]?.pet,
    bench: seated.slice(1).map((one) => ({ id: one.id, hero: one.hero, pet: one.pet })),
    friend,
  };
  const drawn = { big: monster.big, size: sizeOf(monster, false) };
  const inward = inwardFor({ ...drawn, bush: monster.plan.bush }, seen, guarding.keep);
  const figure = { ...drawn, inward };
  const herald = { ...figure, waits: guarding.waits };
  const middle = foeFocus(figure);
  const befriends = monster.befriends ?? false;
  const toHeroes = toHeroesOf(figure, inward);
  const spots = victorySpots(
    figure,
    befriends,
    toHeroes,
    middle,
    guarding.keep ?? [],
    seated.map((one) => one.pet),
  );
  const drops = dropsOf(players, reward);
  const won = victoryView(
    { ...figure, bush: monster.plan.bush },
    seen,
    spots.slice(0, drops.length),
    befriends ? undefined : middle,
    players,
    false,
  );
  return {
    monster,
    ward,
    guarding,
    seated,
    figure,
    herald,
    middle,
    befriends,
    toHeroes,
    spots,
    drops,
    won,
    inward,
  };
}

type Prepared = ReturnType<typeof prepare>;

/** The party as the camera sees it with `active` to play, to defend if `threat`. */
function partyOf(setup: Setup, ready: Prepared, active: number, threat = false): Party {
  const one = ready.seated[active] as (typeof table)[number];
  return {
    front: one.hero,
    held: ready.befriends ? undefined : heldWeapons.sværd,
    pet: one.pet,
    bench: ready.seated.flatMap((other, seat) =>
      seat === active ? [] : [{ id: other.id, hero: other.hero, pet: other.pet, seat }],
    ),
    friend: setup.friend,
    turn: threat ? 'defend' : 'attack',
  };
}

/** One stretch of the fight's timeline: a scene, from when to when, and who plays then. */
interface Stretch {
  name: string;
  scene: Scene;
  party: Party;
  from: number;
  to: number;
  /** Whether a sum waits or a turn is played in it, so whose turn it is must show. */
  playing: boolean;
  /** Whether it is a phase's beginning, in which something must happen all the while. */
  phase?: boolean;
  /** Whether it is a victory, whose camera must keep the heroes as large as at a sum. */
  victory?: boolean;
  /** When the purses come at a victory, as `Fight.tsx` has them. */
  purses?: number;
  /** Whether the victory is over a monster won over, which stays by the heroes. */
  won?: boolean;
  /** When the turn passes in it, if it does, as the heroes change places. */
  handed?: number;
}

/** The scene the fight's screen draws, for a staging, a party and the fight as shown. */
function sceneOf(
  setup: Setup,
  ready: Prepared,
  staging: Staging,
  party: Party,
  shown: Fight,
  phase: string | undefined,
  formingAt: number | undefined,
  broke: { at: number; left: number; before: number } | undefined,
  lootAt?: number,
): Scene {
  const { monster, guarding } = ready;
  const wardState = {
    left: shown.shield,
    raised: shown.shieldRaised,
    forming: phase === ready.ward ? formingAt : undefined,
    changed: broke?.left === shown.shield ? broke.at : undefined,
    before: broke?.left === shown.shield ? broke.before : undefined,
  };
  const room = shown.belt.length > 0 ? framing.carrying : framing.plates;
  const duel = fightView(
    { ...ready.figure, bush: monster.plan.bush },
    party,
    guarding.keep ?? [],
    room,
  );
  const setting = clearing(
    staging,
    party,
    {
      look: shown.enraged ? monster.look.enraged : monster.look.calm,
      big: monster.big,
      size: sizeOf(monster, false),
      stands: monster.stands,
      bush: monster.plan.bush,
      ward: { state: wardState, stage: guarding.stage, worn: guarding.worn },
      inward: ready.inward,
    },
    shown.berries,
    setup.scenery,
    [underPlates(duel, room), ...underVictoryPlates(ready.won, setup.players)],
  );
  const { fightCamera } = motionTokens;
  return {
    ...setting,
    camera:
      shown.outcome !== 'won'
        ? { start: duel }
        : {
            start: duel,
            moves: [
              {
                at: (lootAt ?? 0) + fightCamera.after,
                to: ready.won,
                seconds: fightCamera.seconds,
              },
            ],
          },
  };
}

/** A scenario: the fight as it stands before an answer, and the answer given. */
interface Scenario {
  name: string;
  setup: Omit<Setup, 'players'>;
  before: (fight: Fight) => Fight;
  verdict: Verdict;
  /** How the monster gets out of the way, if not its first way; and the hero's weapon. */
  evasion?: Evasion;
  weapon?: Weapon;
  /** Whether the monster leaves a crystal rock, shown in a balloon as the fight opens. */
  crystal?: boolean;
}

const forest = { foe: 'slime', scenery: 'clearing', friend: dogs.copper, reward: 1 } as const;

/** Lives for the slime, as the captures set them: six, enraged at three. */
const six = (fight: Fight): Fight => ({ ...fight, lives: 6, full: 6, rageAt: 3 });

const scenarios: readonly Scenario[] = [
  { name: 'right', setup: forest, before: six, verdict: 'right' },
  { name: 'opens with a crystal', setup: forest, before: six, verdict: 'right', crystal: true },
  { name: 'close', setup: forest, before: six, verdict: 'close' },
  ...(['sink', 'sidestep'] as const).map((evasion): Scenario => ({
    name: `close, ${evasion}`,
    setup: forest,
    before: six,
    verdict: 'close',
    evasion,
  })),
  ...(['spyd', 'bue'] as const).map((weapon): Scenario => ({
    name: `close with ${weapon}`,
    setup: forest,
    before: six,
    verdict: 'close',
    weapon,
  })),
  { name: 'far', setup: forest, before: six, verdict: 'far' },
  {
    name: 'defend right',
    setup: forest,
    before: (fight) => ({ ...six(fight), round: 2, threat: true }),
    verdict: 'right',
  },
  {
    name: 'defend wrong',
    setup: forest,
    before: (fight) => ({ ...six(fight), round: 2, threat: true }),
    verdict: 'far',
  },
  {
    name: 'rage',
    setup: forest,
    before: (fight) => ({ ...six(fight), lives: 4 }),
    verdict: 'right',
  },
  {
    name: 'berry',
    setup: forest,
    before: (fight) => ({ ...six(fight), lives: 2, enraged: true, hungry: true }),
    verdict: 'far',
  },
  {
    name: 'power',
    setup: forest,
    before: (fight) => ({ ...six(fight), combo: 2 }),
    verdict: 'right',
  },
  {
    name: 'charm',
    setup: forest,
    before: (fight) => ({ ...six(fight), round: 2, threat: true, guards: 1 }),
    verdict: 'far',
  },
  ...(['rescue', 'guard', 'power'] as const satisfies readonly Crystal[]).map(
    (crystal): Scenario => ({
      name: `crystal ${crystal}`,
      setup: forest,
      before: (fight) => ({
        ...six(fight),
        belt: [crystal],
        ...(crystal === 'power' ? {} : { round: 2, threat: true, health: 3 }),
      }),
      verdict: crystal === 'power' ? 'right' : 'far',
    }),
  ),
  {
    name: 'lost',
    setup: forest,
    before: (fight) => ({ ...six(fight), health: 1 }),
    verdict: 'far',
  },
  {
    name: 'victory',
    setup: forest,
    before: (fight) => ({ ...six(fight), lives: 1 }),
    verdict: 'right',
  },
  ...(
    [
      ['giant', { foe: 'giantSlime', scenery: 'tree', friend: dogs.copper, reward: 5 }, 9, 6, 3],
      ['silver', { foe: 'silverDog', scenery: 'mill', friend: dogs.copper, reward: 5 }, 8, 5, 4],
      ['gold', { foe: 'goldDog', scenery: 'goldHall', friend: dogs.copper, reward: 5 }, 9, 4, 3],
    ] as const
  ).flatMap(([boss, setup, lives, rage, shield]): Scenario[] => {
    const boss0 = (fight: Fight): Fight => ({
      ...fight,
      lives,
      full: lives,
      rageAt: rage,
      shieldAt: shield,
    });
    return [
      {
        name: `${boss} phase`,
        setup,
        before: (fight) => ({ ...boss0(fight), lives: shield + 1, enraged: true }),
        verdict: 'right',
      },
      {
        name: `${boss} ward`,
        setup,
        before: (fight) => ({
          ...boss0(fight),
          lives: shield,
          enraged: true,
          shieldRaised: true,
          shield: 3,
          round: 3,
        }),
        verdict: 'right',
      },
      {
        name: `${boss} ward last`,
        setup,
        before: (fight) => ({
          ...boss0(fight),
          lives: shield,
          enraged: true,
          shieldRaised: true,
          shield: 1,
          round: 3,
        }),
        verdict: 'right',
      },
      {
        name: `${boss} won`,
        setup,
        before: (fight) => ({
          ...boss0(fight),
          lives: 1,
          enraged: true,
          shieldRaised: true,
          shield: 0,
          round: 3,
        }),
        verdict: 'right',
      },
    ];
  }),
  {
    name: 'copper won',
    setup: { foe: 'copperDog', scenery: 'meadow', reward: 3 },
    before: (fight) => ({ ...fight, lives: 1, full: 6, rageAt: 3, enraged: true, round: 3 }),
    verdict: 'right',
  },
];

/** When the answer is chosen, on the page's clock. */
const start = 100;

/** The timeline of a scenario with `players`, as the fight's screen plays it. */
function timeline(scenario: Scenario, players: number): Stretch[] {
  const setup: Setup = { ...scenario.setup, players };
  const ready = prepare(setup);
  const { monster } = ready;
  const fresh = startFight(6, monster.plan, {
    aids: { sniff: Array.from({ length: players }, () => 1) },
  });
  // The last player's turn, so the turn passes round to the first.
  const active = players - 1;
  const before = scenario.before(fresh);
  const next = answerFight(before, scenario.verdict, 'mellem', () => 0.99);
  const party = partyOf(setup, ready, active, before.threat);
  const moment = {
    at: start,
    far: scenario.verdict === 'far',
    walked: 0,
    others: party.bench.map((one) => one.id),
    lost: next.outcome === 'lost',
    middle: ready.middle,
    weapon: scenario.weapon ?? 'sværd',
    spots: ready.spots,
    toHeroes: ready.toHeroes,
    won: ready.won,
    inward: ready.inward,
  };
  const ways = {
    strike: (before.enraged ? monster.enragedStrikes : monster.strikes)[0] as never,
    evasion: scenario.evasion ?? monster.evasions[0] ?? 'leap',
  };
  const beat = answerBeat(
    next,
    before,
    moment,
    ways,
    ready.drops,
    ready.befriends,
    ready.guarding.answer,
  );
  const broke =
    next.shield < before.shield
      ? { at: start + reveal, left: next.shield, before: before.shield }
      : undefined;
  const phase = phaseEntered(next, before, ready.ward);
  const stretches: Stretch[] = [];
  // As it opens, a monster that leaves a crystal rock shows it in a balloon beside its head.
  if (scenario.crystal === true) {
    const opened = start - crystalCarried.times * motionTokens.sign.seconds;
    stretches.push({
      name: 'opens',
      scene: sceneOf(
        setup,
        ready,
        { monster: carryingCrystal(opened) },
        party,
        before,
        undefined,
        undefined,
        undefined,
      ),
      party,
      from: opened,
      to: start,
      playing: true,
    });
  }
  // Until the answer shows, the fight shows as it was; then as it is.
  stretches.push({
    name: 'answer',
    scene: sceneOf(setup, ready, beat.staging, party, before, undefined, undefined, broke),
    party,
    from: start,
    to: start + reveal,
    playing: true,
  });
  const { right, wrong, freed } = motionTokens.fightPause;
  const stroke = next.last === 'struck' || next.last === 'smashed' || next.last === 'dodged';
  const pause =
    (stroke ? right : wrong) +
    ((next.last === 'shattered' || next.last === 'shielded') && next.shield === 0 ? freed : 0);
  const outcomeLasts = next.outcome === 'won' ? 9 : next.outcome === 'lost' ? 4 : pause;
  stretches.push({
    name: 'shown',
    scene: sceneOf(
      setup,
      ready,
      beat.staging,
      party,
      next,
      undefined,
      undefined,
      broke,
      start + reveal,
    ),
    party,
    from: start + reveal,
    to: start + reveal + outcomeLasts,
    playing: next.outcome === 'fighting',
    victory: next.outcome === 'won',
    ...(next.outcome === 'won'
      ? {
          won: ready.befriends,
          purses:
            start +
            Math.max(
              reveal + motionTokens.fightCamera.after + motionTokens.fightCamera.seconds,
              ready.befriends ? reveal + befriending.comes + befriending.run : 0,
            ),
        }
      : {}),
  });
  let at = start + reveal + outcomeLasts;
  if (next.outcome === 'lost') {
    // Rested, the heroes try again: the hero gets up, the hearts rising over them.
    const again = tryAgain(next);
    const getUp = rested(at, moment.others);
    stretches.push({
      name: 'rested',
      scene: sceneOf(setup, ready, getUp.staging, party, again, undefined, undefined, undefined),
      party,
      from: at,
      to: at + restedAgain.seconds,
      playing: true,
    });
    return stretches;
  }
  if (next.outcome !== 'fighting') return stretches;
  if (phase !== undefined) {
    const begins: Beat = phases[phase](
      at,
      swellShift(ready.figure),
      swellSize(ready.figure),
      ready.middle,
    );
    stretches.push({
      name: `phase ${phase}`,
      scene: sceneOf(setup, ready, begins.staging, party, next, phase, at, broke),
      party,
      from: at,
      to: at + phaseSeconds[phase],
      playing: true,
      phase: true,
    });
    at += phaseSeconds[phase];
  }
  // The turn passes: the heroes change places, and the monster shows what it does on it.
  const comes = (active + 1) % players;
  const nextParty = partyOf(setup, ready, comes, next.threat);
  const places = players === 1 ? {} : handOver(ready.seated, active, comes, at);
  const shows = heraldOf(next, afterHanding(at, players > 1), ready.herald);
  stretches.push({
    name: 'next turn',
    scene: sceneOf(
      setup,
      ready,
      { ...places, monster: {}, ...shows },
      nextParty,
      next,
      undefined,
      undefined,
      broke,
    ),
    party: nextParty,
    from: at,
    to: at + 3,
    playing: true,
    ...(players === 1 ? {} : { handed: at }),
  });
  return stretches;
}

/** A part of the stage: its left, top, right and bottom, in its pixels. */
interface Edges {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** Where a draw lies on the stage, grown about its feet. */
function edgesOf(draw: Draw): Edges {
  const grow = draw.grow ?? 1;
  const { width, height } = draw.cut;
  const left = draw.x + width / 2 - (width * grow) / 2;
  const top = draw.y + height - height * grow;
  return { left, top, right: left + width * grow, bottom: draw.y + height };
}

const overlapOf = (a: Edges, b: Edges) =>
  Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) *
  Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
const overlaps = (a: Edges, b: Edges, by = 1) =>
  Math.min(a.right, b.right) - Math.max(a.left, b.left) > by &&
  Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > by;
const middleOf = (a: Edges) => ({ x: (a.left + a.right) / 2, y: (a.top + a.bottom) / 2 });
/** How far a point lies from a box, none inside it. */
const distance = (point: { x: number; y: number }, box: Edges) =>
  Math.hypot(
    Math.max(box.left - point.x, 0, point.x - box.right),
    Math.max(box.top - point.y, 0, point.y - box.bottom),
  );

/** A figure alone on an empty stage, so its own draw and its sign can be told apart. */
const alone = (scene: Scene, figure: Figure): Scene => ({
  ...scene,
  ground: [],
  things: [],
  effects: [],
  figures: [figure],
});

/** The pack's signs, and ours, by their sheets: what a balloon over a head is drawn from. */
const signSheets = new Set([
  'alert',
  'dizzy',
  'sleepy',
  'star',
  'heart',
  'angry',
  'question',
  'worried',
  'determined',
  'gasp',
  'grumpy',
  'wantBerry',
  'wantStick',
  'scared',
]);

/** One figure at a moment: who it is, its body, its sign, how much of it shows. */
interface Seen {
  figure: Figure;
  /** Who it is: its sheet, or the monster's, whichever look it has now. */
  who: string;
  body: Edges;
  sign?: Edges | undefined;
  opacity: number;
  lying: boolean;
}

/**
 * Where a big monster's body lies in its drawn frame, as a share of its width from the side
 * facing the heroes, so the empty part of its frame is not taken for it.
 */
const bodies = new Map(
  Object.values(monsters).flatMap((monster) =>
    monster.big
      ? [monster.look.calm, monster.look.enraged].map(
          (look) =>
            [
              look,
              {
                front: monster.big?.front ?? 0,
                back: (monster.big?.back ?? monster.big?.width ?? 0) / (monster.big?.width ?? 1),
                width: monster.big?.width ?? 1,
              },
            ] as const,
        )
      : [],
  ),
);

/** The figure's body as drawn, without the empty part of a big monster's frame. */
function bodyOf(draw: Draw): Edges {
  const edges = edgesOf(draw);
  const trim = bodies.get(draw.sheet);
  if (!trim) return edges;
  const across = edges.right - edges.left;
  return {
    ...edges,
    left: edges.left + (across * trim.front) / trim.width,
    right: edges.left + across * trim.back,
  };
}

/** Every figure of a scene as drawn at a moment, each alone. */
function figuresAt(scene: Scene, at: number, foeSheets: ReadonlySet<string> = allFoes): Seen[] {
  return scene.figures.flatMap((figure) => {
    const drawn = drawScene(alone(scene, figure), at);
    const body = drawn.find((draw) => draw.sheet === figure.sheet);
    if (!body) return [];
    const sign = drawn.find((draw) => draw !== body && signSheets.has(draw.sheet));
    return [
      {
        figure,
        who: foeSheets.has(figure.sheet) ? 'monster' : figure.sheet,
        body: bodyOf(body),
        sign: sign && edgesOf(sign),
        opacity: body.opacity ?? 1,
        lying: body.turn !== undefined,
      },
    ];
  });
}

/** What the camera shows at a moment, in the stage's pixels, and how large. */
function frameAt(scene: Scene, at: number, scale: number) {
  const { zoom, corner } = drawnView(scene, at, scale);
  const { width, height } = stageSize(scene);
  return {
    zoom,
    edges: {
      left: corner.x,
      top: corner.y,
      right: corner.x + width / zoom,
      bottom: corner.y + height / zoom,
    },
  };
}

/** The problems found, each with the first and last moment it is seen. */
class Found {
  private readonly seen = new Map<string, [number, number]>();
  add(problem: string, at: number): void {
    const was = this.seen.get(problem);
    this.seen.set(problem, [was?.[0] ?? at, at]);
  }
  list(prefix: string): string[] {
    return [...this.seen].map(
      ([problem, [from, to]]) =>
        `${prefix} ${problem} ${(from - start).toFixed(1)}–${(to - start).toFixed(1)} s`,
    );
  }
}

/** Every tenth of a second of a stretch. */
const moments = (stretch: Stretch) =>
  Array.from(
    { length: Math.round((stretch.to - stretch.from) * 10) },
    (_, step) => stretch.from + step / 10,
  );

/** The place in front, where the hero whose turn it is stands to face the monster. */
const frontPlace: Edges = {
  left: heroAt.x,
  top: heroAt.y,
  right: heroAt.x + tile,
  bottom: heroAt.y + tile,
};

/** Whether a figure stands in the place in front: over half of it. */
const inFront = (one: Seen) => overlapOf(one.body, frontPlace) > (tile * tile) / 2;

/**
 * Whose turn it is: shown by a ring under the feet of the hero in front, and by no other; as the
 * turn passes, under no one until the next stands in the place in front, and the name over
 * their head only then (`handingStands`); and never two heroes in the place in front at once.
 */
function turnProblems(stretches: readonly Stretch[], found: Found): void {
  for (const stretch of stretches) {
    if (!stretch.playing) continue;
    for (const at of moments(stretch)) {
      const draws = drawScene(stretch.scene, at);
      const rings = draws.filter((draw) => draw.sheet.startsWith('turnRing'));
      const seen = figuresAt(stretch.scene, at);
      const front = seen.find((one) => one.figure.sheet === stretch.party.front);
      const there = seen.filter((one) => one.figure.sheet in heroSheets && inFront(one));
      if (there.length > 1) {
        found.add(`${stretch.name}: ${String(there.length)} heroes in the place in front`, at);
      }
      // At the very moment the next arrives, either is right.
      const arrives = stretch.handed === undefined ? undefined : stretch.handed + handingStands;
      if (arrives !== undefined && Math.abs(at - arrives) < 0.05) continue;
      if (arrives !== undefined && at < arrives + 0.5) {
        // The name comes over the head of the next as they stand in front, never before; and
        // until then the ring is under no one.
        const stands = front !== undefined && Math.abs(front.body.left - heroAt.x) < 1;
        if (stands !== at > arrives) {
          found.add(`${stretch.name}: the name over one not in the place in front`, at);
        }
        if (!stands) {
          if (rings.length > 0)
            found.add(`${stretch.name}: the ring before the next is in front`, at);
          continue;
        }
      }
      // Knocked over, lying or flying, the hero's ring waits on the ground till they stand.
      if (rings.length === 0 && (front === undefined || front.lying)) continue;
      if (rings.length !== 1) {
        found.add(`${stretch.name}: ${String(rings.length)} turn rings`, at);
        continue;
      }
      const ring = edgesOf(rings[0] as Draw);
      // Nothing else stands on the ring of the hero whose turn it is.
      for (const one of figuresAt(stretch.scene, at)) {
        if (one.figure.sheet === stretch.party.front || one.opacity < 0.6) continue;
        if (one.lying) continue;
        const across = Math.min(ring.right, one.body.right) - Math.max(ring.left, one.body.left);
        const feet = one.body.bottom;
        if (across > (ring.right - ring.left) / 2 && feet > ring.top && feet < ring.bottom + 2) {
          found.add(`${stretch.name}: ${one.who} stands on the turn ring`, at);
        }
      }
      if (front && !front.lying) {
        const middle = middleOf(ring).x;
        if (middle < front.body.left || middle > front.body.right) {
          found.add(`${stretch.name}: the turn ring not under the hero in front`, at);
        }
      }
    }
  }
}

/** How far a figure may go in a tenth of a second, in the stage's pixels: a run, never a jump. */
const leap = 24;

/**
 * The heroes changing places: never two through each other, and everyone and every pet seen
 * the whole while, going or coming only as they fade, never vanishing on the spot.
 */
function handOverProblems(
  stretches: readonly Stretch[],
  found: Found,
  foeSheets: ReadonlySet<string>,
): void {
  let before: Seen[] | undefined;
  let beforeAt = 0;
  /** When each was last seen, so one blinking back is not come from nowhere. */
  const lastSeen = new Map<string, number>();
  for (const stretch of stretches) {
    for (const at of moments(stretch)) {
      const now = figuresAt(stretch.scene, at, foeSheets);
      const heroes = now.filter((one) => one.figure.sheet in heroSheets && !one.lying);
      for (const [index, one] of heroes.entries()) {
        for (const other of heroes.slice(index + 1)) {
          if (overlapOf(one.body, other.body) > tile * 4) {
            found.add(`${one.figure.sheet} through ${other.figure.sheet}`, at);
          }
        }
      }
      if (before) {
        for (const was of before) {
          if (was.opacity < 0.6) continue;
          const still = now.find((one) => one.who === was.who);
          if (!still) {
            // Gone blinking, back a moment later, or in a puff of smoke, as a beaten monster
            // vanishes, is seen going.
            const soon = [0, 0.1, 0.2, 0.3, 0.4, 0.5].map((after) => at + after);
            const puffed = soon.some((then) =>
              drawScene(stretch.scene, then).some(
                (draw) => draw.sheet === 'smoke' && overlaps(edgesOf(draw), was.body),
              ),
            );
            const blinks = soon.some((then) =>
              figuresAt(stretch.scene, then, foeSheets).some((one) => one.who === was.who),
            );
            if (!puffed && !blinks) found.add(`${was.who} vanishes`, beforeAt);
            // A pet goes with its hero, walking behind them and fading, never in a puff.
            else if (petSheets.has(was.who) && !blinks) {
              found.add(`${was.who} vanishes in a puff`, beforeAt);
            }
          } else if (
            Math.abs(middleOf(still.body).x - middleOf(was.body).x) > leap ||
            Math.abs(still.body.bottom - was.body.bottom) > leap
          ) {
            found.add(`${stretch.name}: ${was.who} jumps`, at);
          }
        }
        for (const one of now) {
          if (one.opacity < 0.6) continue;
          const lately = (lastSeen.get(one.who) ?? -Infinity) > at - 0.6;
          if (!before.some((was) => was.who === one.who) && !lately) {
            found.add(`${one.who} appears from nowhere`, at);
          }
        }
      }
      for (const one of now) lastSeen.set(one.who, at);
      before = now;
      beforeAt = at;
    }
  }
}

const heroSheets = Object.fromEntries(table.map((one) => [one.hero, true]));

/** The players' pets by their sheets, each with its own hero's. */
const petsOf = new Map(
  table.flatMap((one) =>
    one.pet ? [[petFigure(one.pet, { x: 0, y: 0 }, 'right').sheet, one.hero] as const] : [],
  ),
);
const petSheets: ReadonlySet<string> = new Set(petsOf.keys());

/** How much of the smaller of two figures may lie over the other: a little, as feet before a face. */
const smallShare = 0.25;

/**
 * Four players read as four people: no hero or pet over another player's hero or pet by more than
 * a small share of the smaller (`smallShare`), a pet with its own hero aside, as it comes out from
 * behind them; and a hero knocked over or lying never touching one waiting.
 */
function crowdProblems(stretches: readonly Stretch[], found: Found, foeSheets: Set<string>): void {
  for (const stretch of stretches) {
    for (const at of moments(stretch)) {
      const now = figuresAt(stretch.scene, at, foeSheets).filter((one) => one.opacity >= 0.6);
      const people = now.filter((one) => one.who in heroSheets || petSheets.has(one.who));
      for (const [index, one] of people.entries()) {
        for (const other of people.slice(index + 1)) {
          if (petsOf.get(one.who) === other.who || petsOf.get(other.who) === one.who) continue;
          const area = (box: Edges) => (box.right - box.left) * (box.bottom - box.top);
          const share =
            overlapOf(one.body, other.body) / Math.min(area(one.body), area(other.body));
          if (share > smallShare) found.add(`${one.who} over ${other.who}`, at);
        }
      }
      const front = now.find((one) => one.figure.sheet === stretch.party.front);
      if (front?.lying) {
        for (const one of now) {
          if (one !== front && one.who in heroSheets && overlaps(front.body, one.body)) {
            found.add(`${front.who} lying on ${one.who}`, at);
          }
        }
      }
    }
  }
}

/**
 * How close over another's head a figure's feet may come and still read as standing further
 * back, in the stage's pixels: nearer, a child takes it for riding on them or for a hat.
 */
const headRoom = 6;

/**
 * No figure stands on, or passes just over, another's head: a hero, a pet or the friend dog,
 * whoever it is, never has its feet from just over another's top down into the top third
 * of them, across them, at any moment, so a dog behind a pet or a hero stepping up is never read
 * as one creature on another or as a hat.
 */
function headProblems(stretches: readonly Stretch[], found: Found, foeSheets: Set<string>): void {
  for (const stretch of stretches) {
    for (const at of moments(stretch)) {
      // The monster is left out: what it does to a hero, as a slam, is meant to be seen.
      const now = figuresAt(stretch.scene, at, foeSheets).filter(
        (one) => one.opacity >= 0.6 && !one.lying && one.who !== 'monster',
      );
      // Where each stands, as it would without a cheer's hop: one hopping up from below towards
      // another's feet is jumping for joy, not stood on.
      const standing = new Map(
        figuresAt(
          {
            ...stretch.scene,
            figures: stretch.scene.figures.map((figure) =>
              figure.acts
                ? { ...figure, acts: figure.acts.filter((act) => act.kind !== 'cheer') }
                : figure,
            ),
          },
          at,
          foeSheets,
        ).map((one) => [one.who, one.body]),
      );
      for (const one of now) {
        for (const other of now) {
          // A pet comes out from behind its own hero as the turn passes, as it is theirs; at a
          // victory every pet comes out beside its hero, on no one's head, not even theirs.
          if (one === other) continue;
          const own = petsOf.get(one.who) === other.who || petsOf.get(other.who) === one.who;
          if (own && stretch.victory !== true) continue;
          const hops = other.body.top < (standing.get(other.who) ?? other.body).top;
          const below = hops ? (standing.get(other.who) ?? other.body) : other.body;
          const third = (below.bottom - below.top) / 3;
          // Across a third of the narrower of them: a corner passing by is not stood on.
          const narrower = Math.min(one.body.right - one.body.left, below.right - below.left);
          const across =
            Math.min(one.body.right, below.right) - Math.max(one.body.left, below.left) >
            narrower / 3;
          const feet = one.body.bottom;
          if (across && feet > below.top - headRoom && feet < below.top + third) {
            found.add(`${one.who} on ${other.who}'s head`, at);
          }
        }
      }
    }
  }
}

/** What stands by the figures and is to be seen standing on the ground of its own. */
const props = new Set(['tinderbox', 'bag']);

/**
 * A thing never sits on a figure's head like a hat: its foot never lies just over a figure's top
 * or in the top third of it, over it, while the figure stands there; one walking past behind it
 * on their way is not wearing it.
 */
function hatProblems(stretches: readonly Stretch[], found: Found, foeSheets: Set<string>): void {
  for (const stretch of stretches) {
    let was = new Map<Figure, number>();
    for (const at of moments(stretch)) {
      const seen = figuresAt(stretch.scene, at, foeSheets);
      const figures = seen.filter(
        (one) => one.opacity >= 0.6 && (was.get(one.figure) ?? one.body.left) === one.body.left,
      );
      was = new Map(seen.map((one) => [one.figure, one.body.left]));
      for (const draw of drawScene(stretch.scene, at)) {
        if (!props.has(draw.sheet) || (draw.opacity ?? 1) < 0.6) continue;
        const box = edgesOf(draw);
        for (const one of figures) {
          const third = (one.body.bottom - one.body.top) / 3;
          const across =
            Math.min(box.right, one.body.right) - Math.max(box.left, one.body.left) > 3;
          if (across && box.bottom > one.body.top - 4 && box.bottom < one.body.top + third) {
            found.add(`${draw.sheet} like a hat on ${one.who}`, at);
          }
        }
      }
    }
  }
}

/** What guards a monster's lives as it stands on the stage: the dome over it, the wheel, the lanterns. */
const wardSheets: ReadonlySet<string> = new Set(['gooDome', 'wheel', 'lantern']);

/**
 * No hero waiting or walking stands on the monster or what guards it (the dome, the mill wheel,
 * a lantern), and the one in front only meets the monster's front with a stroke, by no more
 * than the stroke's lunge, never walking through it.
 */
function foeProblems(stretches: readonly Stretch[], found: Found, foeSheets: Set<string>): void {
  for (const stretch of stretches) {
    for (const at of moments(stretch)) {
      const now = figuresAt(stretch.scene, at, foeSheets).filter((one) => one.opacity >= 0.6);
      const foe = now.find((one) => one.who === 'monster');
      const guards = drawScene(stretch.scene, at)
        .filter((draw) => wardSheets.has(draw.sheet) && (draw.opacity ?? 1) >= 0.6)
        .map((draw) => ({ sheet: draw.sheet, edges: edgesOf(draw) }));
      for (const hero of now.filter((one) => one.figure.sheet in heroSheets)) {
        const { body } = hero;
        const front = hero.figure.sheet === stretch.party.front;
        const most = front ? motionTokens.act.attack.lunge * (body.bottom - body.top) : 0;
        if (foe && overlapOf(body, foe.body) > most) {
          found.add(`${hero.figure.sheet} on the monster`, at);
        }
        for (const guard of front ? [] : guards) {
          if (overlapOf(body, guard.edges) > 0) {
            found.add(`${hero.figure.sheet} on the ${guard.sheet}`, at);
          }
        }
      }
    }
  }
}

/** Every monster's looks. */
const allFoes: ReadonlySet<string> = new Set(
  Object.values(monsters).flatMap((monster) => [monster.look.calm, monster.look.enraged]),
);

/**
 * Every balloon beside the head of the figure it is: nearer it than any other, over no other's
 * face; one balloon at a time but for the hero in front and the monster; and one "!" at a time.
 */
function signProblems(stretches: readonly Stretch[], found: Found, foeSheets: Set<string>): void {
  for (const stretch of stretches) {
    for (const at of moments(stretch)) {
      const now = figuresAt(stretch.scene, at, foeSheets);
      const draws = drawScene(stretch.scene, at);
      const foe = now.find((one) => one.who === 'monster');
      // A balloon held beside the monster's head for a sum is the monster's.
      const held = draws
        .filter((draw) => signSheets.has(draw.sheet) && (draw.grow !== undefined || true))
        .map(edgesOf)
        .filter((edges) => !now.some((one) => one.sign && overlapOf(one.sign, edges) > 0));
      const owned = [
        ...now.flatMap((one) => (one.sign ? [{ owner: one, sign: one.sign }] : [])),
        ...(foe ? held.map((sign) => ({ owner: foe, sign })) : []),
      ];
      const others = owned.filter(
        ({ owner }) => owner.figure.sheet !== stretch.party.front && owner !== foe,
      );
      if (others.length > 1) found.add(`${String(others.length)} balloons at once`, at);
      // One "!" at a time, so it is plain who warns whom.
      const alerts = draws.filter((draw) => draw.sheet === 'alert' && (draw.opacity ?? 1) >= 0.6);
      if (alerts.length > 1) found.add(`${String(alerts.length)} "!" at once`, at);
      for (const { owner, sign } of owned) {
        const mine = distance(middleOf(sign), owner.body);
        for (const other of now) {
          if (other === owner || other.opacity < 0.6) continue;
          const face = { ...other.body, bottom: (other.body.top + other.body.bottom) / 2 };
          if (overlaps(sign, face, 1)) {
            found.add(`${owner.figure.sheet}'s balloon over ${other.figure.sheet}'s face`, at);
          } else if (
            petsOf.get(other.who) !== owner.who &&
            distance(middleOf(sign), other.body) < mine - 1
          ) {
            found.add(`${owner.figure.sheet}'s balloon nearer ${other.figure.sheet}`, at);
          }
        }
      }
    }
  }
}

/**
 * How much of the duel's enlargement a victory keeps at the least, at whole pixels of the phone:
 * the camera pulls back only for the sky the fireworks burst in over the heroes and the row of
 * coins at their feet, so the heroes are drawn nearly as large as at a sum, never as the whole
 * stage's tiny figures; a little further where a dog won over stands tall by them (`won`).
 */
const victoryKeeps = { beaten: 0.75, won: 2 / 3 - 0.01 };

/**
 * What lies under the plates at the top of the view, or past its edge: nothing the story turns
 * on, as a figure, a balloon, the flag, a coin, a bag or the dome, nor anything of the place; and
 * at a victory, the heroes as large as at a sum.
 */
function plateProblems(
  stretches: readonly Stretch[],
  found: Found,
  scale: number,
  players: number,
): void {
  const duelZoom = frameAt((stretches[0] as Stretch).scene, start, scale).zoom;
  const kept = new Set([
    'flag',
    'coin',
    'coinBag',
    'gooDome',
    'heart',
    'bag',
    'bubble',
    'counter',
    'cross',
  ]);
  for (const stretch of stretches) {
    for (const at of moments(stretch)) {
      const purses = at >= (stretch.purses ?? Number.POSITIVE_INFINITY);
      if (cameraMoving(stretch.scene, at)) continue;
      const { zoom, edges } = frameAt(stretch.scene, at, scale);
      if (
        stretch.victory === true &&
        zoom < duelZoom * victoryKeeps[stretch.won ? 'won' : 'beaten']
      ) {
        found.add(
          `victory drawn too small beside a sum (${zoom.toFixed(2)} < ${duelZoom.toFixed(2)})`,
          at,
        );
      }
      const band = framing.plates / zoom;
      const purseBand = purses ? (purseTop(players - 1) + purseHeight) / zoom : 0;
      const under = (box: Edges) =>
        overlaps(box, { ...edges, bottom: edges.top + band }, 1) ||
        (purseBand > 0 &&
          overlaps(
            box,
            { ...edges, left: edges.right - purseReach / zoom, bottom: edges.top + purseBand },
            1,
          ));
      const cut = (box: Edges) =>
        box.left < edges.left - 1 || box.right > edges.right + 1 || box.bottom > edges.bottom + 1;
      for (const one of figuresAt(stretch.scene, at)) {
        if (one.opacity < 0.6) continue;
        const name = one.figure.sheet;
        if (under(one.body)) found.add(`${name} under the plates`, at);
        if (cut(one.body) && overlaps(one.body, edges)) found.add(`${name} cut at the edge`, at);
        if (one.sign && under(one.sign)) found.add(`${name}'s balloon under the plates`, at);
        if (one.sign && cut(one.sign)) found.add(`${name}'s balloon cut`, at);
      }
      for (const draw of drawScene(stretch.scene, at)) {
        // The place's own things, standing back faded, are never half hidden under a plate.
        if (draw.opacity === backdrop.opacity && under(edgesOf(draw))) {
          found.add(`${draw.sheet} of the place under the plates`, at);
        }
        if (!kept.has(draw.sheet) || (draw.opacity ?? 1) < 0.6) continue;
        const box = edgesOf(draw);
        if (under(box)) found.add(`${draw.sheet} under the plates`, at);
        if (cut(box) && overlaps(box, edges)) found.add(`${draw.sheet} cut at the edge`, at);
      }
    }
  }
}

/**
 * What would read as something else: the pack's spark, whose last frames are white squares; and
 * a stroke that misses swishing over or behind the hero who ran in, rather than in front of
 * them where the monster was.
 */
function strayProblems(stretches: readonly Stretch[], found: Found, foeSheets: Set<string>): void {
  for (const stretch of stretches) {
    for (const at of moments(stretch)) {
      const draws = drawScene(stretch.scene, at);
      if (draws.some((draw) => draw.sheet === 'spark')) found.add('a white square of spark', at);
      const seen = figuresAt(stretch.scene, at, foeSheets);
      const front = seen.find((one) => one.figure.sheet === stretch.party.front);
      const monster = seen.find((one) => one.who === 'monster');
      const friend = seen.find(
        (one) => one.who !== 'monster' && one.figure.sheet === stretch.party.friend?.sheet,
      );
      const heroes = new Set<string>([
        stretch.party.front,
        ...stretch.party.bench.map((one) => one.hero),
      ]);
      for (const hero of seen.filter((one) => heroes.has(one.figure.sheet))) {
        if (!friend || friend.opacity < 0.6 || hero.opacity < 0.6) continue;
        const area = (box: Edges) => (box.right - box.left) * (box.bottom - box.top);
        const shared = overlapOf(friend.body, hero.body);
        if (shared > 0.3 * Math.min(area(friend.body), area(hero.body))) {
          found.add(`${stretch.name}: the friend dog on ${hero.figure.sheet}`, at);
        }
      }
      for (const cut of draws.filter((draw) => draw.sheet === 'cross')) {
        const middle = middleOf(edgesOf(cut));
        if (
          monster &&
          (middle.x < monster.body.left ||
            middle.x > monster.body.right ||
            middle.y < monster.body.top ||
            middle.y > monster.body.bottom)
        ) {
          found.add(`${stretch.name}: the crossing cuts beside the monster's body`, at);
        }
      }
      for (const swish of draws.filter(
        (draw) => draw.sheet === 'slash' || draw.sheet === 'thrust',
      )) {
        if (front && middleOf(edgesOf(swish)).x < front.body.right) {
          found.add(`${stretch.name}: a stroke swishes over the hero`, at);
        }
      }
    }
  }
}

/** A stretch of a phase where nothing on the stage changes for longer than `still` seconds. */
const still = 2.5;
function stillProblems(stretches: readonly Stretch[], found: Found): void {
  for (const stretch of stretches) {
    if (stretch.phase !== true) continue;
    let last = '';
    let since = stretch.from;
    for (const at of moments(stretch)) {
      const look = drawScene(stretch.scene, at)
        .filter((draw) => draw.sheet !== stretch.scene.groundSheet)
        .map(
          (draw) =>
            `${draw.sheet}@${String(Math.round(draw.x / 3))},${String(Math.round(draw.y / 3))}`,
        )
        .sort()
        .join(' ');
      if (look !== last) {
        last = look;
        since = at;
      } else if (at - since > still) {
        found.add(`${stretch.name}: nothing happens for over ${String(still)} s`, since);
      }
    }
  }
}

const sizes = [1, 2, 3, 4] as const;

describe('the fight, beat by beat', () => {
  it.each(scenarios.map((one) => one.name))(
    'shows whose turn it is, whose each balloon is, nothing under the plates or cut, in %s',
    (name) => {
      const scenario = scenarios.find((one) => one.name === name) as Scenario;
      const monster = monsters[scenario.setup.foe];
      const foeSheets = new Set([monster.look.calm, monster.look.enraged]);
      const problems = sizes.flatMap((players) => {
        const stretches = timeline(scenario, players);
        const found = new Found();
        turnProblems(stretches, found);
        handOverProblems(stretches, found, foeSheets);
        signProblems(stretches, found, foeSheets);
        stillProblems(stretches, found);
        strayProblems(stretches, found, foeSheets);
        crowdProblems(stretches, found, foeSheets);
        hatProblems(stretches, found, foeSheets);
        headProblems(stretches, found, foeSheets);
        foeProblems(stretches, found, foeSheets);
        for (const scale of scales) plateProblems(stretches, found, scale, players);
        return found.list(`${String(players)}p`);
      });
      expect(problems).toEqual([]);
    },
  );
});
