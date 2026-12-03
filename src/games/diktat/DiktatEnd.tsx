import { motion } from 'motion/react';
import { useState, type ReactNode } from 'react';
import { Avatar } from '../../family/Avatar';
import type { Profile } from '../../family/family';
import { formatNumber } from '../../i18n/format';
import { useLocale, useMessages } from '../../i18n/I18n';
import { Icon } from '../../ui/Icon';
import { motionTokens } from '../../ui/motion';
import { Rosette } from '../../ui/Rosette';
import { dealtTo, points, rank, spellers, stillMissed, winners, type Game } from './game';
import type { Level } from './levels';
import { nextLevel, type PlayerSettings } from './players';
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
 * Who won, and everyone's words: the winners on the shared rosette, or one player alone praised
 * without a rank; then a corrected dictation sheet, each player's words in a line, a tick for
 * right, a dotted pencil line for those to practise, and "igen" for those put right on a retry,
 * nothing boxed and nothing red. A player who spelled every word right twice running is offered
 * the next level for next time. The missed words can be tried again, or a new game begun.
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
  const order = spellers(game);
  const alone = order.length === 1;
  const best = winners(game).map(person);
  const top = best[0] as Profile;
  const missed = stillMissed(game).length;
  const ranked = [...order].sort((a, b) => rank(game, a) - rank(game, b));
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
          className="diktat-win"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={motionTokens.arrive}
        >
          <Rosette winners={best} disc />
          <div>
            <h2 className="diktat-win-name">
              {alone ? t.well(top.name) : t.wins(best.map((one) => one.name))}
            </h2>
            <p className="diktat-win-words">
              {alone
                ? t.wordsRight(points(game, top.id), dealtTo(game, top.id))
                : t.withWords(points(game, top.id), dealtTo(game, top.id))}
            </p>
          </div>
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
            {ranked.map((id) => {
              const player = person(id);
              const level = game.levels[id] as Level;
              const own = points(game, id);
              const of = dealtTo(game, id);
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
              const took = taken.includes(id);
              return (
                <li key={id} aria-label={t.sheetSaid(player.name, level, own, of, said)}>
                  <div className="diktat-who" aria-hidden="true">
                    <span className="diktat-rank">
                      {alone ? '' : formatNumber(locale, rank(game, id))}
                    </span>
                    <Avatar profile={player} size="tiny" />
                    <span className="diktat-who-name">
                      {player.name} <small>{t.levelSmall(level)}</small>
                    </span>
                    <span className="diktat-who-score">
                      {formatNumber(locale, own)} <small>{t.outOf(of)}</small>
                    </span>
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
