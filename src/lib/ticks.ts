import { below, fair, type Random } from './random';

/*
 * What a player has got through in a game played at levels, kept on their profile, as the owner
 * asked of Diktat and then of the quiz: each item (a word, a question) got right the first time
 * in a game is ticked for that player for good, the items not yet ticked are dealt first, and
 * a level shows how far the player is through it. Shared by every such game, over any game's
 * own ids: a game keeps the lists on its own profile data and gives them here.
 */

/** How far a player is through a level: the items ticked, of all its items, and whether all. */
export interface Progress {
  done: number;
  of: number;
  all: boolean;
}

/** How far a player with these ticks is through a level of these items. */
export function progress(ticked: readonly string[], level: readonly string[]): Progress {
  const done = level.filter((id) => ticked.includes(id)).length;
  return { done, of: level.length, all: done === level.length };
}

/** The items just got right the first time ticked for good; the same list if none is new. */
export function withTicked(ticked: readonly string[], right: readonly string[]): readonly string[] {
  const fresh = right.filter((id, at) => !ticked.includes(id) && right.indexOf(id) === at);
  return fresh.length === 0 ? ticked : [...ticked, ...fresh];
}

/**
 * A level's ticks taken off, as the owner asked, so a level can be counted afresh: after trying
 * it out, or when someone played as another; the same list if none was ticked.
 */
export function withoutTicks(
  ticked: readonly string[],
  level: readonly string[],
): readonly string[] {
  const kept = ticked.filter((id) => !level.includes(id));
  return kept.length === ticked.length ? ticked : kept;
}

/** The items just dealt remembered as dealt lately, the oldest let go past `kept`. */
export function withDealt(
  recent: readonly string[],
  dealt: readonly string[],
  kept: number,
): readonly string[] {
  return [...recent.filter((id) => !dealt.includes(id)), ...dealt].slice(-kept);
}

/** What the deal knows of a player: the items dealt to them lately, oldest first, and ticked. */
export interface Kept {
  recent: readonly string[];
  ticked: readonly string[];
}

/**
 * The items to deal a player, so they get through all of a level: from each pool in turn, as
 * far as it goes, first its items not yet ticked and not had lately, drawn at random, then
 * those not yet ticked that they had longest ago; only then its ticked items, the same way.
 * One pool is a level; a game may give more, the first preferred, such as the questions in the
 * chosen topics before the others. An item in two pools is dealt once.
 */
export function deal(
  pools: readonly (readonly string[])[],
  count: number,
  kept: Kept,
  random: Random = fair,
): string[] {
  const { recent, ticked } = kept;
  const drawn: string[] = [];
  const take = (ids: readonly string[]) => {
    const open = ids.filter((id) => !drawn.includes(id));
    const fresh = open.filter((id) => !recent.includes(id));
    while (drawn.length < count && fresh.length > 0) {
      const [id] = fresh.splice(below(fresh.length, random), 1);
      drawn.push(id as string);
    }
    for (const id of recent) {
      if (drawn.length < count && open.includes(id)) drawn.push(id);
    }
  };
  for (const pool of pools) {
    take(pool.filter((id) => !ticked.includes(id)));
    take(pool.filter((id) => ticked.includes(id)));
  }
  return drawn;
}
