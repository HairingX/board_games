import book from '../../../assets/ninja-adventure/Items/Object/Book.png';
import hourglass from '../../../assets/ninja-adventure/Items/Object/Hourglass.png';
import bigChest from '../../../assets/ninja-adventure/Items/Treasure/BigTreasureChest.png';
import { difficultyPictures, faces, hud, pedlarFace, shopPicture, weaponPictures } from './art';
import { chapters, type Chapter } from './chapters';
import { clearingSheets } from './clearing';
import { dogs } from './companions';
import { crystalPicture, crystals, crystalsFrom, type Crystal } from './crystals';
import { difficulties, type Difficulty } from './difficulty';
import { filmSheets, fireRing } from './film';
import { forestSheets } from './forest';
import { dogAlong } from './gnister';
import { heroFaces } from './heroes';
import type { Journey } from './journey';
import { crystalCuts } from './map';
import { monsters } from './monsters';
import { petFaces } from './pets';
import type { PixelIconName } from './PixelIcon';
import { foundFrom, treasurePictures, treasures, type Treasure } from './treasures';
import type { Verdict } from './tasks';
import { jarPicture, lighterPictures } from './tunnel';
import { wards, type Ward } from './wards';
import { weapons } from './weapons';
import rocket from './rocket.png';

/*
 * The rule book behind "?" as data (`docs/regnespil-help-design.md`, section 10): its sections in
 * order, each with its tab's picture, and their cards, each with its pictures and the chapter it
 * first comes in, so the book shows only what the party has reached. A new chapter or system is
 * cards added here and their words under `rules` in `text.ts`; the book's screen
 * (`RuleBook.tsx`) never names a card. The treasures' and crystals' cards are made from their
 * own lists, so a new treasure or crystal has its card at once, and the wards' pictures from the
 * chapters whose monsters raise them.
 */

/** The book's sections, in the order of its tabs. */
export const sections = ['fight', 'map', 'treasures', 'crystals', 'shop', 'sparks'] as const;
export type Section = (typeof sections)[number];

/** How far the party has come: the chapter reached, and whether the copper dog is their friend. */
export interface Reach {
  chapter: number;
  dog: boolean;
}

/** A party that has come nowhere yet: the first chapter, no friend. */
export const firstReach: Reach = { chapter: 1, dog: false };

/**
 * How far a party's journey has come: the furthest of the chapter it is in and the last it
 * cleared, and whether the copper dog travels with them.
 */
export const reachOf = (journey: Journey | null): Reach =>
  journey === null
    ? firstReach
    : { chapter: Math.max(journey.chapter, journey.cleared), dog: dogAlong(journey) };

/** A part of a sheet: the sheet's size and the part drawn. */
export interface Cutting {
  sheet: string;
  size: { width: number; height: number };
  cut: { x: number; y: number; width: number; height: number };
}

/**
 * A picture the game itself draws, not one of the pack's: an answer button as it waits, the
 * map's gold marker over a road's white dots, the pips over the map, the combo's weapons, a
 * purse's count, the big button with a coin, the fuse's cord, a level one easier, an empty belt,
 * and the spark the heroes catch.
 */
export type Drawn =
  | 'answer'
  | 'marker'
  | 'pips'
  | 'combo'
  | 'purse'
  | 'buy'
  | 'fuse'
  | 'easier'
  | 'emptyBelt'
  | 'spark';

/**
 * A picture on a card or a tab: an image, or a part of a sheet, at a whole scale, on a plate of
 * its own if it has one (the sniff's paper, the defence's blue); a pixel sign; or one the game
 * draws. Each may come from a chapter, or once the dog is a friend.
 */
export type Art = (
  | { image: string; plate?: 'paper' | 'defend' }
  | Cutting
  | { sign: PixelIconName }
  | { drawn: Drawn }
) & { scale?: number; from?: number; dog?: boolean };

/**
 * A line of a card's words: plain, or led by an answer's colour in a chip with its word. A card
 * may lead its first lines with the difficulties' faces too (`led`).
 */
export type Line = string | { chip: Verdict; word: string; text: string };

/** The rule cards, by the name of their words under `rules.cards` in `text.ts`. */
export type RuleId =
  | 'solve'
  | 'answers'
  | 'costs'
  | 'hearts'
  | 'rest'
  | 'defence'
  | 'power'
  | 'rage'
  | 'bush'
  | 'ward'
  | 'treats'
  | 'sniff'
  | 'coins'
  | 'hard'
  | 'road'
  | 'pips'
  | 'plate'
  | 'detour'
  | 'crystalFoe'
  | 'unknown'
  | 'campfire'
  | 'pedlar'
  | 'bag'
  | 'chest'
  | 'turns'
  | 'places'
  | 'placesFull'
  | 'home'
  | 'crystalsLater'
  | 'rock'
  | 'belt'
  | 'oneChapter'
  | 'earn'
  | 'save'
  | 'weapons'
  | 'pets'
  | 'buy'
  | 'who'
  | 'race'
  | 'fuse'
  | 'sparks'
  | 'fizzle'
  | 'easier'
  | 'jar';

