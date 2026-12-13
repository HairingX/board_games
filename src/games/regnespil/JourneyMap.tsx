import {
  Fragment,
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { useMessages } from '../../i18n/I18n';
import { sound as defaultSound, type SoundEngine } from '../../lib/sound/engine';
import { SceneCanvas, type LoadPicture } from '../../ui/SceneCanvas';
import { common } from '../../ui/text';
import { shopPicture } from './art';
import { heroFaces, type Hero } from './heroes';
import type { Pet } from './pets';
import { fullHealth, healthOf } from './battle';
import { lands } from './lands';
import { TeamPlate } from './TeamPlate';
import {
  ahead,
  chapterOf,
  isPeaceful,
  isSeen,
  isTough,
  stepAt,
  stepsLeft,
  type Journey,
  type Step,
} from './journey';
import { gearOf } from './treasures';
import { Hand } from './Hand';
import { BarEnd, type Book, type Now } from './RuleBook';
import { image } from './rules';
import {
  bracing,
  crystalArt,
  crystalLyingAt,
  crystalMarkAt,
  hasFoe,
  heroesAt,
  leaderAt,
  mapScene,
  mapSheets,
  markOver,
  walkSeconds,
  type Meeting,
  type Sight,
  type Walk,
} from './map';
import { monsters } from './monsters';
import { sounds } from './sounds';
import { text } from './text';
import { voices } from '../../lib/sound/voices';
import { motionTokens } from '../../ui/motion';
import './regnespil.css';

interface Props {
  journey: Journey;
  /** The players' heroes, the first leading the way on the map. */
  heroes: readonly Hero[];
  /** Each player's pet along, in the heroes' order, walking at their hero's heels. */
  pets?: readonly (Pet | undefined)[];
  /** Goes on to a step ahead, once the heroes have walked there. */
  onGo: (step: string) => void;
  /** Opens the shop, whenever the players like. */
  onShop: () => void;
  /**
   * Whether a hand points the way along the main road, the first time a child leads: after a
   * few seconds without a tap, and gone at the first tap anywhere on the map.
   */
  hand?: boolean;
  /** Told as the heroes set out along a road, as the hand has then been followed. */
  onSetOut?: () => void;
  onBack: () => void;
  aside?: ReactNode;
  /** How far the party has come, for the rule book, and the players' words. */
  book?: Book;
  sound?: SoundEngine;
  /** The page's clock in seconds; the tests give their own. */
  now?: () => number;
  load?: LoadPicture;
}

const pageClock = () => performance.now() / 1000;

/** No pets along, the same every time, so the map is not drawn afresh for nothing. */
const none: readonly (Pet | undefined)[] = [];

/**
 * The journey's map, as the owner asked, so it is plain the adventure is under way, where the
 * heroes are going and how far it is: the forest from the road to the hollow tree, the roads
 * between the steps, those walked in light sand, a flag where a monster was beaten, and the
 * chest at the end of the detour, which the map itself shows, so no sign is needed. A pin with
 * the leader's face shows where the heroes are; the roads they can take now are dotted in
 * white, and what waits at
 * their ends hops under a marker pointing down at it, as the owner asked; tapped, the heroes
 * walk there, and its fight or chest begins. Over the map, a pip for each step done and each
 * left, the last the boss's portrait; beside them a bag of money opens the shop, whenever the
 * players like, as the owner asked. The first time a child leads, a hand points at the main
 * road's end.
 */
export function JourneyMap({
  journey,
  heroes,
  pets = none,
  onGo,
  onShop,
  hand = false,
  onSetOut,
  onBack,
  aside,
  book,
  sound = defaultSound,
  now = pageClock,
  load,
}: Props) {
  const t = useMessages(text);
  const c = useMessages(common);
  const [walk, setWalk] = useState<Walk>();
  /** The heroes and a monster meeting where they walked to, a moment before its fight. */
  const [meeting, setMeeting] = useState<Meeting>();
  /** Whether the rule book is open over the map. */
  const [bookOpen, setBookOpen] = useState(false);
  /** Whether the map has been tapped, which sends the hand away. */
  const [tapped, setTapped] = useState(false);
  /** Whether the hand points the way now: until the map is tapped or the heroes set out. */
  const pointing = hand && !tapped && walk === undefined;
  const chapter = chapterOf(journey);
  const goal = t.chapters[chapter.id].goal;
  const scene = useMemo(
    () => mapScene(journey, heroes, walk, chapter, pets, meeting),
    [journey, heroes, walk, chapter, pets, meeting],
  );
  const px = (pixels: number) => `calc(var(--px) * ${String(pixels)})`;

  /**
   * The map scrolled to where the heroes are, the pin in the middle, so they always see where
   * they are and where they can go: as it opens and is laid out, at once, and as they set out,
   * gliding with them.
   */
  const pinned = useRef<HTMLSpanElement>(null);
  const [scroller, setScroller] = useState<HTMLDivElement | null>(null);
  const [stage, setStage] = useState<HTMLDivElement | null>(null);
  /** The map as drawn on the page: its width and one of its pixels. */
  const [frame, setFrame] = useState<{ width: number; pixel: number }>();
  const centre = useEffectEvent((behavior: ScrollBehavior) => {
    const map = scroller;
    const pin = pinned.current;
    if (!map || !pin) return;
    // Only the map scrolls: the scene inside it clips what lies over it, and must stay put.
    const below = pin.getBoundingClientRect().top - map.getBoundingClientRect().top;
    map.scrollTo({ top: map.scrollTop + below - map.clientHeight / 2, behavior });
  });
  useEffect(() => {
    if (!stage || !scroller) return;
    const observer = new ResizeObserver(() => {
      centre('instant');
    });
    // The map is laid out anew as it is drawn wider, and as only its height changes, as when a
    // browser's bars show or hide: either way, the heroes are put back in the middle.
    observer.observe(stage);
    observer.observe(scroller);
    return () => {
      observer.disconnect();
    };
  }, [stage, scroller]);
  useEffect(() => {
    if (walk) centre('smooth');
  }, [walk]);

  /**
   * The part of the map in sight as it is scrolled, for the camera at a meeting to keep the
   * whole party in it; none while the map is not laid out.
   */
  const sightOf = (): { sight?: Sight } => {
    if (!scroller || !stage || frame === undefined || scroller.clientHeight === 0) return {};
    const below = scroller.getBoundingClientRect().top - stage.getBoundingClientRect().top;
    return {
      sight: {
        top: below / frame.pixel,
        height: scroller.clientHeight / frame.pixel,
        pixel: frame.pixel * window.devicePixelRatio,
      },
    };
  };

  /**
   * The heroes come to where they walked: to a monster, they meet it a moment first, so its
   * fight never just cuts in, the monster hopping up cross with its voice and the heroes bracing;
   * anywhere else, it begins at once.
   */
  const arrived = useEffectEvent((to: string) => {
    const step = stepAt(journey, to);
    if (isPeaceful(step) || step.kind === 'unknown') {
      onGo(to);
      return;
    }
    setMeeting({ at: now(), ...sightOf() });
    // The monster growls as it hops up cross, each time, and a hero cries out as they brace.
    for (const after of [0, motionTokens.meet.again]) {
      sound.babble(monsters[step.foe].voice, 2, undefined, after);
      sound.babble(voices.hero, 1, undefined, after + bracing);
    }
  });
  useEffect(() => {
    if (!walk) return;
    const timer = setTimeout(() => {
      arrived(walk.to);
    }, walk.lasts * 1000);
    return () => {
      clearTimeout(timer);
    };
  }, [walk]);
  const met = useEffectEvent((to: string) => {
    onGo(to);
  });
  useEffect(() => {
    if (!meeting || !walk) return;
    const timer = setTimeout(() => {
      met(walk.to);
    }, motionTokens.meet.seconds * 1000);
    return () => {
      clearTimeout(timer);
    };
  }, [meeting, walk]);

  const left = stepsLeft(journey, chapter);
  /** The chapter's last step, its boss. */
  const last = Object.values(chapter.steps).find(
    (step): step is Extract<Step, { foe: unknown }> =>
      step.next.length === 0 && step.kind !== 'chest',
  ) as Extract<Step, { foe: unknown }>;
  const here = stepAt(journey, journey.at);

  /** What going to a step means, said to whoever cannot see it. */
  const goTo = (step: Step): string => {
    if (step.kind === 'unknown') return t.map.unknown;
    if (isPeaceful(step)) return t.map[step.kind];
    const called = t.foes[step.foe];
    if (step.kind === 'boss') return t.map.boss(called.the, goal);
    if (step.crystal === true) return t.map.crystal(called.the);
    return isTough(step) ? t.map.tough(called.strong) : t.map.fight(called.the);
  };

  /** The heroes setting out for a step ahead, with a sound under the finger. */
  const go = (id: string): void => {
    void sound.effect(sounds.choose.url, sounds.choose.gain);
    const step = stepAt(journey, id);
    setWalk({
      to: id,
      at: now(),
      lasts: walkSeconds(heroesAt(here), leaderAt(step, heroes.length, pets)),
    });
    onSetOut?.();
  };

  /**
   * Where the pin with the leader's face stands, over the heroes' heads: at their step, or, on
   * their way, where they come to at the step they walk to, coming from the one they left.
   */
  const pinOver = (feet: { x: number; y: number }) => ({ x: feet.x + 8, y: feet.y - 1 });
  const start = pinOver(heroesAt(here));
  const pin = walk ? pinOver(leaderAt(stepAt(journey, walk.to), heroes.length, pets)) : start;

  /** The most hearts the heroes can have, with what they found, in half hearts. */
  const most = fullHealth + gearOf(journey.treasures).hearts;
  /** The monsters still to fight that leave a crystal, each marked with its gem. */
  // Setting out to meet a monster, the others' crystals go with them, as they fade away.
  const meets = walk !== undefined && hasFoe(stepAt(journey, walk.to));
  const carriers = Object.keys(chapter.steps).flatMap((id) => {
    const step = stepAt(journey, id);
    const met = meeting !== undefined && walk?.to === id;
    return step.kind === 'fight' &&
      step.crystal === true &&
      !journey.done.includes(id) &&
      isSeen(journey, id)
      ? [
          {
            ...crystalMarkAt(step, met),
            away: meets && walk.to !== id,
            // Met, its cross sign shows over its head in its place, one sign at a time, and the
            // crystal lies at its feet, so it stays in sight with the monster.
            met,
            lying: crystalLyingAt(step),
          },
        ]
      : [];
  });
  /** The rule book's "Lige nu" on the map: how far it is, how to go on, and the hearts left. */
  const current: Now = {
    picture: image(heroFaces[heroes[0] as Hero]),
    title: t.chapters[chapter.id].name,
    lines: [
      `${t.map.left(left, goal)}.`,
      t.rules.choose,
      t.rules.heartsLeft(healthOf(most, journey.wounds) / 2, most / 2),
    ],
  };
  const overlay = (
    <div className="rs-hud">
      {carriers.map((mark) => (
        // The crystal rock in a balloon by the monster, as what it will leave, so it is never
        // taken for the crystals on the floor; still, as only what can be done now moves.
        <span
          key={`${String(mark.x)}/${String(mark.y)}`}
          className="rs-map-crystal"
          aria-hidden="true"
          data-away={mark.away}
          data-met={mark.met}
          style={{ left: px(mark.x), top: px(mark.y) }}
        >
          <img
            src={crystalArt.mark.picture}
            alt=""
            style={{ width: px(crystalArt.mark.size), height: px(crystalArt.mark.size) }}
          />
        </span>
      ))}
      {carriers
        .filter((mark) => mark.met)
        .map((mark) => (
          <img
            key="lying"
            src={crystalArt.mark.picture}
            alt=""
            aria-hidden="true"
            className="rs-map-crystal-lying"
            style={{
              left: px(mark.lying.x),
              top: px(mark.lying.y),
              width: px(crystalArt.mark.size),
              height: px(crystalArt.mark.size),
            }}
          />
        ))}
      <span
        // Placed anew as the heroes set out, so it goes with them.
        key={walk?.to ?? journey.at}
        ref={pinned}
        className="rs-party"
        aria-hidden="true"
        data-walking={walk !== undefined}
        // Gone as the camera closes in on a meeting, so it never looms over the heroes.
        data-meeting={meeting !== undefined}
        style={
          {
            left: px(pin.x),
            top: px(pin.y),
            '--from-x': px(start.x - pin.x),
            '--from-y': px(start.y - pin.y),
            '--walk-time': `${String(walk?.lasts ?? 0)}s`,
          } as CSSProperties
        }
      >
        <img src={heroFaces[heroes[0] as Hero]} alt="" />
      </span>
      {ahead(journey, chapter).map((id, index) => {
        const step = stepAt(journey, id);
        const mark = markOver(step);
        // The button covers what stands at the step, from the marker's tip to its feet.
        const middle = (mark.y + step.y + 16) / 2;
        return (
          <Fragment key={id}>
            {walk === undefined && (
              <span
                className="rs-step-mark"
                aria-hidden="true"
                style={{ left: px(mark.x), top: px(mark.y) }}
              />
            )}
            <button
              type="button"
              className="rs-step"
              aria-label={goTo(step)}
              disabled={walk !== undefined}
              style={
                {
                  left: px(mark.x),
                  top: px(middle),
                  '--reach': px(step.y + 16 - mark.y),
                } as CSSProperties
              }
              onClick={() => {
                go(id);
              }}
            />
            {/*
             * The first time a child leads, a hand under what waits at the main road's end (the
             * first of the roads), pointing up at it, never sweeping from road to road.
             */}
            {index === 0 && pointing && (
              <Hand className="rs-road-hand" style={{ left: px(mark.x), top: px(step.y + 16) }} />
            )}
          </Fragment>
        );
      })}
    </div>
  );

  return (
    <section
      className="rs-fight rs-map"
      onPointerDown={() => {
        setTapped(true);
      }}
    >
      <header
        className="rs-topbar"
        style={{ borderImageSource: `url("${lands[chapter.land].frame}")` }}
      >
        <button type="button" className="game-header-button" aria-label={c.back} onClick={onBack}>
          <span aria-hidden="true">‹</span>
        </button>
        <p className="rs-progress" role="img" aria-label={t.map.left(left, goal)}>
          {journey.done.map((id) => (
            <span key={id} className="rs-progress-pip" data-done="true" />
          ))}
          {Array.from({ length: left - 1 }, (_, index) => (
            <span key={index} className="rs-progress-pip" />
          ))}
          {/* The last step, the chapter's boss, by its portrait. */}
          <img src={monsters[last.foe].face.calm} alt="" className="rs-progress-boss" />
        </p>
        <BarEnd
          book={book}
          section="map"
          now={current}
          back="map"
          backPicture={image(heroFaces[heroes[0] as Hero])}
          frame={lands[chapter.land].frame}
          aside={aside}
          open={bookOpen}
          onOpen={setBookOpen}
          // "?" waits while the heroes walk, so the book never opens over an arrival.
          disabled={walk !== undefined}
        />
      </header>
      <div
        className="rs-map-view"
        data-meeting={meeting !== undefined}
        // The plates line up with the map as it is drawn, in its own pixels.
        style={
          frame === undefined
            ? undefined
            : ({
                '--px': `${String(frame.pixel)}px`,
                '--scene-width': `${String(frame.width)}px`,
              } as CSSProperties)
        }
      >
        <div ref={setScroller} className="rs-map-scroll">
          <div ref={setStage} className="rs-stage rs-map-stage">
            <SceneCanvas
              scene={scene}
              sheets={mapSheets}
              label={t.chapters[chapter.id].map}
              overlay={overlay}
              onFrame={setFrame}
              {...(load ? { load } : {})}
            />
          </div>
        </div>
        {/* The team's plate stays in sight wherever the map is scrolled to. */}
        <TeamPlate
          health={healthOf(most, journey.wounds)}
          most={most}
          treasures={journey.treasures}
          belt={journey.crystals}
        />
        {/* The bag of money in the map's top right corner, as the team's plate is in its left,
            greyed while the heroes walk. */}
        <button
          type="button"
          className="game-header-button rs-shop-button rs-map-bag"
          aria-label={t.shop.open}
          disabled={walk !== undefined}
          onClick={onShop}
        >
          <img src={shopPicture} alt="" />
        </button>
      </div>
    </section>
  );
}
