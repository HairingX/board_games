import { defaultRules, rollName } from '../meyer/game';
import { text as meyerText } from '../meyer/text';
import type { Group, Lane, Name } from './table';
import type { text } from './text';

type Words = (typeof text)['da'];
type MeyerWords = (typeof meyerText)['da'];

/** A set's or a group's name: the app's own in the language, or the one written. */
export function nameOf(name: Name, t: Words): string {
  return 'own' in name ? name.own : t.names[name.key];
}

/** A group as dice are written: "2d6 + 3", "4d6 · bedste 3", "Ja/Nej". */
export function notation(g: Group, t: Words): string {
  if (g.kind === 'd2') return t.faces[g.faces];
  const dice = `${String(g.count)}${g.kind}`;
  const plus =
    g.modifier === 0 ? '' : ` ${g.modifier > 0 ? '+' : '−'} ${String(Math.abs(g.modifier))}`;
  const keeping =
    g.rule === 'best' || g.rule === 'lowest'
      ? ` · ${t.rules[g.rule].toLowerCase()} ${String(g.keep)}`
      : '';
  return `${dice}${plus}${keeping}`;
}

/** Two six-sided dice read as Meyer reads them, for a group with no sum, as the Meyer set. */
export function meyerReading(lane: Lane, m: MeyerWords): string | null {
  const [one, two, ...more] = lane.dice.map((die) => die.value);
  if (one === undefined || two === undefined || more.length > 0) return null;
  const name = rollName([Math.max(one, two), Math.min(one, two)], defaultRules);
  if (name.kind === 'pair') return m.pair(name.of);
  if (name.kind === 'plain') return m.plain(name.high, name.low);
  return name.kind === 'meyer' ? m.meyer : m.littleMeyer;
}

export { meyerText };
