import { describe, expect, it } from 'vitest';
import { drawScene, signSize, stageSize, tile, viewCorner } from '../../lib/scene/scene';
import { forest, forestPlaces } from './forest';
import { natureCuts } from './tiles';
import { motionTokens } from '../../ui/motion';
import {
  backdrop,
  lineAt,
  foeFront,
  benchPlaces,
  danceRow,
  danceBand,
  danceReach,
  victorySpots,
  stickFree,
  stickLands,
  coinArc,
  handingSeconds,
  handingStands,
  mostWaiting,
  asideAt,
  waitingRow,
  signToward,
  purseX,
  turnRing,
  castBoxes,
  clearing,
  clearingSheets,
  coinSpots,
  fightView,
  foeAt,
  foeMiddle,
  foeShift,
  framing,
  underPlates,
  underVictoryPlates,
  groundWave,
  heroAt,
  friendSign,
  skyBursts,
  impactAt,
  pebbleFlick,
  slimeSplash,
  flicking,
  reach,
  shadowLook,
  slimeAt,
  spotsClearOf,
  victoryView,
  purseReach,
  purseTop,
  purseHeight,
  flagBox,
  foeFocus,
  foeBack,
  inwardFor,
  afterHanding,
  backsOff,
  windUp,
  coinDrop,
  thornShot,
  shieldUp,
  wheelAt,
  smartAt,
  wheelLook,
  wheelBox,
  lifeBar,
  signBeside,
  bushBox,
  fireworks,
  framed,
  nameSign,
  swellShift,
  coinHand,
  handOver,
  handing,
  type Box,
  type Staging,
} from './clearing';
import { games } from '../../lib/games';
import { sceneries } from './lands';
import { companionsAt, dogs } from './companions';
import { petFigure, petWidth, type Pet } from './pets';
import type { Hero } from './heroes';
import { copperDog, giantSlime, goldDog, monsters, silverDog } from './monsters';
import { wards } from './wards';
import { hud } from './art';
import { filmSheets } from './film';
import { dropsOf, rewards } from './battle';
import { toHeroesOf } from './beats';

