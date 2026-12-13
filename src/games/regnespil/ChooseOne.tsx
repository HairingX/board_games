import { useEffect, useEffectEvent, useState, type ReactNode } from 'react';
import { useMessages } from '../../i18n/I18n';
import { sound as defaultSound, type SoundEngine } from '../../lib/sound/engine';
import { PixelIcon } from './PixelIcon';
import { sounds } from './sounds';
import { text } from './text';
import './regnespil.css';

/** One thing to choose: its picture, what it does as pictures, its name and one line. */
export interface Choice<Id extends string> {
  id: Id;
  picture: string;
  /** What it does, as pictures, for a child who cannot read. */
  shows: ReactNode;
  name: string;
  /** What it does, in words. */
  line: string;
}

interface Props<Id extends string> {
  /** What is chosen, as the heading: "Vælg én skat". */
  title: string;
  choices: readonly Choice<Id>[];
  /** Whose turn it is to choose: their hero's face and their name. */
  chooser: { name: string; face: string };
  /** The big button's words for the one picked, and what is said once it is taken. */
  take: (name: string) => string;
  took: (name: string) => string;
  /** Keeps the one chosen, a moment after it is taken. */
  onChoose: (id: Id) => void;
  /** Told the moment one is taken, before it is kept, so the screen can wait for it. */
  onTake?: () => void;
  /**
   * Whether the rows leave out their line, each its picture, name and pictures alone: for the
   * crystals already in the belt, which the players know, so the swap fits a low phone with
   * the way to keep the belt under it.
   */
  compact?: boolean;
  /** Shown small between the heading and the choices, as the crystal coming into a full belt. */
  lead?: ReactNode;
  sound?: SoundEngine;
}

/** How long the one chosen is shown, before the game goes on, in seconds. */
export const chosenFor = 1.4;

/**
 * The one way the game offers "pick one of these" (the chest's treasures, the crystal rock and
 * the chapter's take-home): the chooser's face on top, the choices rising as a column of
 * full-width rows (the picture with what it does as pictures under it, for a child, then its
 * name and one line for a grown-up, so a name never breaks), one picked and changeable, ringed
 * and ticked, and the big button that takes it.
 */
export function ChooseOne<Id extends string>({
  title,
  choices,
  chooser,
  take,
  took,
  onChoose,
  onTake,
  compact = false,
  lead,
  sound = defaultSound,
}: Props<Id>) {
  const t = useMessages(text);
  const [picked, setPicked] = useState<Choice<Id>>();
  const [chosen, setChosen] = useState<Choice<Id>>();

  useEffect(() => {
    void sound.prepareEffects([sounds.coin.url, sounds.choose.url]);
  }, [sound]);

  const done = useEffectEvent((id: Id) => {
    onChoose(id);
  });
  useEffect(() => {
    if (chosen === undefined) return;
    const timer = setTimeout(() => {
      done(chosen.id);
    }, chosenFor * 1000);
    return () => {
      clearTimeout(timer);
    };
  }, [chosen]);

  return (
    <div className="rs-choose" data-compact={compact}>
      <div className="rs-choose-head">
        <img src={chooser.face} alt={t.chooses(chooser.name)} className="rs-choose-face" />
        <h2 className="rs-choose-title">{title}</h2>
      </div>
      {lead}
      <ul className="rs-choices">
        {choices.map((choice, index) => (
          <li key={choice.id} style={{ animationDelay: `${String(index * 0.15)}s` }}>
            <button
              type="button"
              className="rs-choice"
              aria-pressed={picked?.id === choice.id}
              data-other={picked !== undefined && picked.id !== choice.id}
              disabled={chosen !== undefined}
              onClick={() => {
                setPicked(choice);
                void sound.effect(sounds.choose.url, sounds.choose.gain);
              }}
            >
              {/* The picture and, under it, what it does as pictures: what a child reads. */}
              <span className="rs-choice-look">
                <img src={choice.picture} alt="" className="rs-choice-picture" />
                <span className="rs-choice-shows" aria-hidden="true">
                  {choice.shows}
                </span>
              </span>
              <span className="rs-choice-name">{choice.name}</span>
              <span className="rs-choice-line">{choice.line}</span>
              <PixelIcon icon="right" className="rs-choice-tick" />
            </button>
          </li>
        ))}
      </ul>
      {picked && (
        <button
          type="button"
          className="rs-button"
          disabled={chosen !== undefined}
          onClick={() => {
            setChosen(picked);
            onTake?.();
            void sound.effect(sounds.coin.url, sounds.coin.gain);
          }}
        >
          <PixelIcon icon="right" />
          {take(picked.name)}
        </button>
      )}
      {chosen && (
        <p className="visually-hidden" role="status">
          {took(chosen.name)}
        </p>
      )}
    </div>
  );
}
