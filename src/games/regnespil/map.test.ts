import { describe, expect, it } from 'vitest';
import { drawScene, viewAt, wholeStage, type Draw, type Thing } from '../../lib/scene/scene';
import type { Hero } from './heroes';
import { motionTokens } from '../../ui/motion';
import { petHeight, petWidth, type Pet } from './pets';
import { isPeaceful, isTough, startJourney, walkTo, type Journey, type Step } from './journey';
import { chapters, copperChapter } from './chapters';
import { mapRows, natureCuts } from './tiles';
import { forestMap } from './forest';
import { monsters } from './monsters';
import { dogs } from './companions';
import { filmSheets } from './film';
import { turnRing } from './clearing';
import { games } from '../../lib/games';
import {
  emptied,
  heroesAt,
  mapScene,
  mapSheets,
  mapShadow,
  markOver,
  meetingCamera,
  meetingAt,
  meetingBox,
  bodyOf,
  crystalBalloon,
  crystalMarkAt,
  type Box,
  leaderAt,
  teamAt,
  meetingTeam,
  partyFile,
  bandMost,
  roads,
  walkSeconds,
  walking,
  type Walk,
} from './map';

const onRoad: Journey = { ...startJourney(1), done: ['hund'], scene: 'map' };
const atFork: Journey = { ...onRoad, at: 'eng', done: ['hund', 'eng'] };
const byFire: Journey = {
  ...onRoad,
  at: 'bål',
  done: ['hund', 'eng', 'blomster', 'dam', 'bål'],
};
const steps = copperChapter.steps;