describe('the clearing', () => {
  it('stands no pale daisy in a forest fight, where the place is faded and one reads as a ghost', () => {
    for (const place of Object.values(forestPlaces)) {
      expect(place.things.filter((thing) => thing.cut === natureCuts.daisy)).toEqual([]);
    }
  });

  it('throws the films’ treat, the one picture of a treat, as the battle panel shows it', () => {
    expect(clearingSheets.treat).toBe(filmSheets.treat);
    expect(hud.treat).toBe(filmSheets.treat);
  });

  it('stands the heroes waiting in a row at the stage’s foot, apart, the next up nearest', () => {
    const scene = clearing({}, { front: 'Knight', bench: [] }, { look: 'slime', bush: true });
    const { height } = stageSize(scene);
    // A place for every hero waiting, however many may play.
    const most = games.find((game) => game.id === 'regnespil')?.players.max ?? 0;
    expect(most).toBe(4);
    expect(mostWaiting).toBe(most - 1);
    // One alone has no row.
    expect(lineAt(0)).toEqual([]);
    const { heels } = companionsAt(heroAt);
    for (let waiting = 1; waiting < most; waiting++) {
      const places = lineAt(waiting);
      expect(places).toHaveLength(waiting);
      // One row across the foot, each a hero's width and a little more apart, never touching.
      expect(new Set(places.map((place) => place.y)).size).toBe(1);
      places.slice(1).forEach((place, index) => {
        expect(place.x - (places[index] as { x: number }).x).toBe(tile + waitingRow.gap);
      });
      for (const place of places) {
        // Below the hero in front and their pet, a hop clear of the pet, and on the stage.
        expect(place.y).toBeGreaterThanOrEqual(heroAt.y + tile);
        expect(place.y - motionTokens.act.cheer.height).toBeGreaterThanOrEqual(heels.y + tile);
        expect(place.y + tile).toBeLessThan(height);
      }
    }
    // The one who played steps aside to the heels of the place in front, on its ground.
    expect(asideAt.x).toBe(waitingRow.x);
    expect(asideAt).toMatchObject({ y: heroAt.y });
    expect(asideAt.x + tile).toBeLessThan(heroAt.x);
    // The next up stands at the row's right end, under the place in front, the one who just
    // played at its left end.
    const bench = [
      { id: 'a', seat: 0 },
      { id: 'b', seat: 2 },
      { id: 'c', seat: 3 },
    ];
    const places = benchPlaces(bench);
    const row = lineAt(3);
    expect(places).toEqual([row[0], row[2], row[1]]);
    // Without seats, they stand in the order given, the first next up.
    expect(benchPlaces([{}, {}])).toEqual([lineAt(2)[1], lineAt(2)[0]]);
  });

  it('draws the party and the slime, each as staged', () => {
    const scene = clearing(
      { bench: { mille: { acts: [{ kind: 'cheer', at: 1 }] } } },
      {
        front: 'Knight',
        bench: [
          { id: 'mille', hero: 'Samurai' },
          { id: 'far', hero: 'Monkey' },
        ],
      },
      { look: 'slimeRage', bush: true },
    );
    expect(scene.figures.map((figure) => figure.sheet)).toEqual([
      'Samurai',
      'Monkey',
      'Knight',
      'slimeRage',
    ]);
    expect(scene.figures[0]?.acts).toEqual([{ kind: 'cheer', at: 1 }]);
    expect(scene.figures[1]?.acts).toBeUndefined();
  });

  it('shows the signs of the one whose turn it is over their name, and keeps them lit in the dark', () => {
    const party = { front: 'Knight', bench: [{ id: 'b', hero: 'Samurai' }] } as const;
    const front = (scene: ReturnType<typeof clearing>) =>
      scene.figures.find((figure) => figure.sheet === 'Knight');
    // With their name over their head, their signs rise over it, never under it.
    const named = front(clearing({}, { ...party, named: 9 }, { look: 'slime', bush: false }));
    expect(named?.signAt).toEqual(nameSign(9));
    // Towards the monster, so it is plainly theirs, never one of those waiting behind.
    expect(nameSign(9)).toEqual({ x: 1 + signToward, y: -signSize.height - 1 - 9 });
    // With no name over their head, their signs stand just over it, towards the monster.
    expect(front(clearing({}, party, { look: 'slime', bush: false }))?.signAt).toEqual(nameSign(0));
    // In the gold hall gone dark, everyone on the stage stays in their own colours: the hero
    // whose turn it is, the monster, so the gold dog is never taken for one of stone, the friend
    // dog, and those waiting and the pets, so none is a dark lump.
    const dark = clearing(
      {},
      { ...party, friend: dogs.copper, pet: 'hamster' },
      {
        look: 'goldDog',
        bush: false,
        ward: { state: { left: 3, raised: true }, stage: wards.lights.stage },
      },
      0,
      'goldHall',
    );
    expect(dark.light).toBe('night');
    expect(front(dark)?.lit).toBe(true);
    expect(dark.figures.find((figure) => figure.sheet === 'goldDog')?.lit).toBe(true);
    expect(dark.figures.find((figure) => figure.sheet === dogs.copper.sheet)?.lit).toBe(true);
    expect(dark.figures.find((figure) => figure.sheet === 'Samurai')?.lit).toBe(true);
    expect(dark.figures.find((figure) => figure.sheet === 'pet-hamster')?.lit).toBe(true);
    expect(front(clearing({}, party, { look: 'slime', bush: false }))).not.toHaveProperty('lit');
  });

  it('swells a big monster up towards the heroes, so none is cut at the stage’s edge', () => {
    const { up, size } = motionTokens.act.swell;
    for (const boss of [giantSlime, copperDog, silverDog, goldDog]) {
      const foe = { look: 'boss', big: boss.big, size: boss.size, bush: false };
      const grows = swellShift(foe);
      expect(grows).toBeGreaterThan(0);
      const scene = clearing(
        { monster: { acts: [{ kind: 'swell', at: 0, reach: grows }] } },
        { front: 'Knight', bench: [] },
        foe,
      );
      const swollen = drawScene(scene, up).find((draw) => draw.sheet === 'boss');
      const width = swollen?.cut.width ?? 0;
      expect(swollen?.grow).toBeCloseTo((boss.size ?? 1) * size);
      // Grown about its feet, its far side still on the stage.
      const right = (swollen?.x ?? 0) + width / 2 + (width * (swollen?.grow ?? 1)) / 2;
      expect(right).toBeLessThanOrEqual(stageSize(forest).width + 1e-9);
    }
    // A small monster swells about its feet where it stands.
    expect(swellShift({})).toBe(0);
  });

  it('casts a soft small oval under each figure, never a dark blot that reads as a hole', () => {
    expect(shadowLook).toMatchObject({ sheet: 'shade', height: 5 });
    expect(shadowLook.width).toBeLessThan(tile);
    expect(shadowLook.opacity).toBeLessThanOrEqual(0.5);
    expect(clearingSheets.shade).toBeDefined();
  });

  it('draws the berry bush with as many berries as it has', () => {
    const party = { front: 'Knight', bench: [] } as const;
    const bushIn = (berries: number) =>
      clearing({}, party, { look: 'slime', bush: true }, berries).things.find(
        (thing) => thing.sheet === 'berries',
      )?.cut;
    // The sheet holds the bush with two berries, then one, then none.
    expect(bushIn(2)?.x).toBe(0);
    expect(bushIn(1)?.x).toBe(16);
    expect(bushIn(0)?.x).toBe(32);
    // A bush not told how many it has holds both.
    expect(
      clearing({}, party, { look: 'slime', bush: true }).things.find(
        (thing) => thing.sheet === 'berries',
      )?.cut.x,
    ).toBe(0);
  });

  it('draws the place as the monster’s ward has it now', () => {
    const scene = clearing(
      {},
      { front: 'Knight', bench: [] },
      {
        look: 'slime',
        bush: false,
        ward: {
          state: { left: 1, raised: true },
          stage: (state, setting) => (state.left > 0 ? { ...setting, light: 'night' } : setting),
        },
      },
      0,
      'mill',
    );
    expect(scene.light).toBe('night');
    // Its signs shine through the dark in their own colours, as the gold dog's scared balloon.
    expect(scene.signsShine).toBe(true);
    expect(scene.effects).toEqual(sceneries.mill.effects);
  });

  it('stands a big monster wholly on the stage, and lands its coins clear of it', () => {
    const giant = { big: { width: 21, height: 17, frames: 2, front: 1 }, size: 4 };
    const at = foeAt(giant);
    expect(at.x + giant.big.width / 2 + (giant.big.width * giant.size) / 2).toBe(160);
    // Pushed twenty pixels nearer the heroes than its front would stand; a small one not at all.
    expect(foeShift(giant)).toBe(20);
    expect(foeShift({ ...giant, size: 2 })).toBe(0);
    expect(foeShift({})).toBe(0);
    const middle = foeMiddle(giant);
    for (const reach of [0, 30]) {
      const spots = spotsClearOf(giant, reach);
      expect(spots.length).toBeGreaterThanOrEqual(6);
      for (const spot of spots) {
        // Clear of it where it stands once it has run to the heroes, and, won over, never past
        // it among them, where a coin would fly over its head.
        const over = spot.y < slimeAt.y + 16;
        const under = over && spot.x + 15 > middle - 42 - reach && spot.x - 5 < middle + 42 - reach;
        expect(under).toBe(false);
        expect(over && reach > 0 && spot.x - 5 < middle + 42 - reach).toBe(false);
      }
    }
    expect(spotsClearOf({})).toEqual(coinSpots);
    // Clear of the flag planted where a beaten monster stood, too.
    const flag = flagBox(foeFocus({}));
    const apart = spotsClearOf({}, 0, [flag]);
    expect(apart.length).toBeLessThan(coinSpots.length);
    for (const spot of apart) {
      const clear =
        spot.x + 14 <= flag.x - 4 + 4 ||
        spot.x - 4 >= flag.x + flag.width ||
        spot.y - 4 >= flag.y + flag.height ||
        spot.y + 14 <= flag.y;
      expect(clear).toBe(true);
    }
    // Nearest where the monster stood first, on its ground, never on a pet's place.
    expect(Math.abs((coinSpots[0]?.y ?? 0) - slimeAt.y)).toBeLessThan(16);
    for (const pet of [companionsAt(heroAt).heels]) {
      for (const spot of coinSpots) {
        const on =
          spot.x - 4 < pet.x + 23 &&
          pet.x < spot.x + 14 &&
          spot.y - 4 < pet.y + 16 &&
          pet.y < spot.y + 14;
        expect(on).toBe(false);
      }
    }
  });

  it('stands the heroes’ friend the dog by the hero whose turn it is, as staged', () => {
    const copper = dogs.copper;
    const scene = clearing(
      { companions: { friend: { acts: [{ kind: 'cheer', at: 2 }] } } },
      { front: 'Knight', bench: [], friend: copper },
      { look: 'slime', bush: true },
    );
    expect(scene.figures.at(-1)).toMatchObject({
      sheet: copper.sheet,
      ...companionsAt(heroAt).friend,
      big: copper.big,
      facing: 'right',
      doing: 'standing',
      acts: [{ kind: 'cheer', at: 2 }],
      signAt: friendSign,
    });
    // Its balloon shows over its own head behind the hero, clear of the hero's face.
    const balloon = drawScene(
      clearing(
        { companions: { friend: { sign: { sheet: 'heart', at: 0 } } } },
        { front: 'Knight', bench: [], friend: copper },
        { look: 'slime', bush: true },
      ),
      0.1,
    ).find((draw) => draw.sheet === 'heart');
    const { friend } = companionsAt(heroAt);
    expect((balloon?.x ?? 0) + signSize.width).toBeLessThanOrEqual(heroAt.x);
    expect((balloon?.y ?? 0) + signSize.height).toBeLessThanOrEqual(friend.y);
  });

  it('stands only the pet of the player whose turn it is out, the others’ as they come out', () => {
    const party = {
      front: 'Knight',
      pet: 'hest',
      bench: [
        { id: 'mille', hero: 'Samurai', pet: 'hamster' },
        { id: 'far', hero: 'Monkey' },
        { id: 'mor', hero: 'Eskimo', pet: 'dino' },
      ],
    } as const;
    const slime = { look: 'slime', bush: true };
    const { heels } = companionsAt(heroAt);
    const row = benchPlaces(party.bench);
    const petsIn = (staging: Staging) =>
      clearing(staging, party, slime).figures.filter((one) => one.sheet.startsWith('pet-'));
    // While the sums come, the horse alone, at its player's hero's heels, stepping with them.
    const step = { acts: [{ kind: 'step', at: 1, from: { x: -20, y: 0 } }] } as const;
    expect(petsIn({ companions: { pet: step } })).toEqual([
      {
        ...petFigure('hest', heels, 'right'),
        shadow: shadowLook,
        ...step,
      },
    ]);
    // At a victory, every pet out, each waiting player's close by their own hero's side, their
    // tail tucked behind them, along the row from its left end; one with none left out.
    const cheer = { acts: [{ kind: 'cheer', at: 3 }] } as const;
    const seated: readonly { readonly pet?: Pet | undefined }[] = party.bench.map((one) => ({
      pet: 'pet' in one ? one.pet : undefined,
    }));
    const dance = danceRow(seated, row);
    const hamsterAt = dance[0]?.pet as { x: number; y: number };
    const dinoAt = dance[2]?.pet as { x: number; y: number };
    const out = { ...cheer, comesOut: 0, dancing: true } as const;
    const dancing = { pet: cheer, mille: out, far: out, mor: out };
    const where = ({ sheet, x, y }: { sheet: string; x: number; y: number }) => ({ sheet, x, y });
    const danced = petsIn({ companions: dancing });
    expect(danced.map(where)).toEqual(
      [
        petFigure('hest', heels, 'right'),
        petFigure('hamster', hamsterAt, 'right'),
        petFigure('dino', dinoAt, 'right'),
      ].map(where),
    );
    for (const pet of danced) expect(pet.acts?.at(-1)).toEqual({ kind: 'cheer', at: 3 });
    // Beside its hero, a pixel further back, so it is drawn behind them, its face out past them.
    const heroOf = (index: number) => dance[index]?.hero as { x: number; y: number };
    expect(hamsterAt).toEqual({ x: heroOf(0).x + danceRow.aside, y: waitingRow.y - 1 });
    expect(hamsterAt.x + petWidth('hamster')).toBeGreaterThan(heroOf(0).x + tile);
    // The row from its left end, the next hero along it a pixel past the pet before, the one
    // with none a row's gap past their own place, and none further than the row reaches.
    const order = [0, 1, 2].sort(
      (a, b) => (row[a] as { x: number }).x - (row[b] as { x: number }).x,
    );
    expect(heroOf(order[0] as number).x).toBe(waitingRow.x);
    for (const [before, after] of [
      [order[0], order[1]],
      [order[1], order[2]],
    ] as const) {
      const pet = seated[before as number]?.pet;
      const from = heroOf(before as number).x;
      expect(heroOf(after as number).x).toBe(
        Math.max(
          from + tile + waitingRow.gap,
          pet === undefined ? 0 : from + danceRow.aside + petWidth(pet) + 1,
        ),
      );
    }
    const pets = [party.pet, ...seated.map((one) => one.pet)];
    expect(dinoAt.x + petWidth('dino')).toBeLessThanOrEqual(danceReach(pets));
    expect(danceBand(pets)).toEqual({
      x: waitingRow.x,
      y: waitingRow.y - motionTokens.act.cheer.height,
      width: danceReach(pets) - waitingRow.x,
      height: tile + motionTokens.act.cheer.height,
    });
    // A pet not yet out leaves its hero where they stand.
    expect(danceRow(seated, row, () => false).map((one) => one.pet)).toEqual([
      undefined,
      undefined,
      undefined,
    ]);
    // Those waiting dance along the row, walking there from their place as the pets come.
    const moves = [0, 1, 2].find((index) => heroOf(index).x !== (row[index] as { x: number }).x);
    const mover = party.bench[moves as number] as { id: string; hero: string };
    const comesFor = (...ids: readonly string[]) =>
      Object.fromEntries(ids.map((id) => [id, { comesOut: 4, dancing: true, acts: cheer.acts }]));
    const walking = clearing(
      {
        bench: { [mover.id]: { acts: [...cheer.acts, { kind: 'cheer', at: 4.2 }] } },
        companions: comesFor('mille', 'far', 'mor'),
      },
      party,
      slime,
    ).figures.find((one) => one.sheet === mover.hero);
    expect(walking?.acts).toContainEqual(
      expect.objectContaining({ kind: 'go', at: 4, lasts: danceRow.walk }),
    );
    // Its hops before stay; those after wait until it is there, never on the way.
    expect(walking?.acts?.[0]).toEqual(cheer.acts[0]);
    expect(walking?.acts?.at(-1)).toMatchObject({ kind: 'cheer', at: 4 + danceRow.walk });
    // As the victory is opened again, already there.
    const there = clearing(
      {
        bench: { [mover.id]: {} },
        companions: { mille: { dancing: true }, far: { dancing: true }, mor: { dancing: true } },
      },
      party,
      slime,
    ).figures.find((one) => one.sheet === mover.hero);
    expect(there?.x).toBe(heroOf(moves as number).x);
    // One who stands where they dance stays there.
    const stays = clearing(
      { bench: { mille: cheer }, companions: comesFor('mille') },
      { ...party, bench: [party.bench[0]] },
      slime,
    ).figures.find((one) => one.sheet === 'Samurai');
    expect(stays?.acts).toEqual(cheer.acts);
    // Coming out, it fades into sight behind its hero, then steps out to their side.
    const coming = petsIn({
      companions: { mille: { comesOut: 4, dancing: true, acts: cheer.acts } },
    })[1];
    expect(coming?.appears).toEqual({ at: 4, seconds: handing.fade });
    const behind = drawScene(
      { ...clearing({ companions: { mille: { comesOut: 4, dancing: true } } }, party, slime) },
      4.05,
    ).find((draw) => draw.sheet === 'pet-hamster');
    const stepped = drawScene(
      clearing({ companions: { mille: { comesOut: 4, dancing: true } } }, party, slime),
      6,
    ).find((draw) => draw.sheet === 'pet-hamster');
    expect(behind?.x).toBeLessThan(stepped?.x ?? 0);
    const alone = danceRow(seated, row, (index) => index === 0)[0];
    expect(stepped?.x).toBe(alone?.pet?.x);
    // With no pet along, the one whose turn it is stands alone.
    expect(petsIn({}).map((one) => one.sheet)).toEqual(['pet-hest']);
    expect(
      clearing({}, { ...party, pet: undefined }, slime).figures.some((one) =>
        one.sheet.startsWith('pet-'),
      ),
    ).toBe(false);
  });
});

