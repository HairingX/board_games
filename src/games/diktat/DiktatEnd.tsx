import { motion } from 'motion/react';
import { useState, type ReactNode } from 'react';
import { Avatar } from '../../family/Avatar';
import type { Profile } from '../../family/family';
import { useLocale, useMessages } from '../../i18n/I18n';
import { Icon } from '../../ui/Icon';
import { motionTokens } from '../../ui/motion';
import { formatNumber } from '../../i18n/format';
import { Rosette, RosetteRays } from '../../ui/Rosette';
import { dealtTo, marksOf, placeOf, rightIn, stillMissed, winnersOf, type Game } from './game';
import type { Level } from './levels';
import { Marks } from './Marks';
import { nextLevel, progress, type PlayerSettings } from './players';
import { text } from './text';

interface Props {
  header: ReactNode;
  game: Game;
  players: readonly Profile[];
  /** A player's settings, or null for a guest, who has none kept. */
  settings: (id: string) => PlayerSettings | null;
  /** The next level taken, for next time. */
  onLevelUp: (id: string, level: Level) => void;
  onTryAgain: () => void;
  onPlayAgain: () => void;
  onSetUp: () => void;
}

/** How a word went, as the corrected sheet marks it. */
type Mark = 'right' | 'missed' | 'fixed';

/**
 * The end of a game, which is practice, not a contest, as the owner decided ("Ikke en
 * konkurrence"): no winner and no ranking, but "Godt gået!" for everyone, under a printed star.
 * Only where the table turned the contest on, as the owner later asked of every game, the winner
 * stands on the rosette with how many words they got right, and the sheet is in order of place,
 * each numbered. Then a corrected dictation sheet in seat order, each player with their stars for this game,
 * filled for right and open for missed, and their words in a line, a tick for right, a dotted
 * pencil line for those to practise, and "igen" for those put right on a retry, nothing boxed and
 * nothing red. Under each player, how many words of their level they have spelled right the
 * first time, in any game; once that is all of them, a gold tick says so and the next level is
 * offered for next time, never taken by itself. The missed words can be tried again, or a new game begun with no stars yet.
 */