describe('the map', () => {
  it('draws the forest from its own sheets, each monster where it lives, the heroes and their dog', () => {
    const scene = mapScene(onRoad, ['Knight', 'Monkey', 'Samurai']);
    expect(scene.rows).toBe(mapRows);
    expect(scene.ground).toHaveLength(mapRows);
    for (const draw of drawScene(scene, 3)) expect(mapSheets).toHaveProperty(draw.sheet);
    const sheets = scene.figures.map((figure) => figure.sheet);
    // Slimes and the giant slime, its fight's own picture; snakes in the meadow, a frog by the
    // pond, the wild boar down the detour, bigger, a mushroom in the thicket, and the pedlar.
    expect(sheets.filter((sheet) => sheet === 'slime')).toHaveLength(2);
    expect(sheets.filter((sheet) => sheet === monsters.giantSlime.look.calm)).toHaveLength(1);
    expect(sheets.filter((sheet) => sheet === 'snake')).toHaveLength(2);
    expect(scene.figures.find((figure) => figure.sheet === 'boar')).toMatchObject({ size: 2 });
    for (const one of ['frog', 'mushroom', 'pedlar']) expect(sheets).toContain(one);
    expect(sheets.slice(-4)).toEqual(['dog', 'Knight', 'Monkey', 'Samurai']);
    // At the map's foot, the leader raised just enough for the pet at their feet to stand on
    // the map, 35 pixels under the top of their place with the tallest pet.
    const lead = { x: heroesAt(steps.hund ?? { x: 0, y: 0 }).x, y: mapRows * 16 - 35 };
    expect(heroesAt(steps.hund ?? { x: 0, y: 0 }).y).toBeGreaterThan(lead.y);
    expect(scene.figures.at(-3)).toMatchObject(lead);
    // A little band behind the leader, so none hides another; here, with no room below, the
    // two behind going up: a step behind and a row higher, and a step behind and three.
    expect(scene.figures.at(-2)).toMatchObject({ x: lead.x - 19, y: lead.y - 20 });
    expect(scene.figures.at(-1)).toMatchObject({ x: lead.x - 19, y: lead.y - 60 });
    // The copper dog's chest stands open and faded where it was won over; a shut chest waits
    // up ahead.
    const chests = scene.things.filter((thing) => thing.sheet === 'chest');
    expect(chests.map((thing) => thing.cut.x)).toEqual([16, 0]);
    expect(chests.map((thing) => thing.opacity)).toEqual([emptied.opacity, undefined]);
    // A campfire burns by the pond: logs, never a cross, with flames over them.
    expect(scene.things.find((thing) => thing.sheet === 'logs')?.cut.x).toBe(0);
    expect(scene.effects?.filter((effect) => effect.sheet === 'fire')).toHaveLength(2);
  });

  it('draws the cave with the mill wheel at the top, and its monsters where they live', () => {
    const cave: Journey = { ...startJourney(1, 2, 1), done: ['gang'], scene: 'map' };
    const scene = mapScene(cave, ['Knight']);
    for (const draw of drawScene(scene, 3)) expect(mapSheets).toHaveProperty(draw.sheet);
    expect(scene.effects?.some((effect) => effect.sheet === 'mill')).toBe(true);
    const sheets = scene.figures.map((figure) => figure.sheet);
    for (const one of ['mole', 'snail', 'troll', 'spider', 'silverDog']) {
      expect(sheets).toContain(one);
    }
  });

  it('flies a flag where a monster was beaten, opens a chest once it was, and puts the fire out', () => {
    const scene = mapScene({ ...byFire, done: [...byFire.done, 'krat', 'kiste'], at: 'kiste' }, [
      'Knight',
    ]);
    expect(scene.effects?.filter((effect) => effect.sheet === 'flag')).toHaveLength(4);
    expect(
      scene.things.filter((thing) => thing.sheet === 'chest').every((thing) => thing.cut.x === 16),
    ).toBe(true);
    expect(scene.effects?.some((effect) => effect.sheet === 'fire')).toBe(false);
  });

  it('walks the heroes and the dog from their step to the next, as long as the way is', () => {
    const from = steps.eng ?? { x: 0, y: 0 };
    const to = steps.blomster as Step;
    // To a monster, the leader walks to where they meet it, beside it.
    const lead = leaderAt(to);
    const lasts = walkSeconds(heroesAt(from), lead);
    expect(lasts).toBeCloseTo(
      Math.hypot(lead.x - heroesAt(from).x, lead.y - heroesAt(from).y) / walking.speed,
    );
    expect(walkSeconds({ x: 0, y: 0 }, { x: 1, y: 0 })).toBe(walking.least);
    const scene = mapScene(atFork, ['Knight'], { to: 'blomster', at: 5, lasts });
    expect(scene.figures.at(-1)).toMatchObject({
      ...lead,
      acts: [{ kind: 'step', lasts }],
    });
    expect(drawScene(scene, 5).find((draw) => draw.sheet === 'Knight')).toMatchObject(
      heroesAt(from),
    );
  });

  it('meets the monster where the heroes walked, close: it hops up cross, they turn and brace, twice', () => {
    const walk = { to: 'blomster', at: 5, lasts: 1 };
    const quiet = mapScene(atFork, ['Knight', 'Monkey'], walk);
    expect(quiet.figures.filter((figure) => figure.signs !== undefined)).toEqual([]);
    expect(quiet.camera).toBeUndefined();
    const scene = mapScene(atFork, ['Knight', 'Monkey'], walk, undefined, [], { at: 7 });
    const signed = scene.figures.filter((figure) => figure.signs !== undefined);
    const tenths = (at = 0) => Math.round(at * 10) / 10;
    expect(
      signed.map((figure) => [
        figure.sheet,
        figure.facing,
        figure.signs?.map((sign) => [sign.sheet, tenths(sign.at)]),
        figure.acts?.filter((act) => act.kind === 'cheer').map((act) => tenths(act.at)),
      ]),
    ).toEqual([
      [
        'slime',
        'left',
        [
          ['angry', 7],
          ['angry', 8.2],
        ],
        [7, 8.2],
      ],
      [
        'Knight',
        'right',
        [
          ['alert', 7.3],
          ['alert', 8.5],
        ],
        [7.3, 8.5],
      ],
    ]);
    // One "!" for the party, over the leader; the one behind only hops with them.
    const monkey = scene.figures.find((figure) => figure.sheet === 'Monkey');
    expect(monkey?.signs).toBeUndefined();
    // The leader, who fights first, stands on the fight's ring of whose turn it is, so they
    // stand out from the band; the others on their shadows.
    expect(scene.figures.find((figure) => figure.sheet === 'Knight')?.shadow).toBe(turnRing.attack);
    expect(monkey?.shadow).toBe(mapShadow);
    // The whole team braces at once, as one.
    expect(
      monkey?.acts?.filter((act) => act.kind === 'cheer').map((act) => tenths(act.at)),
    ).toEqual([7.3, 8.5]);
    // The camera closes in from the whole map, twice enlarged on the box round the party and
    // the monster, in the middle of the map, or as near as the map's foot lets it be.
    const step = steps.blomster as Step;
    const box = meetingBox(
      step as Extract<Step, { foe: unknown }>,
      meetingAt(step as Extract<Step, { foe: unknown }>, 2),
    );
    expect(viewAt(scene, 7)).toEqual(wholeStage(scene));
    const close = viewAt(scene, 7 + motionTokens.meet.closing);
    expect(close.zoom).toBe(motionTokens.meet.zoom);
    expect(close.x).toBeCloseTo(box.x + box.width / 2);
    const height = mapRows * 16;
    expect(close.y).toBeCloseTo(
      Math.min(box.y + box.height / 2, height - height / (2 * close.zoom)),
    );
    expect(box.y + box.height / 2).toBeGreaterThan(height - height / (2 * close.zoom));
  });

  it('frames all four heroes, their pets, the dog and the monster in what is in sight', () => {
    const walk = { to: 'blomster', at: 5, lasts: 1 };
    const party = ['Knight', 'Monkey', 'Samurai', 'NinjaRed'] as const;
    const pets: readonly Pet[] = ['hamster', 'dino', 'panda', 'hest'];
    const step = steps.blomster as Step;
    const formation = meetingAt(step as Extract<Step, { foe: unknown }>, 4, pets);
    const box = meetingBox(step as Extract<Step, { foe: unknown }>, formation);
    // Every one of them within the box: the dog at the foot, the "!" at the top.
    const scene = mapScene(atFork, [...party], walk, undefined, pets, { at: 7 });
    for (const figure of scene.figures.slice(-9)) {
      expect(figure.x).toBeGreaterThanOrEqual(box.x);
      expect(figure.y + (figure.big?.height ?? 16)).toBeLessThanOrEqual(box.y + box.height);
    }
    expect(box.y).toBeLessThanOrEqual((formation.heroes[0]?.y ?? 0) - 17);
    // A low window on the map, scrolled so the party is at its foot, on a phone of three of
    // its pixels to the map's: the party drawn whole in it, at whole pixels of the phone.
    const sight = { top: box.y - 20, height: 120, pixel: 3 };
    const seen = mapScene(atFork, [...party], walk, undefined, pets, { at: 7, sight });
    const view = viewAt(seen, 7 + motionTokens.meet.closing);
    expect(view.zoom).toBeLessThan(motionTokens.meet.zoom);
    expect((view.zoom * sight.pixel) % 1).toBeCloseTo(0);
    const width = 160;
    const height = mapRows * 16;
    // Where a point of the map is drawn on the map's canvas, before it is scrolled.
    const drawn = (y: number) => (y - view.y) * view.zoom + height / 2;
    expect(drawn(box.y)).toBeGreaterThanOrEqual(sight.top);
    expect(drawn(box.y + box.height)).toBeLessThanOrEqual(sight.top + sight.height);
    const across = (x: number) => (x - view.x) * view.zoom + width / 2;
    expect(across(box.x)).toBeGreaterThanOrEqual(0);
    expect(across(box.x + box.width)).toBeLessThanOrEqual(width);
    // In the middle of what is in sight, as nothing past the map's edge would come into it.
    expect((drawn(box.y) + drawn(box.y + box.height)) / 2).toBeCloseTo(
      sight.top + sight.height / 2,
    );
  });

  it('shows each monster on the map as its fight does, turned to where the heroes meet it', () => {
    const looks = new Set(
      Object.values(monsters).flatMap((monster) => [monster.look.calm, monster.look.enraged]),
    );
    for (const [chapter, foe] of [
      [1, 'slime'],
      [2, 'snail'],
      [3, 'mouse'],
    ] as const) {
      const journey: Journey = { ...startJourney(1, chapter, chapter - 1), scene: 'map' };
      const waiting = mapScene(journey, ['Knight'])
        .figures.slice(0, -2)
        .filter((figure) => looks.has(figure.sheet));
      // The snail with its face, the mouse the rat its fight shows, never a blob seen from above.
      const monster = monsters[foe];
      expect(waiting.find((figure) => figure.sheet === monster.look.calm)).toMatchObject(
        monster.big ? { big: monster.big } : {},
      );
      for (const figure of waiting) expect(['left', 'right']).toContain(figure.facing);
    }
    // Met, a small one puffs up as it hops up cross, as large beside the heroes as its fight
    // draws it, so the mouse met is the mouse fought; one as large as its fight draws it stays.
    const deep = chapters[2] as (typeof chapters)[number];
    const first: Journey = { ...startJourney(1, 3, 2), scene: 'map' };
    const [mouseAt] = Object.entries(deep.steps).find(
      ([, step]) => 'foe' in step && step.foe === 'mouse',
    ) as [string, Step];
    const met = mapScene(first, ['Knight'], { to: mouseAt, at: 0, lasts: 1 }, deep, [], {
      at: 1,
    }).figures.find((figure) => figure.sheet === monsters.mouse.look.calm && figure.grows);
    expect(met?.grows).toEqual({ at: 1, size: monsters.mouse.size });
    const slime = mapScene(atFork, ['Knight'], { to: 'blomster', at: 0, lasts: 1 }, undefined, [], {
      at: 1,
    }).figures.find((figure) => figure.sheet === 'slime' && figure.signs !== undefined);
    expect(slime?.grows).toBeUndefined();
    // Its cross sign just over its head, centred over it, and hopping with it, so it stays
    // plainly its own, never floating apart from it, nor sitting on its head.
    expect(slime?.signAt).toEqual({ x: 0, y: -17 });
    expect(slime?.signHops).toBe(true);
    const meeting = mapScene(
      atFork,
      ['Knight'],
      { to: 'blomster', at: 0, lasts: 1 },
      undefined,
      [],
      {
        at: 1,
      },
    );
    const gap = (seconds: number) => {
      const drawn = drawScene(meeting, seconds);
      const body = drawn.find((draw) => draw.sheet === 'slime');
      const sign = drawn.find((draw) => draw.sheet === 'angry');
      return (body?.y ?? 0) - (sign?.y ?? 0);
    };
    expect(gap(1 + motionTokens.act.cheer.seconds / 2)).toBe(17);
    expect(gap(1.01)).toBe(17);
  });

  it('gives the monster met clear room, the heroes in a band behind, none cut off and no sign on another', () => {
    const pets: readonly Pet[] = ['æsel', 'hest', 'dino', 'panda'];
    const touching = (a: Box, b: Box) =>
      a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
    const wrong: string[] = [];
    for (const chapter of chapters) {
      for (const [id, step] of Object.entries(chapter.steps)) {
        // A chapter's first monster is met in its film, never walked to on the map.
        if (isPeaceful(step) || step.kind === 'unknown' || id === chapter.first) continue;
        const body = bodyOf(step);
        const party = meetingAt(step, 4, pets);
        const lead = party.heroes[0] as { x: number; y: number };
        const left = lead.x < body.x;
        const gap = left ? body.x - (lead.x + 16) : lead.x - (body.x + body.width);
        if (gap < 4) wrong.push(`${chapter.id} ${id}: the leader is ${String(gap)} from it`);
        // A band behind the leader, away from the monster, and no hero on another, nor a pet
        // or the dog on any hero.
        const heroBoxes = party.heroes.map((hero) => ({ ...hero, width: 16, height: 16 }));
        heroBoxes.forEach((hero, index) => {
          // None nearer the monster than the leader, but a step where the map's edge leaves the
          // row no room, as by a boss half the map wide, and it steps in under its feet.
          const before = meetingTeam.reach + (body.width > 48 ? 16 : 0);
          if (left ? hero.x > lead.x + before : hero.x < lead.x - before)
            wrong.push(`${chapter.id} ${id}: hero ${String(index)} stands before the leader`);
          for (const other of heroBoxes.slice(index + 1)) {
            if (touching(hero, other)) wrong.push(`${chapter.id} ${id}: two heroes touch`);
          }
          const dog = { ...party.dog, width: dogs.copper.big.width, height: 12 };
          if (touching(hero, dog)) wrong.push(`${chapter.id} ${id}: the dog is on a hero`);
          for (const one of party.pets) {
            const pet = { x: one.x, y: one.y + 4, width: petWidth(one.pet), height: 12 };
            const inner = { x: hero.x + 3, y: hero.y, width: 10, height: 16 };
            if (touching(inner, pet)) wrong.push(`${chapter.id} ${id}: a pet is on a hero`);
          }
        });
        const everyone: Box[] = [
          ...party.heroes.map((hero) => ({ ...hero, width: 16, height: 16 })),
          ...party.pets.map((one) => ({
            x: one.x,
            y: one.y,
            width: petWidth(one.pet),
            height: 16,
          })),
          { ...party.dog, width: dogs.copper.big.width, height: dogs.copper.big.height },
        ];
        for (const one of everyone) {
          if (one.x < 0 || one.x + one.width > 160) wrong.push(`${chapter.id} ${id}: cut off`);
          if (touching(one, body)) wrong.push(`${chapter.id} ${id}: one stands on it`);
        }
        const signs: Box[] = [
          { x: body.x + body.width / 2 - 8, y: body.y - 17, width: 16, height: 16 },
          { x: lead.x, y: lead.y - 17, width: 16, height: 16 },
          ...(step.kind === 'fight' && step.crystal === true
            ? [{ ...crystalMarkAt(step), ...crystalBalloon }]
            : []),
        ];
        signs.forEach((sign, index) => {
          for (const other of signs.slice(index + 1)) {
            if (touching(sign, other)) wrong.push(`${chapter.id} ${id}: two signs touch`);
          }
        });
        if (party.facing !== (left ? 'right' : 'left'))
          wrong.push(`${chapter.id} ${id}: turned away`);
      }
    }
    expect(wrong).toEqual([]);
  });

  it.each(
    chapters.flatMap((chapter) =>
      [1, 2, 3, 4].map(
        (count) => [`${chapter.id}, ${String(count)} playing`, chapter, count] as const,
      ),
    ),
  )(
    'meets every monster with a party a child can count: none on another, every hero hopping, one "!", none cut off (%s)',
    (_, chapter, count) => {
      // Drawn as the meeting plays, a tenth of a second apart, from one to four players, with the
      // widest pets and with none: every hero, pet, the dog, the monster as it puffs up and the
      // signs over the leader and the monster, each as its pixels lie on the map.
      const party: readonly Hero[] = ['Knight', 'Monkey', 'Samurai', 'NinjaRed'];
      const petSets: readonly (readonly (Pet | undefined)[])[] = [
        ['hamster', 'panda', undefined, 'dino'],
        ['æsel', 'hest', 'dino', 'abekat'],
        [],
      ];
      const map = { width: 160, height: mapRows * 16 };
      const ownSheets = new Set<string>([...party, 'dog', 'alert', 'angry']);
      /** A draw's box, a pack figure's clear margin left out, as only its body hides another. */
      const boxOf = (draw: Draw): Box => {
        const grow = draw.grow ?? 1;
        const width = draw.cut.width * grow;
        const height = draw.cut.height * grow;
        const margin = draw.cut.width === 16 && draw.cut.height === 16 ? 2 * grow : 0;
        return {
          x: draw.x + draw.cut.width / 2 - width / 2 + margin,
          y: draw.y + draw.cut.height - height,
          width: width - 2 * margin,
          height,
        };
      };
      const shared = (a: Box, b: Box) =>
        Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x)) *
        Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y));
      const wrong = new Set<string>();
      const journey: Journey = {
        ...startJourney(1, chapter.number, chapter.number - 1),
        scene: 'map',
      };
      for (const [id, step] of Object.entries(chapter.steps)) {
        if (isPeaceful(step) || step.kind === 'unknown') continue;
        const monster = bodyOf(step, true);
        for (const pets of petSets) {
          const heroes = party.slice(0, count);
          const walk = { to: id, at: 0, lasts: 1 };
          const meeting = { at: 1 };
          const scene = mapScene(journey, heroes, walk, chapter, pets, meeting);
          // Every hero hops as the monster hops up cross; the "!" over the leader alone.
          for (const hero of heroes) {
            const figure = scene.figures.find((one) => one.sheet === hero);
            const hops = (figure?.acts ?? []).filter((act) => act.kind === 'cheer');
            if (hops.length < 2) wrong.add(`${chapter.id} ${id}: ${hero} does not hop`);
            if ((figure?.signs !== undefined) !== (hero === heroes[0]))
              wrong.add(`${chapter.id} ${id}: ${hero}'s sign`);
          }
          for (let tenth = 3; tenth <= motionTokens.meet.seconds * 10; tenth += 1) {
            const looks = [monsters[step.foe].look.calm, monsters[step.foe].look.enraged];
            const drawn = drawScene(scene, meeting.at + tenth / 10).filter(
              (draw) =>
                ownSheets.has(draw.sheet) ||
                draw.sheet.startsWith('pet-') ||
                (looks.includes(draw.sheet) && shared(boxOf(draw), monster) > 0),
            );
            const ones = drawn
              .filter((draw) => draw.sheet !== 'alert' && draw.sheet !== 'angry')
              .map((draw) => ({ sheet: draw.sheet, box: boxOf(draw) }));
            for (const one of ones) {
              const { x, y, width, height } = one.box;
              if (x < 0 || y < 0 || x + width > map.width || y + height > map.height)
                wrong.add(`${chapter.id} ${id} ${String(count)}: ${one.sheet} cut off`);
            }
            // No one hides more than a tenth of another; a sign hides no one.
            const signs = drawn.filter((draw) => draw.sheet === 'alert' || draw.sheet === 'angry');
            ones.forEach((one, index) => {
              for (const other of ones.slice(index + 1)) {
                const least = Math.min(
                  one.box.width * one.box.height,
                  other.box.width * other.box.height,
                );
                if (shared(one.box, other.box) > least / 10)
                  wrong.add(`${chapter.id} ${id} ${String(count)}: ${one.sheet} on ${other.sheet}`);
              }
              for (const sign of signs) {
                // Each sign over its own: the "!" over the leader, the cross one over the monster.
                const own =
                  sign.sheet === 'alert' ? one.sheet === heroes[0] : looks.includes(one.sheet);
                if (own) continue;
                if (shared(boxOf(sign), one.box) > 4)
                  wrong.add(`${chapter.id} ${id} ${String(count)}: ${sign.sheet} on ${one.sheet}`);
              }
            });
            if (signs.length > 2) wrong.add(`${chapter.id} ${id}: more than one sign each`);
            // Every hero seen whole, nothing over any of them, nor over the ring under the
            // leader, whose turn it is first, but the leader standing on it.
            const ring = drawScene(scene, meeting.at + tenth / 10).find(
              (draw) => draw.sheet === turnRing.attack.sheet,
            );
            if (ring === undefined) wrong.add(`${chapter.id} ${id}: no ring under the leader`);
            const ringBox = {
              x: ring?.x ?? 0,
              y: ring?.y ?? 0,
              width: turnRing.attack.width,
              height: turnRing.attack.height,
            };
            for (const one of ones) {
              if (one.sheet !== heroes[0] && shared(one.box, ringBox) > 0)
                wrong.add(`${chapter.id} ${id} ${String(count)}: ${one.sheet} on the ring`);
              if (!heroes.includes(one.sheet as Hero)) continue;
              for (const other of ones) {
                if (other !== one && shared(one.box, other.box) > 0)
                  wrong.add(`${chapter.id} ${id} ${String(count)}: ${other.sheet} on ${one.sheet}`);
              }
            }
          }
        }
      }
      expect([...wrong]).toEqual([]);
    },
  );

  it('fades every other monster away, and what of the land stands on any of them, as they meet', () => {
    const walk = { to: 'blomster', at: 5, lasts: 1 };
    // Standing, or setting out for a chest, everything stands.
    const still = mapScene(atFork, ['Knight']);
    expect(still.figures.some((figure) => figure.fades !== undefined)).toBe(false);
    expect(still.effects?.some((effect) => effect.fades !== undefined)).toBe(false);
    const chest = Object.entries(steps).find(([, step]) => step.kind === 'chest')?.[0] as string;
    const toChest = mapScene(atFork, ['Knight'], { to: chest, at: 5, lasts: 1 });
    expect(toChest.figures.some((figure) => figure.fades !== undefined)).toBe(false);
    expect(toChest.things.some((thing) => thing.fades !== undefined)).toBe(false);
    // Setting out to meet a monster, every other step's monster, chest, fire, flag and "?" fades
    // away as they go, so none stands by the one they meet or half cut at the camera's edge.
    const quiet = mapScene(atFork, ['Knight'], walk);
    const setOut = { at: 5, seconds: motionTokens.meet.away };
    expect(quiet.figures.filter((figure) => figure.fades !== undefined).length).toBeGreaterThan(2);
    const stepThings = quiet.things.filter((thing) => thing.fades !== undefined);
    expect(stepThings.length).toBeGreaterThan(0);
    for (const thing of stepThings) expect(thing.fades).toEqual(setOut);
    const flags = quiet.effects?.filter((effect) => effect.sheet === 'flag') ?? [];
    expect(flags.length).toBeGreaterThan(0);
    for (const flag of flags) expect(flag.fades).toEqual(setOut);
    expect(drawScene(quiet, 5 + motionTokens.meet.away).some((draw) => draw.sheet === 'flag')).toBe(
      false,
    );
    const scene = mapScene(atFork, ['Knight'], walk, undefined, [], { at: 7 });
    const step = steps.blomster as Extract<Step, { foe: unknown }>;
    const body = bodyOf(step);
    const met = scene.figures.find((figure) => figure.x === body.x && figure.y === body.y);
    expect(met).toMatchObject({ sheet: 'slime', shadow: mapShadow });
    expect(met?.fades).toBeUndefined();
    expect(met?.opacity).toBeUndefined();
    const others = scene.figures.filter(
      (figure) => figure !== met && ['slime', 'snake', 'frog', 'boar'].includes(figure.sheet),
    );
    expect(others.length).toBeGreaterThan(2);
    const fading = { at: 7, seconds: motionTokens.meet.away };
    for (const figure of others) {
      // Never a see-through ghost: whole until they set out, then gone.
      expect(figure.fades).toEqual(setOut);
      expect(figure.opacity).toBeUndefined();
      expect(figure.shadow).toBeUndefined();
    }
    const shown = (at: number) =>
      drawScene(scene, at).filter((draw) => draw.sheet === 'snake' || draw.sheet === 'boar');
    expect(shown(5).length).toBeGreaterThan(0);
    // Gone quickly, long before the camera has closed in.
    expect(motionTokens.meet.away).toBeLessThanOrEqual(motionTokens.meet.closing / 3);
    // Gone within an eighth of a second, never lingering half faded as a ghost.
    expect(motionTokens.meet.away).toBeLessThanOrEqual(0.125);
    expect(shown(5 + motionTokens.meet.away)).toEqual([]);
    // What of the land stands on the leader, the dog or the monster fades away with them; the
    // rest stands whole.
    const party = meetingAt(step, 1);
    const spots = [
      body,
      { ...party.lead, width: 16, height: 16 },
      { ...party.dog, width: dogs.copper.big.width, height: dogs.copper.big.height },
    ];
    const on = (thing: (typeof scene.things)[number]) =>
      spots.some(
        (spot) =>
          thing.x < spot.x + spot.width &&
          thing.x + thing.cut.width > spot.x &&
          thing.y < spot.y + spot.height &&
          thing.y + thing.cut.height > spot.y,
      );
    const land = scene.things
      .filter((thing) =>
        still.things.some((was) => was.cut === thing.cut && was.x === thing.x && was.y === thing.y),
      )
      .filter((thing) => thing.fades?.at !== setOut.at);
    expect(land.filter(on).length).toBeGreaterThan(0);
    for (const thing of land.filter(on)) expect(thing.fades).toEqual(fading);
    for (const thing of scene.things) expect(thing.opacity ?? 1).not.toBeLessThan(emptied.opacity);
  });

  it('marks the crystal a monster leaves beside its head, away from the heroes', () => {
    const silver = chapters[1] as (typeof chapters)[number];
    const carriers = Object.values(silver.steps).filter(
      (step): step is Extract<Step, { foe: unknown }> =>
        step.kind === 'fight' && step.crystal === true,
    );
    expect(carriers.length).toBeGreaterThan(0);
    for (const step of carriers) {
      const body = bodyOf(step);
      const mark = crystalMarkAt(step);
      const lead = leaderAt(step);
      if (lead.x < body.x) expect(mark.x).toBeGreaterThan(body.x + body.width);
      else expect(mark.x + crystalBalloon.width).toBeLessThan(body.x);
      expect(mark.y).toBe(body.y - 2);
      // Met, its balloon is gone while its cross sign shows, so the camera frames the sign.
      const box = meetingBox(step, meetingAt(step, 4));
      const met = bodyOf(step, true);
      expect(box.y).toBeLessThan(met.y - 16);
    }
    // A monster at the map's left edge is met from its right: the crystal on its left.
    const edge = { ...(carriers[0] as Extract<Step, { foe: unknown }>), x: 0 };
    expect(leaderAt(edge).x).toBeGreaterThan(bodyOf(edge).x);
    expect(crystalMarkAt(edge).x + crystalBalloon.width).toBeLessThan(bodyOf(edge).x);
    // Met there, its balloon stays beside its head on its left, and the camera keeps it.
    const lead = meetingAt(edge, 4);
    const box = meetingBox(edge, lead);
    expect(box.x).toBeLessThanOrEqual(crystalMarkAt(edge, true).x);
  });

  it('never brings the map’s edge into sight', () => {
    // At the map's top, the view stays on the map, even with the party drawn off the middle.
    const camera = meetingCamera({ x: 0, y: 0, width: 20, height: 20 }, 1, 10, {
      top: 0,
      height: 200,
      pixel: 2,
    });
    const to = camera.moves?.[0]?.to;
    expect(to?.zoom).toBe(motionTokens.meet.zoom);
    expect(to?.x).toBe(160 / 4);
    expect(to?.y).toBeCloseTo((mapRows * 16) / 2 / 2);
  });

  it('draws whoever stands on a daisy over it, never half hidden behind it', () => {
    const daisies = forestMap.things.filter((thing) => thing.cut === natureCuts.daisy);
    expect(daisies).toHaveLength(4);
    for (const daisy of daisies) expect(daisy.foot).toBe(daisy.y);
    const [daisy] = daisies as [Thing];
    // The dog standing with its feet in the daisy's top half, drawn after it, over it.
    const draws = drawScene(
      {
        columns: 10,
        rows: mapRows,
        groundSheet: 'floor',
        ground: [],
        things: [daisy],
        figures: [
          {
            sheet: dogs.copper.sheet,
            x: daisy.x,
            y: daisy.y + 6 - dogs.copper.big.height,
            facing: 'right',
            doing: 'standing',
            big: dogs.copper.big,
          },
        ],
      },
      0,
    );
    expect(draws.findIndex((draw) => draw.sheet === dogs.copper.sheet)).toBeGreaterThan(
      draws.findIndex((draw) => draw.sheet === 'nature'),
    );
  });

  it('puts a shadow under every one on the map, darker than in a fight', () => {
    const scene = mapScene(atFork, ['Knight'], undefined, undefined, ['hamster']);
    const party = scene.figures.slice(-3);
    expect(party.map((figure) => figure.shadow)).toEqual([mapShadow, mapShadow, mapShadow]);
    expect(scene.figures.find((figure) => figure.sheet === 'slime')?.shadow).toBe(mapShadow);
    expect(mapShadow.opacity).toBeGreaterThan(0.3);
  });

  it('walks each player’s pet beside their own hero, those with none alone', () => {
    const from = steps.eng ?? { x: 0, y: 0 };
    const to = steps.blomster as Step;
    const walk = { to: 'blomster', at: 5, lasts: 1 };
    const scene = mapScene(atFork, ['Knight', 'Monkey', 'Samurai'], walk, undefined, [
      'hamster',
      undefined,
      'dino',
    ]);
    for (const draw of drawScene(scene, 5)) expect(mapSheets).toHaveProperty(draw.sheet);
    const sheets = scene.figures.map((figure) => figure.sheet);
    expect(sheets.slice(-6)).toEqual([
      'dog',
      'pet-hamster',
      'pet-dino',
      'Knight',
      'Monkey',
      'Samurai',
    ]);
    const lead = leaderAt(to, 3, ['hamster', undefined, 'dino']);
    const hamster = scene.figures.at(-5);
    const dino = scene.figures.at(-4);
    const samurai = scene.figures.at(-1);
    // Meeting a monster from its left, the hamster at the leader's heels, behind them on their
    // ground (15 pixels wide and high), clear of their ring; the third hero second in the row in
    // front of the leader, the dino at their feet, as wide and high as it is drawn (22 by 18),
    // all facing it.
    expect(hamster).toMatchObject({ x: lead.x - 3 - 15, y: lead.y + 16 - 15, facing: 'right' });
    expect(samurai).toMatchObject({ x: lead.x + 6 - 21, y: lead.y + 28 });
    expect(dino).toMatchObject({
      x: lead.x + 6 - 21 - 3,
      y: lead.y + 28 + 20 + 16 - 18,
      facing: 'right',
    });
    // Setting out from where they stood, with their heroes.
    const before = mapScene(atFork, ['Knight', 'Monkey', 'Samurai'], undefined, undefined, [
      'hamster',
      undefined,
      'dino',
    ]).figures.at(-5);
    const back = {
      x: (before?.x ?? 0) - (hamster?.x ?? 0),
      y: (before?.y ?? 0) - (hamster?.y ?? 0),
    };
    expect(hamster?.acts).toEqual([{ kind: 'step', at: 5, from: back, lasts: 1 }]);
    expect(heroesAt(from)).toEqual({ x: from.x - 14, y: from.y + 6 });
    // Without pets, only the heroes and their dog.
    expect(mapScene(atFork, ['Knight']).figures.some((one) => one.sheet.startsWith('pet-'))).toBe(
      false,
    );
  });

  it('stands the party as a little band behind its leader, each pet at its own hero’s feet', () => {
    const four = partyFile(4, ['æsel', 'hamster', 'hest', 'dino']);
    // An arrowhead with the leader at its point: a step behind and a row lower, a step behind
    // and a row higher, and two steps behind between them; never a column.
    expect(four.heroes).toEqual([
      { x: 0, y: 0 },
      { x: -19, y: 20 },
      { x: -19, y: -20 },
      { x: -38, y: 0 },
    ]);
    four.heroes.forEach((hero, index) => {
      // Its pet at its feet, in front of it, centred under it, its feet just under theirs.
      const pet = four.pets[index] as { x: number; y: number; pet: Pet };
      expect(pet.y).toBe(hero.y + 19);
      expect(Math.abs(pet.x + petWidth(pet.pet) / 2 - (hero.x + 8))).toBeLessThanOrEqual(1);
    });
    // As many as play at most.
    expect(bandMost).toBe(games.find((game) => game.id === 'regnespil')?.players.max);
    // The dog with them at the back, below the last.
    expect(four.dog).toEqual({ x: -40 - 1, y: 40 });
    // With two, the dog a step behind and a row higher, where the third would stand.
    expect(partyFile(2).dog).toEqual({ x: -21 - 1, y: -20 });
    // Reaching right, the band is the same turned about the leader; with no room below, those
    // behind the leader go up, the dog beside them.
    expect(partyFile(2, ['hamster'], 1, 'above')).toEqual({
      heroes: [
        { x: 0, y: 0 },
        { x: 19, y: -20 },
      ],
      pets: [{ pet: 'hamster', x: 0, y: 19 }],
      dog: { x: 40 - 1, y: 0 },
    });
  });

  it('meets a monster as its fight shows the team: the leader facing it, the others in a row', () => {
    // The leader facing the monster, their pet at their heels behind them and the dog over their
    // shoulder; the others side by side in a row across in front of them, lower on the map, each
    // pet at its own hero's feet: so four read as four people together, never a column.
    const four = teamAt(4, ['æsel', 'hamster', undefined, 'dino']);
    expect(four.heroes).toEqual([
      { x: 0, y: 0 },
      { x: 6, y: 28 },
      { x: -15, y: 28 },
      { x: -36, y: 28 },
    ]);
    expect(four.pets).toEqual([
      { pet: 'æsel', hero: 0, x: -3 - 23, y: 0 },
      { pet: 'hamster', hero: 1, x: 6, y: 48 },
      { pet: 'dino', hero: 3, x: -36 - 3, y: 48 },
    ]);
    expect(four.dog).toEqual(meetingTeam.dog);
    // Never a column: less than half as tall again as it is wide, where the line was four times.
    const boxes = [
      ...four.heroes.map((one) => ({ ...one, width: 16, height: 16 })),
      ...four.pets.map((one) => ({
        x: one.x,
        y: one.y + 16 - petHeight(one.pet),
        width: petWidth(one.pet),
        height: petHeight(one.pet),
      })),
      { ...four.dog, width: dogs.copper.big.width, height: dogs.copper.big.height },
    ];
    const width =
      Math.max(...boxes.map((box) => box.x + box.width)) - Math.min(...boxes.map((box) => box.x));
    const height =
      Math.max(...boxes.map((box) => box.y + box.height)) - Math.min(...boxes.map((box) => box.y));
    expect(height).toBeLessThan(1.4 * width);
    // Reaching right, the same turned about the leader.
    expect(teamAt(2, ['hamster', 'panda'], 1)).toEqual({
      heroes: [
        { x: 0, y: 0 },
        { x: 16 - 6 - 16, y: 28 },
      ],
      pets: [
        { pet: 'hamster', hero: 0, x: 16 + 3, y: 0 },
        { pet: 'panda', hero: 1, x: -6 - 3, y: 48 },
      ],
      dog: { x: 16 + 20 - dogs.copper.big.width, y: meetingTeam.dog.y },
    });
    // Met beside the first monster, the leader's feet on its ground, clear ground between them.
    const step = steps.blomster as Extract<Step, { foe: unknown }>;
    const party = meetingAt(step, 4, ['æsel', 'hamster', undefined, 'dino']);
    const body = bodyOf(step, true);
    expect(body.x - (party.lead.x + 16)).toBeGreaterThanOrEqual(8);
    expect(party.lead.y + 16).toBe(body.y + body.height);
  });

  it('dots the roads on the ground, clear of the steps: open ones white, walked ones sand', () => {
    const dotsOf = (journey: Journey, walk?: Walk) =>
      mapScene(journey, ['Knight'], walk).things.filter((thing) => thing.cut.width <= 4);
    const fork = dotsOf(atFork);
    // The two roads from the fork, open, in white and larger; earth further on.
    const open = fork.filter((dot) => dot.cut.y === 236);
    expect(open.length).toBeGreaterThan(6);
    expect(open.every((dot) => dot.cut.width === 4)).toBe(true);
    expect(fork.filter((dot) => dot.cut.x === 84).length).toBeGreaterThan(20);
    expect(fork.filter((dot) => dot.cut.x === 20 && dot.cut.y === 20).length).toBeGreaterThan(2);
    // On their way, nothing is open.
    expect(
      dotsOf(atFork, { to: 'blomster', at: 0, lasts: 1 }).some((dot) => dot.cut.y === 236),
    ).toBe(false);
    // None comes within reach of a step's middle.
    for (const dot of fork) {
      for (const step of Object.values(steps)) {
        const middle = { x: dot.x + dot.cut.width / 2, y: dot.y + dot.cut.height / 2 };
        expect(Math.hypot(middle.x - step.x - 8, middle.y - step.y - 8)).toBeGreaterThan(9);
      }
    }
  });

  it('tells each road as it is: open from the heroes’ step, walked, or further on', () => {
    const states = roads({ ...byFire, done: [...byFire.done, 'krat'], at: 'krat' }).map(
      (road) => road.state,
    );
    expect(states.filter((state) => state === 'walked')).toHaveLength(5);
    expect(states.filter((state) => state === 'open')).toHaveLength(1);
    // Where the unknown roads go on is not seen.
    expect(roads(onRoad)).toHaveLength(14);
  });

  it('makes what waits next hop, with a marker over its top', () => {
    const scene = mapScene(byFire, ['Knight']);
    const hopping = scene.figures.filter((figure) => figure.acts?.[0]?.kind === 'cheer');
    expect(hopping.map((figure) => figure.sheet)).toEqual(['snake', 'boar']);
    // The heroes their own size: a pin over them shows where they are.
    expect(scene.figures.at(-1)?.size).toBeUndefined();
    for (const [step, top] of [
      [steps.eng, 352],
      [steps.krat, 214 - 16],
      [steps.kiste, 164],
      [steps.bål, 246 - 4],
      [steps.kræmmer, 172],
      [steps.bakke, 330],
      // The giant slime, its fight's own frames, about its feet.
      [steps.træet, 22],
    ] as const) {
      expect(step && markOver(step).y).toBe(top);
    }
    // The pedlar waves as the heroes can go to him, his crate of wares beside him.
    const shop = mapScene({ ...byFire, done: [...byFire.done, 'siv'], at: 'siv' }, ['Knight']);
    expect(shop.figures.find((figure) => figure.sheet === 'pedlar')?.acts?.[0]).toMatchObject({
      kind: 'cheer',
    });
    expect(shop.things.some((thing) => thing.sheet === 'crate')).toBe(true);
  });

  it('points each marker at its own step, clear of what stands at every other', () => {
    // What a step shows, in the map's pixels: a chest a little lower, a monster as large as it
    // is drawn about its feet, anything else its sixteen pixels.
    const box = (step: Step) => {
      if (step.kind === 'chest') return { x: step.x, y: step.y + 2, width: 16, height: 14 };
      if (!isPeaceful(step) && step.kind !== 'unknown') return bodyOf(step);
      return { x: step.x, y: step.y, width: 16, height: 16 };
    };
    const lying: string[] = [];
    for (const chapter of chapters) {
      const all = Object.entries(chapter.steps);
      for (const [id, step] of all) {
        const mark = markOver(step);
        // The marker, ten pixels across, bobbing between two and fourteen pixels over its point.
        const marker = { x: mark.x - 5, y: mark.y - 14, width: 10, height: 12 };
        for (const [other, there] of all) {
          if (other === id || step.kind === 'boss') continue;
          const thing = box(there);
          const overlaps =
            marker.x < thing.x + thing.width &&
            thing.x < marker.x + marker.width &&
            marker.y < thing.y + thing.height &&
            thing.y < marker.y + marker.height;
          if (overlaps) lying.push(`${chapter.id}: the marker over ${id} lies on ${other}`);
        }
      }
    }
    expect(lying).toEqual([]);
  });

  it('tells a tougher fight from the others', () => {
    expect(
      [steps.eng, steps.krat, steps.kiste, steps.træet].map((step) => step && isTough(step)),
    ).toEqual([false, true, false, false]);
  });

  it('shows the cave’s unknown road as a "?", the stretch behind it once found, and floods it after', () => {
    const fork: Journey = {
      ...startJourney(2, 2, 1),
      at: 'rødder',
      done: ['gang', 'rødder'],
      scene: 'map',
    };
    const before = mapScene(fork, ['Knight']);
    expect(before.effects?.filter((effect) => effect.sheet === 'question')).toHaveLength(2);
    expect(before.effects?.some((effect) => effect.sheet === 'fallMiddle')).toBe(false);
    // Nothing is seen of where the unknown roads go on.
    expect(roads(fork)).toHaveLength(14);
    expect(roads(walkTo(fork, 'gåde'))).toHaveLength(16);
    const found = mapScene(walkTo(fork, 'gåde'), ['Knight']);
    expect(found.effects?.filter((effect) => effect.sheet === 'fallMiddle').length).toBeGreaterThan(
      0,
    );
    const washed: Journey = {
      ...fork,
      done: ['gang', 'rødder', 'gåde', 'dybet', 'vandfaldet'],
    };
    const closed = roads(washed).filter((road) => road.state === 'closed');
    expect(closed).toHaveLength(1);
    for (const party of [['Knight'], ['Knight', 'Monkey']] as const) {
      const scene = mapScene(washed, party);
      // One pool across it, the very picture the film shows the wave leave.
      expect(scene.effects?.filter((effect) => effect.sheet === 'flood')).toHaveLength(1);
      for (const draw of drawScene(scene, 1)) expect(mapSheets).toHaveProperty(draw.sheet);
    }
  });

  it('closes the forest’s unknown road with the old tree fallen over it, once the heroes tumbled back', () => {
    const back: Journey = {
      ...startJourney(2),
      at: 'eng',
      done: ['hund', 'eng', 'bakke', 'skrænt', 'bakketop'],
      scene: 'map',
    };
    const closed = roads(back).filter((road) => road.state === 'closed');
    expect(closed).toHaveLength(1);
    const scene = mapScene(back, ['Knight']);
    // The very tree the film shows falling, lying across it.
    expect(scene.things.filter((thing) => thing.sheet === 'fallenTree')).toHaveLength(1);
    expect(mapSheets.fallenTree).toBe(filmSheets.fallenTree);
    expect(scene.effects?.some((effect) => effect.sheet === 'flood')).toBe(false);
  });

  it('draws the deep halls, finds the chutes behind their "?" roads, and closes one with a slab after', () => {
    const fork: Journey = {
      ...startJourney(2, 3, 2),
      at: 'søjler',
      done: ['trappe', 'søjler'],
      scene: 'map',
    };
    const before = mapScene(fork, ['Knight', 'Monkey']);
    expect(before.effects?.filter((effect) => effect.sheet === 'question')).toHaveLength(2);
    expect(before.figures.some((figure) => figure.sheet === 'goldDog')).toBe(true);
    for (const draw of drawScene(before, 1)) expect(mapSheets).toHaveProperty(draw.sheet);
    const back: Journey = {
      ...fork,
      done: ['trappe', 'søjler', 'port', 'trin', 'gemmested'],
    };
    expect(roads(back).filter((road) => road.state === 'closed')).toHaveLength(1);
    const scene = mapScene(back, ['Knight']);
    // Slabs of stone lie across the closed road, and nothing floods it.
    expect(before.things.some((thing) => thing.cut.x === 128 && thing.cut.y === 48)).toBe(false);
    expect(scene.things.filter((thing) => thing.cut.x === 128 && thing.cut.y === 48)).toHaveLength(
      2,
    );
    expect(scene.effects?.some((effect) => effect.sheet === 'flood')).toBe(false);
    for (const draw of drawScene(scene, 1)) expect(mapSheets).toHaveProperty(draw.sheet);
  });
});