describe('the fight’s camera', () => {
  const alone = { bench: [] } as const;
  const slime = { big: undefined, size: undefined };
  /** What a view shows of the stage, under the plates at its top. */
  const shown = (view: { x: number; y: number; zoom: number }) => ({
    left: view.x - 80 / view.zoom,
    right: view.x + 80 / view.zoom,
    top: view.y - 72 / view.zoom + framing.plates / view.zoom,
    bottom: view.y + 72 / view.zoom,
  });
  const inView = (view: ReturnType<typeof fightView>, boxes: readonly Box[]) => {
    const area = shown(view);
    for (const box of boxes) {
      expect(box.x).toBeGreaterThanOrEqual(area.left - 1e-9);
      expect(box.x + box.width).toBeLessThanOrEqual(area.right + 1e-9);
      expect(box.y).toBeGreaterThanOrEqual(area.top - 1e-9);
      expect(box.y + box.height).toBeLessThanOrEqual(area.bottom + 1e-9);
    }
  };

  it('frames the duel close, everyone in it under the plates, for every boss and party', () => {
    // A child alone against a slime: drawn half again as large, at least.
    const close = fightView(slime, alone);
    expect(close.zoom).toBeGreaterThanOrEqual(framing.least);
    expect(close.zoom).toBeLessThanOrEqual(framing.most);
    inView(close, castBoxes(slime, alone));
    // Alone, no one waits behind, so the camera keeps no room for them; the slime's swell on
    // either side is kept where there is room, and what it shows for a sum: the "!" over its
    // head and the berry beside it.
    expect(castBoxes(slime, alone)).toHaveLength(8);
    expect(castBoxes(slime, alone).filter((box) => box.spare)).toHaveLength(2);
    // Four players with pets and the friend dog against every boss, its berry bush and ward:
    // the whole monster kept in view, however big, a big one standing further in so the
    // heroes stay large: half again as large against all but the biggest dogs, and never
    // under 1.3 times, the gold dog's party keeping the tinderbox at the lanterns' row's end.
    const party = {
      bench: [
        { id: 'a', hero: 'Monkey', pet: 'hamster' },
        { id: 'b', hero: 'Samurai' },
        { id: 'c', hero: 'Eskimo' },
      ],
      pet: 'hest',
      friend: dogs.copper,
    } as const;
    for (const boss of [giantSlime, copperDog, silverDog, goldDog, monsters.slime]) {
      const drawn = { big: boss.big, size: boss.size, bush: boss.plan.bush };
      const keep = wards[boss.ward ?? 'shield'].keep ?? [];
      for (const one of [alone, party]) {
        const foe = { ...drawn, inward: inwardFor(drawn, one, keep) };
        const view = fightView(foe, one, keep);
        expect(view.zoom).toBeGreaterThanOrEqual(
          (boss.size ?? 1) >= 3 ? 1.3 : framing.least - 0.01,
        );
        const boxes = [...castBoxes(foe, one), ...keep];
        inView(
          view,
          boxes.filter((box) => box.spare !== true),
        );
        // A big monster swelling up grows towards the heroes, so its back never runs past the
        // frame's edge, though a moment's swell may rise under the plates with four players.
        for (const box of boxes.filter((spare) => spare.spare === true)) {
          expect(box.x + box.width).toBeLessThanOrEqual(shown(view).right + 1e-9);
          expect(box.x).toBeGreaterThanOrEqual(shown(view).left - 1e-9);
        }
        // The monster's whole body is in it, from its front to its back.
        expect(foeBack(foe)).toBeLessThanOrEqual(shown(view).right + 1e-9);
      }
    }
    // The berry bush is in it whenever the monster has one.
    expect(castBoxes({ ...slime, bush: true }, alone)).toContainEqual(bushBox);
    // The bush stands beside the slime and behind it, never over it, so it is never taken for
    // the monster or for something the slime wears.
    expect(bushBox.x + bushBox.width).toBeLessThan(slimeAt.x + tile / 2);
    expect(bushBox.y + bushBox.height).toBeLessThan(slimeAt.y + tile / 2);
    expect(castBoxes(slime, alone)).not.toContainEqual(bushBox);
    // What a ward keeps in view, too.
    const corner = { x: 130, y: 110, width: 28, height: 30 };
    inView(fightView(slime, alone, [corner]), [corner]);
  });

  it('leaves out a big monster’s back rather than draw the heroes small, framed from their side', () => {
    const hero = { x: 20, y: 60, width: 16, height: 16 };
    const back = { x: 40, y: 40, width: 120, height: 40, spare: true };
    const view = framed([hero, back]);
    expect(view.zoom).toBe(framing.least);
    expect(view.x - 80 / view.zoom).toBeCloseTo(hero.x - framing.margin);
    // With room for all, all is kept.
    expect(framed([hero, { ...back, width: 40 }]).zoom).toBeGreaterThan(framing.least);
    // A big monster's sign shows over its back, away from the heroes waiting in their row, the
    // slime's over its head.
    expect(signBeside({})).toBeUndefined();
    expect(signBeside({ big: { width: 18, height: 16, frames: 2, front: 0 } })).toBeUndefined();
    const beside = signBeside({ big: silverDog.big, size: silverDog.size });
    const at = foeAt({ big: silverDog.big, size: silverDog.size });
    const sign = {
      x: at.x + (beside?.x ?? 0),
      y: at.y + (beside?.y ?? 0),
      width: signSize.width,
      height: signSize.height,
    };
    expect(sign.x).toBeGreaterThanOrEqual(foeFront({ big: silverDog.big, size: silverDog.size }));
    for (const seat of lineAt(3)) {
      expect(sign.x >= seat.x + tile || sign.y >= seat.y + tile).toBe(true);
    }
    const scene = clearing(
      {},
      { front: 'Knight', bench: [] },
      { look: 'silverDog', bush: false, big: silverDog.big, size: silverDog.size },
    );
    expect(scene.figures.find((one) => one.sheet === 'silverDog')?.signAt).toEqual(beside);
  });

  it('pulls back at a victory just enough for the dance, the flag and the coins', () => {
    const party = {
      bench: [
        { id: 'a', hero: 'Monkey', pet: 'hamster' },
        { id: 'b', hero: 'Samurai', pet: 'panda' },
        { id: 'c', hero: 'Eskimo', pet: 'dino' },
      ],
      pet: 'hest',
      friend: dogs.copper,
    } as const;
    const flag = foeFocus(slime);
    const spots = spotsClearOf(slime, 0, [flagBox(flag)]).slice(0, 4);
    const won = victoryView(slime, party, spots, flag);
    expect(won.zoom).toBeLessThan(fightView(slime, party).zoom);
    // It pulls back slowly enough to be followed, never in a jump.
    expect(motionTokens.fightCamera.seconds).toBeGreaterThanOrEqual(1.2);
    // With the sky kept over the heroes for the fireworks and the row of those waiting at the
    // stage's foot, a party of four is still drawn three quarters as large as at a sum.
    expect(won.zoom).toBeGreaterThanOrEqual(fightView(slime, party).zoom * 0.75);
    const { y: sky } = viewCorner(forest, won);
    expect(sky).toBeLessThanOrEqual(heroAt.y - skyBursts.room);
    const row = benchPlaces(party.bench);
    inView(won, [
      flagBox(flag),
      { ...companionsAt(heroAt).heels, width: 23, height: 16 },
      ...danceRow(party.bench, row).map((one) => ({
        ...(one.pet as { x: number; y: number }),
        width: 23,
        height: 16,
      })),
      ...spots.map((spot) => ({ x: spot.x - 5, y: spot.y - 5, width: 20, height: 20 })),
    ]);
    // The first time a child picks up coins, the hand under the first one is kept in view.
    const one = spots.slice(0, 1);
    const hand = { x: (one[0] as { x: number }).x, y: (one[0] as { y: number }).y };
    const handed = victoryView(slime, alone, one, flag, 1, true);
    inView(handed, [{ ...hand, width: 1, height: coinHand.room }]);
    expect(shown(victoryView(slime, alone, one, flag)).bottom).toBeLessThan(hand.y + coinHand.room);
    // Alone and with no pet, the camera keeps only the one pet's place it needs: none.
    expect(victoryView(slime, alone, spots, flag).zoom).toBeGreaterThanOrEqual(won.zoom);
    // The flag stands clear under every player's purse, which lie over the stage's corner.
    for (const purses of [1, 2, 3, 4]) {
      const view = victoryView(slime, party, spots, flag, purses);
      const top = (flagBox(flag).y - viewCorner(forest, view).y) * view.zoom;
      expect(top).toBeGreaterThanOrEqual(purseTop(purses - 1) + purseHeight);
    }
    // Its fireworks burst large in its sky, one after another, never over the hearts or a
    // purse: each burst's top under the plates and every player's purse, and wholly in view.
    const area = shown(won);
    // Four purses, and far off behind the friend dog dancing high behind the hero, so it is
    // drawn in front of them, never under them.
    const { friend } = companionsAt(heroAt);
    for (const purses of [1, 4]) {
      const purse = (purseTop(purses - 1) + purseHeight) / won.zoom;
      for (const burst of fireworks(5, 12, 2.4, won)) {
        expect(burst.foot).toBe(burst.y + burst.height);
        expect(burst.foot).toBeLessThan(friend.y + tile);
        const size = burst.size ?? 1;
        const top = burst.y - burst.height * (size - 1);
        const left = burst.x - (burst.width * (size - 1)) / 2;
        expect(size).toBe(skyBursts.size);
        expect(top).toBeGreaterThanOrEqual(area.top);
        // Left of the purses at the right, or under them all, never over one.
        const right = left + (burst.width * size) / 2 > area.left + (area.right - area.left) / 2;
        expect(
          left + burst.width * size <= area.left + purseX / won.zoom + 1e-9 ||
            top >= viewCorner(forest, won).y + purse,
        ).toBe(true);
        expect(left).toBeGreaterThanOrEqual(area.left - 1e-9);
        expect(left + burst.width * size).toBeLessThanOrEqual(area.right + 1e-9);
        // Its middle in the sky, in the view's top half, unless four purses push it lower.
        if (!right || purses === 1) {
          expect(top + (burst.height * size) / 2).toBeLessThan(
            area.top + (area.bottom - area.top) / 2,
          );
          // High over the heroes' heads and their balloons, never at their height.
          expect(top + burst.height * size).toBeLessThanOrEqual(heroAt.y - signSize.height);
        }
      }
    }
    // Our own rockets rising and bursting in red, green and blue, so they read as fireworks,
    // never white blobs, and never in gold, which is coins.
    expect(fireworks(5, 12, 2.4).map((burst) => burst.sheet)).toEqual([
      'fireworkRed',
      'fireworkGreen',
      'fireworkBlue',
    ]);
    // Without a view, over the trees at their own size, as Gnister's rocket bursts.
    expect(fireworks(5, 12, 2.4).every((burst) => burst.size === undefined)).toBe(true);
  });

  it('leaves out what of the place stands under the plates and the purses', () => {
    const view = { x: 80, y: 72, zoom: 2 };
    const band = underPlates(view);
    expect(band).toEqual({ x: 40, y: 36, width: 80, height: framing.plates / 2 });
    const [plates, purses] = underVictoryPlates(view, 2);
    expect(plates).toEqual(band);
    expect(purses).toEqual({
      x: 120 - purseReach / 2,
      y: 36,
      width: purseReach / 2,
      height: (purseTop(1) + purseHeight) / 2,
    });
    const everything = { x: 0, y: 0, width: 160, height: 144 };
    const kept = (clear: readonly { x: number; y: number; width: number; height: number }[]) =>
      clearing(
        {},
        { front: 'Knight', bench: [] },
        { look: 'slime', bush: false },
        2,
        'clearing',
        clear,
      ).things.filter((one) => one.opacity === backdrop.opacity);
    expect(kept([]).length).toBeGreaterThan(0);
    expect(kept([everything])).toHaveLength(0);
  });

  it('brings a pet out from behind its hero, whatever else it is told', () => {
    const scene = clearing(
      {
        companions: {
          pet: {},
          b: { comesOut: 1, dancing: true, acts: [{ kind: 'cheer', at: 3 }] },
        },
      },
      { front: 'Knight', pet: 'hest', bench: [{ id: 'b', hero: 'Samurai', pet: 'panda' }] },
      { look: 'slime', bush: false },
    );
    const out = scene.figures.filter((one) => one.appears !== undefined);
    expect(out).toHaveLength(1);
    expect(out[0]?.acts?.at(-1)).toEqual({ kind: 'cheer', at: 3 });
    // It fades into sight and walks to its place, never a step of no length.
    for (const pet of out) {
      expect(pet.appears?.at).toBe(1);
      const walks = (pet.acts ?? []).filter((act) => act.kind === 'go');
      expect(walks.length).toBeGreaterThan(0);
      for (const walk of walks) expect(walk.lasts).toBeGreaterThan(0);
    }
  });

  it('keeps the hero in view as they step back from a blow out of the ground', () => {
    const [hero] = castBoxes(slime, alone);
    expect(hero?.x).toBe(heroAt.x - reach.clear);
  });

  it('leaves out what stands where the actors act, fades the rest, and shadows each figure', () => {
    const scene = clearing(
      {},
      { front: 'Knight', bench: [] },
      { look: 'slime', bush: false },
      1,
      'meadow',
    );
    const cast = castBoxes(slime, alone);
    for (const thing of scene.things) {
      expect(thing.opacity).toBe(backdrop.opacity);
      const box = { x: thing.x, y: thing.y, width: thing.cut.width, height: thing.cut.height };
      expect(
        cast.some(
          (one) =>
            one.x < box.x + box.width &&
            box.x < one.x + one.width &&
            one.y < box.y + box.height &&
            box.y < one.y + one.height,
        ),
      ).toBe(false);
    }
    // The one whose turn it is stands on the ring that says so, every other on a shadow.
    const [front, ...rest] = scene.figures.filter((figure) => figure.sheet === 'Knight');
    expect(front?.shadow).toBe(turnRing.attack);
    expect(rest).toEqual([]);
    expect(
      scene.figures
        .filter((figure) => figure !== front)
        .every((figure) => figure.shadow === shadowLook),
    ).toBe(true);
  });
});