/** A card: a rule's, a treasure's or a crystal's, with its pictures and when it is shown. */
export type Card = ({ rule: RuleId } | { treasure: Treasure } | { crystal: Crystal }) & {
  pictures: readonly Art[];
  /** The chapter it first comes in, the first if none; and the last it is shown in, if any. */
  from?: number;
  until?: number;
  /** Whether it is shown only once the copper dog is the party's friend. */
  dog?: boolean;
  /** The difficulties whose faces lead its first lines, one a line, in order. */
  led?: readonly Difficulty[];
};

export const image = (src: string, scale = 1): Art => ({ image: src, scale });

/** The pack's coin, its first frame, and the chest, closed. */
const coin: Art = {
  sheet: clearingSheets.coin,
  size: { width: 40, height: 10 },
  cut: { x: 0, y: 0, width: 10, height: 10 },
  scale: 2,
};
export const chestArt: Art = {
  sheet: bigChest,
  size: { width: 32, height: 14 },
  cut: { x: 0, y: 0, width: 16, height: 14 },
  scale: 2,
};

/** The nature sheet's size, whose parts are the berry bush, the map's crystal and the rock. */
const nature = { width: 384, height: 336 };
export const rockArt: Art = { sheet: forestSheets.nature, size: nature, cut: crystalCuts.rock };

/** Two of the heroes, as faces taking turns. */
const twoHeroes = [image(heroFaces.Knight), image(heroFaces.NinjaBlue2)];

/** The four gems, side by side. */
const allGems = crystals.map((crystal) => image(crystalPicture(crystal), 2));

/**
 * The wards a party meets, each from the first chapter whose monsters raise one: the shield, the
 * mill wheel, the lanterns, as the chapters have them.
 */
export function wardsMet(
  all: readonly Chapter[] = chapters,
): readonly { ward: Ward; from: number }[] {
  const met = new Map<Ward, number>();
  for (const chapter of all) {
    for (const step of Object.values(chapter.steps)) {
      if (!('foe' in step)) continue;
      const monster = monsters[step.foe];
      const ward = monster.ward ?? 'shield';
      if (monster.plan.shield > 0 && !met.has(ward)) met.set(ward, chapter.number);
    }
  }
  return [...met].map(([ward, from]) => ({ ward, from }));
}