export function DiktatEnd({
  header,
  game,
  players,
  settings,
  onLevelUp,
  onTryAgain,
  onPlayAgain,
  onSetUp,
}: Props) {
  const t = useMessages(text);
  const locale = useLocale();
  /** The players who took the next level here, so it shows as taken. */
  const [taken, setTaken] = useState<readonly string[]>([]);
  const person = (id: string) => players.find((player) => player.id === id) as Profile;
  const contest = game.contest && game.seats.length > 1;
  // In a contest the sheet goes by place, those sharing one in seat order.
  const order = contest
    ? [...game.seats].sort((a, b) => placeOf(game, a) - placeOf(game, b))
    : game.seats;
  const winners = winnersOf(game);
  const alone = order.length === 1;
  const missed = stillMissed(game).length;
  const follow = { duration: 0.3, delay: motionTokens.diktat.follow };

  const markOf = (place: number): Mark => {
    const card = game.cards[place] as { result: string | null };
    if (card.result === 'right') return 'right';
    return game.fixed.includes(place) ? 'fixed' : 'missed';
  };

  const tile = (icon: ReactNode, words: string, under: string | null, onPress: () => void) => (
    <button
      type="button"
      className="diktat-tile"
      aria-label={under === null ? words : `${words}: ${under}`}
      onClick={onPress}
    >
      <span className="diktat-tile-big" aria-hidden="true">
        {icon}
      </span>
      <span className="diktat-tile-word" aria-hidden="true">
        {words}
      </span>
      {under !== null && <small aria-hidden="true">{under}</small>}
    </button>
  );

  const wide = (icon: ReactNode, words: string, under: string, onPress: () => void) => (
    <button
      type="button"
      className="diktat-wide"
      aria-label={`${words}: ${under}`}
      onClick={onPress}
    >
      <span className="diktat-wide-inner" aria-hidden="true">
        {icon}
        <span className="diktat-wide-two">
          <span className="diktat-wide-words">{words}</span>
          <small>{under}</small>
        </span>
      </span>
    </button>
  );

  const actions =
    missed === 0 ? (
      <>
        {tile(<Icon name="settings" />, t.setUp, null, onSetUp)}
        {wide(<Icon name="play" />, t.playAgain, t.newWords, onPlayAgain)}
      </>
    ) : game.tried ? (
      <>
        {tile(<Icon name="reroll" />, t.tryAgain, t.wordCount(missed), onTryAgain)}
        {wide(<Icon name="play" />, t.playAgain, t.newWords, onPlayAgain)}
      </>
    ) : (
      <>
        {tile(<Icon name="play" />, t.playAgain, t.newWords, onPlayAgain)}
        {wide(<Icon name="reroll" />, t.tryThem, t.wordCount(missed), onTryAgain)}
      </>
    );

  return (
    <section className="diktat diktat-end play-screen">
      {header}
      <div className="diktat-over">
        <motion.div
          className="diktat-well"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={motionTokens.arrive}
        >
          {contest ? (
            <>
              <span className="diktat-well-medal" aria-hidden="true">
                <Rosette winners={winners.map(person)} disc />
              </span>
              <div>
                <h2 className="diktat-well-title">
                  {t.wins(winners.map((id) => person(id).name))}
                </h2>
                <p className="diktat-well-words">
                  {t.winsWith(
                    rightIn(game, winners[0] as string),
                    dealtTo(game, winners[0] as string),
                  )}
                </p>
              </div>
            </>
          ) : (
            <>
              <span className="diktat-well-medal" aria-hidden="true">
                <RosetteRays className="rosette-rays" disc />
                <Icon name="star" />
              </span>
              <div>
                <h2 className="diktat-well-title">{t.wellDone}</h2>
                <p className="diktat-well-words">
                  {alone
                    ? t.spelledAlone(person(order[0] as string).name, game.cards.length)
                    : t.spelledTogether(game.cards.length)}
                </p>
              </div>
            </>
          )}
        </motion.div>
        <motion.section
          className="diktat-sheet"
          aria-labelledby="diktat-sheet-title"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={follow}
        >
          <h3 id="diktat-sheet-title">{t.sheetTitle}</h3>
          <ol>
            {order.map((id) => {
              const player = person(id);
              const level = game.levels[id] as Level;
              const marks = marksOf(game, id);
              const right = marks.filter((mark) => mark === 'right').length;
              const places = game.cards.flatMap((card, place) =>
                card.speller === id ? [place] : [],
              );
              const said = places
                .map((place) => {
                  const word = (game.cards[place] as { word: string }).word;
                  const mark = markOf(place);
                  return mark === 'right'
                    ? t.wordRight(word)
                    : mark === 'fixed'
                      ? t.wordFixed(word)
                      : t.wordMissed(word);
                })
                .join(', ');
              const kept = settings(id);
              const up = kept === null ? null : nextLevel(kept, level);
              const through = kept === null ? null : progress(kept, level);
              const took = taken.includes(id);
              const place = placeOf(game, id);
              const sheetSaid = t.sheetSaid(player.name, level, right, marks.length - right, said);
              return (
                <li
                  key={id}
                  aria-label={contest ? `${t.placeSaid(place)}: ${sheetSaid}` : sheetSaid}
                >
                  <div className="diktat-who" data-placed={contest} aria-hidden="true">
                    {contest && <span className="diktat-place">{formatNumber(locale, place)}</span>}
                    <Avatar profile={player} size="tiny" />
                    <span className="diktat-who-name">
                      {player.name} <small>{t.levelSmall(level)}</small>
                    </span>
                    <Marks marks={marks} of={dealtTo(game, id)} />
                  </div>
                  <p className="diktat-words" lang="da" aria-hidden="true">
                    {places.map((place, at) => {
                      const mark = markOf(place);
                      const word = (game.cards[place] as { word: string }).word;
                      return (
                        <span key={place} className="diktat-word" data-mark={mark}>
                          {at > 0 && <span className="diktat-dot">·</span>}
                          <span className="diktat-word-text">{word}</span>
                          <sup>
                            <Icon name={mark === 'missed' ? 'pencil' : 'check'} />
                          </sup>
                          {mark === 'fixed' && <i lang={locale}>{t.againMark}</i>}
                        </span>
                      );
                    })}
                  </p>
                  {through !== null &&
                    (through.all ? (
                      <p className="diktat-through" data-all="true">
                        <span className="diktat-seal" aria-hidden="true">
                          <Icon name="check" />
                        </span>
                        {t.allDone(through.of, level)}
                      </p>
                    ) : (
                      <p className="diktat-through">{t.progress(through.done, through.of)}</p>
                    ))}
                  {took ? (
                    <p className="diktat-level-up" data-taken="true">
                      <Icon name="check" />
                      {t.nextLevelTaken(level + 1)}
                    </p>
                  ) : (
                    up !== null && (
                      <button
                        type="button"
                        className="diktat-level-up"
                        aria-label={t.nextLevelSaid(player.name, up)}
                        onClick={() => {
                          setTaken([...taken, id]);
                          onLevelUp(id, up);
                        }}
                      >
                        <Icon name="up" />
                        {t.nextLevel(up)}
                      </button>
                    )
                  )}
                </li>
              );
            })}
          </ol>
        </motion.section>
      </div>
      <div className="diktat-actions">{actions}</div>
    </section>
  );
}