describe('what lands where it happens', () => {
  it('bursts a star where a stroke lands, its middle where it is told', () => {
    expect(impactAt(2, 100, 80)).toMatchObject({ sheet: 'impact', x: 88, y: 68, at: 2 });
  });

  it('runs what comes up out of the ground along it from the monster to the hero first', () => {
    const eruption = { sheet: 'spikes', width: 16, height: 16, frames: 4, x: 40, y: 80, at: 3 };
    const wave = groundWave(eruption, 2, 100);
    expect(wave).toMatchObject({ sheet: 'spikes', frames: 1, x: 92, at: 2, lasts: 1 });
    // It ends where the eruption comes up, as it does.
    expect(wave.x + (wave.arc?.dx ?? 0)).toBe(eruption.x);
    expect(wave.arc?.seconds).toBe(1);
  });

  it('flicks a small pebble that lands on the top of the head and bounces off beside the hero', () => {
    const [flying, bouncing] = pebbleFlick(5);
    // Small, and slow enough to follow, landing on the head as the half heart is lost.
    expect(flying).toMatchObject({ sheet: 'stone', width: flicking.size, at: 5 - flicking.flight });
    // Drawn twice its size, round, so it is seen hitting the head.
    expect(bouncing?.size).toBe(2);
    // A splash of slime lets the hero show through it, never hiding them wholly.
    expect(slimeSplash(1).opacity).toBeLessThanOrEqual(0.7);
    expect((flying?.at ?? 0) + (flying?.lasts ?? 0)).toBeCloseTo(5);
    const head = {
      x: (flying?.x ?? 0) + (flying?.arc?.dx ?? 0),
      y: (flying?.y ?? 0) + (flying?.arc?.dy ?? 0),
    };
    expect(head.x).toBeGreaterThanOrEqual(heroAt.x);
    expect(head.x + flicking.size).toBeLessThanOrEqual(heroAt.x + 16);
    // Drawn twice its size, so it is seen flying and hitting, about its foot on the head.
    expect(flicking.size * flicking.scale).toBeGreaterThanOrEqual(12);
    expect(flying?.size).toBe(flicking.scale);
    // Its foot on the top of the head, never over the face.
    expect(head.y + flicking.size).toBeLessThanOrEqual(heroAt.y + 2);
    // Then it bounces off onto the ground in front of the hero, clear of them, the friend dog
    // behind them and their pet at their heels.
    expect(bouncing).toMatchObject({ ...head, at: 5 });
    expect((bouncing?.x ?? 0) + (bouncing?.arc?.dx ?? 0)).toBeGreaterThanOrEqual(heroAt.x + 16);
  });

  it('keeps three heroes waiting apart, a coin and a thorn large, and a dodge a shield', () => {
    const [left, mid, right] = lineAt(3) as readonly { x: number; y: number }[];
    expect((mid?.x ?? 0) - ((left?.x ?? 0) + 16)).toBeGreaterThanOrEqual(waitingRow.gap);
    expect((right?.x ?? 0) - ((mid?.x ?? 0) + 16)).toBeGreaterThanOrEqual(waitingRow.gap);
    // A coin lands twice its size, its middle where a coin's would be.
    const coin = coinDrop(0, { x: 104, y: 108 });
    expect(coin.size).toBe(2);
    expect(coin.x + (coin.arc?.dx ?? 0) - 5 + 10).toBe(104 + 5);
    expect(coin.y + (coin.arc?.dy ?? 0)).toBe(108 + 5);
    expect(coinDrop(0, { x: 104, y: 108 }, true).size).toBeUndefined();
    expect(thornShot(0, 30, 1).size).toBe(2);
    // A right defence flashes our own blue shield before the hero.
    expect(shieldUp(0)).toMatchObject({ sheet: 'wardShield', x: heroAt.x + 8 });
  });

  it('stands the mill wheel clear of the hero, the friend dog, the life bar and the row', () => {
    const wheel = { ...wheelAt, width: wheelLook.width, height: wheelLook.height };
    // Freed, the stick flies high and lands on the ground past the wheel, clear of every head.
    const flown = stickFree(3);
    expect(flown.x + (flown.arc?.dx ?? 0)).toBe(stickLands.x);
    expect(flown.y + (flown.arc?.dy ?? 0) + flown.height).toBe(slimeAt.y + 16);
    expect(stickLands.x).toBeGreaterThan(wheel.x + wheel.width);
    // In the duel's lane, over the dog's life bar and its ward's pieces under the dog's feet, and
    // over the row of those waiting as they hop, so it never stands among them.
    expect(wheel.y + wheel.height).toBeLessThanOrEqual(slimeAt.y + 16 + lifeBar.below);
    for (const waiting of [1, 2, 3]) {
      for (const seat of lineAt(waiting)) {
        expect(wheel.y + wheel.height).toBeLessThanOrEqual(seat.y - motionTokens.act.cheer.height);
      }
    }
    // The camera keeps the wheel and the water round it, its pool's far rim allowed to run on
    // past the view's foot, so it need not pull back for it.
    expect(wheelBox).toEqual({ ...wheelAt, width: wheelLook.width, height: wheelLook.height - 3 });
    expect(wheelLook.pool).toBe(3);
    const { friend } = companionsAt(heroAt);
    for (const one of [
      { ...heroAt, width: 16, height: 16 },
      { ...friend, width: dogs.copper.big.width, height: 16 },
    ]) {
      expect(
        one.x + one.width + 4 <= wheel.x ||
          wheel.x + wheel.width <= one.x ||
          one.y + one.height <= wheel.y ||
          wheel.y + wheel.height <= one.y,
      ).toBe(true);
    }
  });

  it('raises the hearts a hero loses or wins over every head, never over a face', () => {
    // Its foot at the top of the hero's head and of the monster charging at them, so it rises
    // over them all; just past the hero's head, on the monster's side, so it is theirs.
    expect(smartAt.y).toBeLessThanOrEqual(heroAt.y);
    expect(smartAt.y).toBeLessThanOrEqual(slimeAt.y);
    expect(smartAt.x).toBeGreaterThan(heroAt.x + tile);
    expect(smartAt.x - heroAt.x - tile).toBeLessThanOrEqual(tile / 2);
  });

  it('keeps room behind a monster for as far as it goes back, a big one less', () => {
    const { recoil } = motionTokens.act;
    expect(backsOff({})).toBe(Math.max(recoil.push, windUp.back));
    expect(backsOff({ big: giantSlime.big })).toBe(Math.max(recoil.big, windUp.big));
    expect(backsOff({ big: giantSlime.big })).toBeLessThan(backsOff({}));
  });

  it('has a spot for every coin of four players won over by the copper dog', () => {
    const four = {
      bench: [
        { id: 'a', hero: 'Monkey', pet: 'hamster' },
        { id: 'b', hero: 'Samurai' },
        { id: 'c', hero: 'Eskimo' },
      ],
      pet: 'hest',
      friend: dogs.copper,
    } as const;
    const drawn = { big: copperDog.big, size: copperDog.size };
    const inward = inwardFor(drawn, four);
    const figure = { ...drawn, inward };
    expect(spotsClearOf(figure, toHeroesOf(figure, inward)).length).toBeGreaterThanOrEqual(
      dropsOf(4, rewards.boss).length,
    );
    // Clear of those dancing with their pets, and none landing or flying under the purses.
    const pets = ['hamster', 'panda', undefined, 'dino'] as const;
    const reach = toHeroesOf(figure, inward);
    const spots = victorySpots(figure, true, reach, foeFocus(figure), [], pets);
    const drops = dropsOf(4, rewards.boss).length;
    const band = danceBand(pets);
    const purses = { x: 160 - purseReach, y: 0, width: purseReach, height: 4 + 3 * 14 + 12 };
    const button = (spot: { x: number; y: number }) => ({
      x: spot.x - 5,
      y: spot.y - 5,
      width: 20,
      height: 20,
    });
    const meets = (a: Box, b: Box) =>
      a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
    const flight = (spot: { x: number; y: number }) => ({
      ...button(spot),
      x: Math.min(spot.x, slimeAt.x + 3) - 5,
      width: Math.abs(spot.x - slimeAt.x - 3) + 20,
    });
    for (const spot of spots.slice(0, drops)) {
      expect(meets(button(spot), band)).toBe(false);
      expect(meets(flight(spot), purses)).toBe(false);
      // Never past the dog among the heroes, where they would fly over its head.
      expect(spot.y >= slimeAt.y + 16 || spot.x - 5 >= foeFocus(figure) - reach).toBe(true);
    }
    // Only where too few spots are clear, those under the purses, after all the others.
    expect(spots.length).toBe(spotsClearOf(figure, reach, [band]).length);
    expect(meets(flight(spots[spots.length - 1] as { x: number; y: number }), purses)).toBe(true);
    // A beaten monster's flag and a ward's keep are kept clear too.
    const beaten = victorySpots({}, false, 0, foeFocus({}), [], [undefined]);
    expect(beaten.some((spot) => meets(button(spot), flagBox(foeFocus({}))))).toBe(false);
  });

  it('springs a coin up and over to land below, and rises less to land higher', () => {
    const low = coinDrop(0, { x: 60, y: slimeAt.y + 30 });
    expect(low.arc?.height).toBe(coinArc.height);
    const level = coinDrop(0, { x: 60, y: slimeAt.y + 1 });
    expect(level.arc?.height).toBe(coinArc.height);
    const high = coinDrop(0, { x: 60, y: slimeAt.y - 6 });
    expect(high.arc?.height).toBe(coinArc.height - 7);
    expect(coinDrop(0, { x: 60, y: 20 }).arc?.height).toBe(coinArc.least);
  });

  it('stands a big monster no more than a few steps further in, and a small one where it is', () => {
    const party = { bench: [] } as const;
    const four = {
      bench: [
        { id: 'a', hero: 'Monkey', pet: 'hamster' },
        { id: 'b', hero: 'Samurai' },
        { id: 'c', hero: 'Eskimo' },
      ],
      pet: 'hest',
      friend: dogs.copper,
    } as const;
    expect(inwardFor({}, party)).toBe(0);
    // Only as far as it needs: the gold dog alone a little less than four players' need.
    const gold = { big: goldDog.big, size: goldDog.size };
    expect(inwardFor(gold, party)).toBeLessThan(framing.inward);
    expect(inwardFor(gold, four)).toBe(framing.inward);
    expect(inwardFor({ big: copperDog.big, size: copperDog.size }, party)).toBeLessThan(
      framing.inward,
    );
  });
});