/** The sections' cards, in order, after the "Lige nu" card the screen gives. */
export const cards: Readonly<Record<Section, readonly Card[]>> = {
  fight: [
    { rule: 'solve', pictures: [{ drawn: 'answer' }] },
    { rule: 'answers', pictures: [{ drawn: 'answer' }] },
    { rule: 'costs', pictures: [image(hud.heartIcon, 2), { sign: 'wrong' }], led: difficulties },
    {
      rule: 'hearts',
      pictures: [image(hud.heartIcon), image(hud.heartIcon), image(hud.heartIcon)],
    },
    {
      rule: 'rest',
      pictures: [{ image: dogs.copper.face, dog: true }, image(hud.heartIcon, 2)],
    },
    {
      rule: 'defence',
      pictures: [{ image: hud.guard, plate: 'defend' }, image(clearingSheets.alert, 2)],
    },
    { rule: 'power', pictures: [{ drawn: 'combo' }] },
    { rule: 'rage', pictures: [image(faces.slimeRage), image(clearingSheets.angry, 2)] },
    {
      rule: 'bush',
      pictures: [
        {
          sheet: forestSheets.nature,
          size: nature,
          cut: { x: 64, y: 224, width: 16, height: 16 },
          scale: 2,
        },
      ],
    },
    {
      rule: 'ward',
      pictures: wardsMet().map(({ ward, from }) => ({ ...wards[ward].picture, from })),
    },
    {
      rule: 'treats',
      pictures: [image(hud.treat, 2), { sign: 'to' }, image(clearingSheets.heart, 2)],
    },
    { rule: 'sniff', dog: true, pictures: [{ image: dogs.copper.face, plate: 'paper' }] },
    { rule: 'coins', pictures: [coin] },
    { rule: 'hard', pictures: [image(hourglass, 2)] },
  ],
  map: [
    { rule: 'road', pictures: [{ drawn: 'marker' }] },
    { rule: 'pips', pictures: [{ drawn: 'pips' }] },
    {
      rule: 'plate',
      pictures: [
        image(hud.heartIcon),
        image(treasurePictures.heartJar),
        image(crystalPicture('rescue')),
      ],
    },
    { rule: 'detour', pictures: [image(faces.slime), chestArt] },
    {
      rule: 'crystalFoe',
      from: crystalsFrom,
      pictures: [
        { sheet: forestSheets.nature, size: nature, cut: crystalCuts.mark },
        image(faces.slime),
      ],
    },
    { rule: 'unknown', pictures: [image(clearingSheets.question, 2)] },
    {
      rule: 'campfire',
      pictures: [{ sheet: filmSheets.camp, size: { width: 368, height: 144 }, cut: fireRing }],
    },
    { rule: 'pedlar', pictures: [image(pedlarFace)] },
    { rule: 'bag', pictures: [image(shopPicture, 2)] },
  ],
  treasures: [
    { rule: 'chest', pictures: [chestArt] },
    { rule: 'turns', pictures: [twoHeroes[0] as Art, { sign: 'to' }, twoHeroes[1] as Art] },
    {
      rule: 'places',
      until: crystalsFrom - 1,
      pictures: treasures.slice(0, 3).map((treasure) => image(treasurePictures[treasure])),
    },
    {
      rule: 'placesFull',
      from: crystalsFrom,
      pictures: treasures.slice(0, 3).map((treasure) => image(treasurePictures[treasure])),
    },
    ...treasures.map((treasure): Card => ({
      treasure,
      from: foundFrom[treasure],
      pictures: [image(treasurePictures[treasure], 2)],
    })),
    {
      rule: 'home',
      pictures: [image(treasurePictures.heartJar), { sign: 'to' }, { drawn: 'pips' }],
    },
  ],
  crystals: [
    { rule: 'crystalsLater', until: crystalsFrom - 1, pictures: allGems },
    { rule: 'rock', from: crystalsFrom, pictures: [rockArt] },
    { rule: 'belt', from: crystalsFrom, pictures: allGems.slice(0, 3) },
    ...crystals.map((crystal): Card => ({
      crystal,
      from: crystalsFrom,
      pictures: [image(crystalPicture(crystal), 2)],
    })),
    { rule: 'oneChapter', from: crystalsFrom, pictures: [{ drawn: 'emptyBelt' }] },
  ],
  shop: [
    { rule: 'earn', pictures: [coin] },
    { rule: 'save', pictures: [{ drawn: 'purse' }] },
    { rule: 'weapons', pictures: weapons.map((weapon) => image(weaponPictures[weapon])) },
    { rule: 'pets', pictures: [image(petFaces.hamster), image(petFaces.panda)] },
    { rule: 'buy', pictures: [{ drawn: 'buy' }] },
    { rule: 'who', pictures: twoHeroes },
  ],
  sparks: [
    { rule: 'race', pictures: [{ drawn: 'spark' }, image(rocket, 2)] },
    { rule: 'fuse', pictures: [{ drawn: 'fuse' }, image(lighterPictures.flint)] },
    { rule: 'sparks', pictures: [image(heroFaces.Knight), { sign: 'right' }] },
    {
      rule: 'fizzle',
      pictures: difficulties.map((difficulty) => image(difficultyPictures[difficulty])),
      led: difficulties,
    },
    { rule: 'easier', pictures: [{ drawn: 'easier' }] },
    { rule: 'jar', pictures: [image(jarPicture, 3)] },
  ],
};

/** Each section's tab: its picture. */
export const tabs: Readonly<Record<Section, Art>> = {
  fight: image(faces.slime),
  map: { drawn: 'marker' },
  treasures: chestArt,
  crystals: rockArt,
  shop: image(shopPicture, 2),
  sparks: { drawn: 'spark' },
};

/** The book's own picture, in its bar: the pack's red book, which means the rules alone. */
export const bookPicture = book;

/** Whether something comes in the chapters reached, the dog's only once it is a friend. */
const reached = (thing: { from?: number; until?: number; dog?: boolean }, reach: Reach) =>
  (thing.from ?? 1) <= reach.chapter &&
  (thing.until === undefined || reach.chapter <= thing.until) &&
  (thing.dog !== true || reach.dog);

/**
 * A section's cards as far as the party has come, each with only the pictures it has met; and
 * whether any were held back, so the book can say that more come.
 */
export function cardsAt(section: Section, reach: Reach): { shown: readonly Card[]; more: boolean } {
  const all = cards[section];
  const shown = all
    .filter((card) => reached(card, reach))
    .map((card) => ({ ...card, pictures: card.pictures.filter((art) => reached(art, reach)) }));
  const ahead = (thing: { from?: number; dog?: boolean }) =>
    (thing.from ?? 1) > reach.chapter || (thing.dog === true && !reach.dog);
  const more = all.some((card) => ahead(card) || card.pictures.some(ahead));
  return { shown, more };
}

/** The screens the book goes back to, by which its way back at the foot is worded. */
export type BackTo = 'fight' | 'map' | 'chest' | 'rock' | 'shop' | 'run' | 'end' | 'setup';
