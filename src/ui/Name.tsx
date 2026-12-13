/*
 * A person's name where room is short, as in the players' strip or the whole card's head: it
 * breaks between its words or at its own hyphen ("Sofie-Marie"), never inside a part that fits;
 * a part too long for its line breaks once, in its middle, with a hyphen ("Alex-ander"), so a
 * single name never takes more than two lines. The browser's own hyphenation, which cut
 * "Alexander" into three ("Ale-xan-der") where a column was narrow, is never used for names.
 */

/** A soft hyphen: a break shown with a hyphen, only where the line needs it. */
const soft = '\u00ad';

/** The letters of a part as a reader sees them, an accent with its letter. */
const graphemes = new Intl.Segmenter();

/** The shortest part of a name that may break in its middle, each half three letters or more. */
const breaksFrom = 6;

/**
 * The name with a soft hyphen in the middle of each long part, for a box whose own `hyphens` is
 * left as `manual`, the browser's default.
 */
export function breakable(name: string): string {
  return name
    .split(/([\s-]+)/)
    .map((part) => {
      const letters = Array.from(graphemes.segment(part), ({ segment }) => segment);
      if (letters.length < breaksFrom) return part;
      const middle = Math.floor(letters.length / 2);
      return letters.slice(0, middle).join('') + soft + letters.slice(middle).join('');
    })
    .join('');
}

/**
 * A line that holds a name, as "Sofie-Maries tur", with the name kept whole on its line: the
 * line breaks between its words, never at the name's own hyphen.
 */
export function WithName({ text, name }: { text: string; name: string }) {
  const at = text.indexOf(name);
  if (at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <span className="name-whole">{name}</span>
      {text.slice(at + name.length)}
    </>
  );
}