describe('the turn passing', () => {
  const heroes = ['Knight', 'Samurai', 'NinjaGreen', 'Monkey'] as const;
  /** What a hero's picture covers in its frame: the frame less its empty edges. */
  const art = (draw: { x: number; y: number }) => ({
    x: draw.x + 2,
    y: draw.y + 1,
    width: tile - 4,
    height: tile - 1,
  });
  const meet = (a: Box, b: Box) =>
    Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x)) *
    Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y));

  it('shows what the monster does for the next sum once the heroes have changed places', () => {
    expect(afterHanding(10, false)).toBe(10);
    expect(afterHanding(10, true)).toBe(10 + handingSeconds);
    expect(handingStands).toBe(handing.clear + handing.back + handing.forth);
    expect(handingSeconds).toBe(handingStands + handing.shift + handing.down + handing.heel);
  });

  it('never walks one hero through another, however many play', () => {
    for (let players = 2; players <= 4; players++) {
      const seated = heroes.slice(0, players).map((_, index) => ({ id: `p${String(index)}` }));
      // The first's turn passes to the second, the rest waiting in their own places.
      const staging = handOver(seated, 0, 1, 0);
      const scene = clearing(
        staging,
        {
          front: heroes[1],
          pet: 'hamster',
          friend: dogs.copper,
          bench: seated.flatMap((one, seat) =>
            seat === 1 ? [] : [{ id: one.id, hero: heroes[seat] as Hero, seat }],
          ),
        },
        { look: 'slime', bush: true },
      );
      const sheets = new Set<string>(heroes);
      const whole = handingSeconds;
      for (let step = 0; step <= 40; step++) {
        const seconds = (step / 40) * (whole + 0.1);
        const drawn = drawScene(scene, seconds).filter((draw) => sheets.has(draw.sheet));
        expect(drawn).toHaveLength(players);
        drawn.forEach((one, index) => {
          for (const other of drawn.slice(index + 1)) {
            // At most brushing past a corner, never through another.
            expect(
              meet(art(one), art(other)),
              `${String(players)} at ${String(seconds)}`,
            ).toBeLessThanOrEqual(tile / 2);
          }
        });
      }
      // In the end each stands in their place: the one whose turn it is in front, the rest each
      // in their place in the row, the one whose turn it was at its far end.
      const end = drawScene(scene, whole + 1).filter((draw) => sheets.has(draw.sheet));
      const front = end.find((draw) => draw.sheet === heroes[1]);
      expect(front?.x).toBe(heroAt.x);
      expect(front?.y).toBeGreaterThanOrEqual(heroAt.y - 1);
      const waiting = seated.flatMap((one, seat) => (seat === 1 ? [] : [{ ...one, seat }]));
      const places = benchPlaces(waiting);
      waiting.forEach((one, index) => {
        const place = places[index] as { x: number; y: number };
        const drawnThere = end.find((draw) => draw.sheet === heroes[one.seat]);
        expect(drawnThere?.x).toBe(place.x);
        expect(drawnThere?.y).toBeGreaterThanOrEqual(place.y - 1);
      });
      // The one who just played at the far end, the next after the new one nearest.
      expect(places[0]).toEqual(lineAt(players - 1)[0]);
    }
  });
});
