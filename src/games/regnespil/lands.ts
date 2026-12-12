import woodFrame from '../../../assets/ninja-adventure/Ui/Theme/Wip/ThemeWood2/nine_path_panel.png';
import stoneFrame from '../../../assets/ninja-adventure/Ui/Theme/Wip/ThemeDark/nine_path_panel.png';
import metalFrame from '../../../assets/ninja-adventure/Ui/Theme/Wip/ThemeMetal/nine_path_panel.png';
import type { Effect, Light, Scene, Thing } from '../../lib/scene/scene';
import { caveSheets, cavePlaces, caveMap } from './cave';
import { deepSheets, deepPlaces, deepMap } from './deep';
import { forestSheets, forestPlaces, forestMap } from './forest';
import type { Foe } from './monsters';
import { music, type Mixed } from './sounds';

/*
 * The lands the chapters go through, as data (`docs/regnespil-whole.md`, J1): each land in one
 * record, with its places, where its fights and films are; its map; the frame of the top bar on
 * its screens (the map, the chest, the shop, the films and the fight); its music on the road;
 * where its heroes rest by a campfire; and the monsters that live there. The screens read the
 * land; a new land is its own file of art (as `forest.ts`) and one entry here.
 */

/** The lands there are. */
export type Land = 'forest' | 'cave' | 'deep';

/** Where a fight or a film takes place: any land's place, by its name. */
export type Scenery = keyof typeof forestPlaces | keyof typeof cavePlaces | keyof typeof deepPlaces;

/**
 * A place, where a fight or a film takes place: its ground, what stands on it, and what moves
 * there for good; the tiles its ground is cut from, where they are not the floor tiles; and the
 * light over it, where it is not the day's.
 */
export interface Place {
  ground: Scene['ground'];
  things: readonly Thing[];
  effects: readonly Effect[];
  groundSheet?: string;
  light?: Light;
}

/** A place with the land it is in. */
export interface Setting extends Place {
  land: Land;
}

/**
 * A land's map, its ground and what stands and moves there for good, under the chapter's roads
 * and steps (`map.ts`); the tiles its ground is cut from, where they are not the floor tiles.
 */
export interface LandMap {
  ground: Scene['ground'];
  groundSheet?: string;
  things: readonly Thing[];
  effects: readonly Effect[];
}

/**
 * Where the heroes rest by a campfire in a land, at night: one of its places, and whether the
 * sky is over it, as in the forest, so the moon shines there.
 */
export interface Camp {
  place: Scenery;
  sky: boolean;
}

/** A land. */
export interface LandSpec {
  places: Readonly<Record<string, Place>>;
  map: LandMap;
  /**
   * The frame of the top bar on its screens: a 16-pixel square of the pack's, cut into nine
   * for a border image, its edge 5 pixels wide.
   */
  frame: string;
  /** Its music on the map, at its chests and crystal rocks, and in the shop on its road. */
  music: Mixed;
  /** Its ground's colour, a token, which a chest or a crystal rock stands on. */
  ground: string;
  camp: Camp;
  /** The monsters that live there, as the owner asked ("forskellige monstre lever i deres miljø"). */
  monsters: readonly Foe[];
}

/**
 * Each land: the forest, wood on its frames and the road's music; the cave under the hollow
 * tree, dark stone and the cave's music; and the deep halls below it, gilded metal and the
 * ruins' music.
 */
export const lands = {
  forest: {
    places: forestPlaces,
    map: forestMap,
    frame: woodFrame,
    music: music.road,
    ground: 'var(--pixel-ground-forest)',
    camp: { place: 'clearing', sky: true },
    monsters: ['slime', 'snake', 'mushroom', 'frog', 'boar'],
  },
  cave: {
    places: cavePlaces,
    map: caveMap,
    frame: stoneFrame,
    music: music.cave,
    ground: 'var(--pixel-ground-cave)',
    camp: { place: 'cave', sky: false },
    monsters: ['bat', 'mole', 'snail', 'troll', 'spider'],
  },
  deep: {
    places: deepPlaces,
    map: deepMap,
    frame: metalFrame,
    music: music.deep,
    ground: 'var(--pixel-ground-deep)',
    camp: { place: 'embers', sky: false },
    monsters: ['mouse', 'woodlouse', 'salamander', 'miner', 'axolot', 'goldBat'],
  },
} as const satisfies Readonly<Record<Land, LandSpec>>;

/** Each place, as it is set, with its land. */
export const sceneries = Object.fromEntries(
  (Object.keys(lands) as Land[]).flatMap((land) =>
    Object.entries(lands[land].places).map(([name, place]) => [name, { land, ...place }]),
  ),
) as unknown as Readonly<Record<Scenery, Setting>>;

/** The pictures every place is drawn from: the forest's, the cave's and the deep halls'. */
export const placeSheets = { ...forestSheets, ...caveSheets, ...deepSheets } as const;
