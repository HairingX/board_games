import { readFileSync } from 'node:fs';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeSoundBrowser } from '../../../tests/audio';
import { SoundEngine } from '../../lib/sound/engine';
import { startJourney, stepAt, type Journey } from './journey';
import {
  bodyOf,
  bracing,
  crystalArt,
  crystalLyingAt,
  crystalMarkAt,
  heroesAt,
  leaderAt,
  mapScene,
  markOver,
  meetingAt,
  meetingBox,
  walkSeconds,
} from './map';
import { monsters } from './monsters';
import { voices } from '../../lib/sound/voices';
import { motionTokens } from '../../ui/motion';
import { heroFaces } from './heroes';
import { sounds } from './sounds';
import { JourneyMap } from './JourneyMap';

// The map's scene as it is, watched, to see what of the map the camera is told is in sight.
vi.mock('./map', async (importOriginal) => {
  const real = await importOriginal<typeof import('./map')>();
  return { ...real, mapScene: vi.fn(real.mapScene) };
});

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function open(journey: Journey, hand = false) {
  const onGo = vi.fn();
  const onBack = vi.fn();
  const onShop = vi.fn();
  const onSetOut = vi.fn();
  const engine = new SoundEngine(fakeSoundBrowser().browser);
  const effect = vi.spyOn(engine, 'effect');
  const babble = vi.spyOn(engine, 'babble');
  const view = render(
    <JourneyMap
      journey={journey}
      heroes={['Knight', 'Monkey']}
      onGo={onGo}
      onShop={onShop}
      hand={hand}
      onSetOut={onSetOut}
      onBack={onBack}
      sound={engine}
      now={() => Date.now() / 1000}
      load={() => new Promise(() => undefined)}
    />,
  );
  return { ...view, onGo, onBack, onShop, onSetOut, effect, babble };
}

const atFork: Journey = {
  ...startJourney(1),
  at: 'bål',
  done: ['hund', 'eng', 'blomster', 'dam', 'bål'],
  scene: 'map',
};
const toMain = 'Gå videre og kæmp mod slangen';
const toDetour = 'Gå videre og kæmp mod et stærkt vildsvin';

describe('JourneyMap', () => {
  it('opens the shop from the bag of money in the map’s corner, but not while the heroes walk', () => {
    const { onShop, container } = open(atFork);
    const bag = screen.getByRole('button', { name: 'Åbn butikken' });
    // In the map, not its top bar, which holds the way back, the pips, "?" and the sound.
    expect(bag.closest('.rs-map-view')).not.toBeNull();
    expect(container.querySelector('.rs-topbar .rs-map-bag')).toBeNull();
    // The plates line up with the map as it is drawn, in its own pixels and inside its width:
    // here, never laid out, one of the page's pixels each, 160 wide.
    const view = bag.closest<HTMLElement>('.rs-map-view');
    expect(view?.style.getPropertyValue('--px')).toBe('1px');
    expect(view?.style.getPropertyValue('--scene-width')).toBe('160px');
    fireEvent.click(bag);
    expect(onShop).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: toMain }));
    expect(bag).toBeDisabled();
  });

  it('opens the rule book at the map, saying how far it is and the hearts left, but not while the heroes walk', () => {
    vi.spyOn(window.history, 'back').mockImplementation(() => undefined);
    open({ ...atFork, wounds: 3 });
    const ask = screen.getByRole('button', { name: 'Sådan spiller I' });
    fireEvent.click(ask);
    expect(screen.getByRole('tab', { name: 'Kortet' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('complementary', { name: 'Lige nu' })).toHaveTextContent(
      'Lige nuKobberhunden5 skridt til det hule træ.Vælg en vej: tryk på det, der hopper under guldpilen.I har 3,5 af 5 hjerter.',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Tilbage til kortet' }));
    fireEvent.click(screen.getByRole('button', { name: toMain }));
    expect(ask).toBeDisabled();
    window.history.replaceState(null, '');
  });

  it('shows how far it is to the hollow tree, and the steps the heroes can go to', () => {
    const { container, onBack } = open(atFork);
    expect(screen.getByRole('img', { name: '5 skridt til det hule træ' })).toBeInTheDocument();
    expect(container.querySelectorAll('.rs-progress-pip[data-done="true"]')).toHaveLength(5);
    expect(screen.getByRole('button', { name: toMain })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: toDetour })).toBeInTheDocument();
    // No sign: the map itself shows the chest at the end of the detour.
    expect(screen.queryByRole('button', { name: /skilt/ })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Tilbage' }));
    expect(onBack).toHaveBeenCalledOnce();
  });

  it('tells the camera at a meeting what of the map is in sight as it is scrolled', async () => {
    // A phone of two pixels to the CSS px, the map scrolled 300 of its pixels down, 400 in sight.
    vi.stubGlobal('devicePixelRatio', 2);
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(400);
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: Element,
    ) {
      return new DOMRect(0, this.classList.contains('rs-map-stage') ? -240 : 60, 160, 400);
    });
    open(atFork);
    fireEvent.click(screen.getByRole('button', { name: toDetour }));
    const walk = walkSeconds(heroesAt(stepAt(atFork, 'bål')), heroesAt(stepAt(atFork, 'krat')));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(walk * 1000);
    });
    // In the map's pixels, each drawn at `--px` CSS px.
    const px = parseFloat(
      document.querySelector<HTMLElement>('.rs-map-view')?.style.getPropertyValue('--px') ?? '',
    );
    expect(vi.mocked(mapScene).mock.lastCall?.[5]).toMatchObject({
      sight: { top: 300 / px, height: 400 / px, pixel: px * 2 },
    });
  });

  it('walks the heroes to the step tapped, meets the monster there a moment, and only then goes on', async () => {
    const { onGo, effect, babble } = open(atFork);
    fireEvent.click(screen.getByRole('button', { name: toDetour }));
    expect(effect).toHaveBeenCalledWith(sounds.choose.url, sounds.choose.gain);
    expect(screen.getByRole('button', { name: toDetour })).toBeDisabled();
    const walk = walkSeconds(heroesAt(stepAt(atFork, 'bål')), heroesAt(stepAt(atFork, 'krat')));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(walk * 1000);
    });
    // There: the wild boar hops up cross with its voice, and a hero cries out, bracing; twice.
    expect(onGo).not.toHaveBeenCalled();
    expect(babble).toHaveBeenCalledWith(monsters.boar.voice, 2, undefined, 0);
    expect(babble).toHaveBeenCalledWith(voices.hero, 1, undefined, bracing);
    const again = motionTokens.meet.again;
    expect(babble).toHaveBeenCalledWith(monsters.boar.voice, 2, undefined, again);
    expect(babble).toHaveBeenCalledWith(voices.hero, 1, undefined, again + bracing);
    // The pin over the heroes goes as the camera closes in on them.
    expect(document.querySelector('.rs-party')).toHaveAttribute('data-meeting', 'true');
    await act(async () => {
      await vi.advanceTimersByTimeAsync(motionTokens.meet.seconds * 1000 - 1);
    });
    expect(onGo).not.toHaveBeenCalled();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1);
    });
    expect(onGo).toHaveBeenCalledWith('krat');
  });

  it('walks the heroes down the main road when its step is tapped', async () => {
    const { onGo } = open(atFork);
    fireEvent.click(screen.getByRole('button', { name: toMain }));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(2000);
    });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(motionTokens.meet.seconds * 1000);
    });
    expect(onGo).toHaveBeenCalledWith('siv');
  });

  it('goes on at once where no monster waits', async () => {
    const atChest: Journey = { ...atFork, at: 'krat', done: [...atFork.done, 'krat'] };
    const { onGo, babble } = open(atChest);
    fireEvent.click(screen.getByRole('button', { name: /kiste/i }));
    const walk = walkSeconds(heroesAt(stepAt(atChest, 'krat')), heroesAt(stepAt(atChest, 'kiste')));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(walk * 1000);
    });
    expect(onGo).toHaveBeenCalledWith('kiste');
    expect(babble).not.toHaveBeenCalled();
  });

  it('points a hand at the main road’s end only, the first time a child leads', () => {
    const { container, onSetOut } = open(atFork, true);
    const hands = container.querySelectorAll('.rs-hud > .rs-road-hand');
    expect(hands).toHaveLength(1);
    // Under the snake at the main road's end, its feet, not the wild boar on the detour.
    const snake = stepAt(atFork, 'siv');
    expect((hands[0] as HTMLElement).style.left).toBe(
      `calc(var(--px) * ${String(markOver(snake).x)})`,
    );
    expect((hands[0] as HTMLElement).style.top).toBe(`calc(var(--px) * ${String(snake.y + 16)})`);
    fireEvent.click(screen.getByRole('button', { name: toDetour }));
    expect(onSetOut).toHaveBeenCalledOnce();
    expect(container.querySelector('.rs-road-hand')).toBeNull();
  });

  it('takes the hand away at the first tap anywhere on the map', () => {
    const { container } = open(atFork, true);
    fireEvent.pointerDown(container.querySelector('.rs-map-scroll') as HTMLElement);
    expect(container.querySelector('.rs-road-hand')).toBeNull();
  });

  it('points no hand once the way is known', () => {
    const { container } = open(atFork);
    expect(container.querySelector('.rs-road-hand')).toBeNull();
  });

  it('names the way to a chest, a campfire, the pedlar, and the boss at the hollow tree', () => {
    for (const [at, name] of [
      ['krat', 'Gå hen til kisten'],
      ['kiste', 'Gå hen til kræmmeren'],
    ] as const) {
      const { unmount } = open({ ...atFork, at, done: [...atFork.done, at] });
      expect(screen.getByRole('button', { name })).toBeInTheDocument();
      unmount();
    }
    const { unmount } = open({ ...atFork, at: 'dam', done: ['hund', 'eng', 'blomster', 'dam'] });
    expect(
      screen.getByRole('button', { name: 'Gå hen til bålet og hvil jer' }),
    ).toBeInTheDocument();
    unmount();
    open({
      ...atFork,
      at: 'lysning',
      done: [...atFork.done, 'siv', 'kræmmer', 'svampe', 'lysning'],
    });
    expect(
      screen.getByRole('button', { name: 'Gå til det hule træ og kæmp mod kæmpeslimet' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('img', { name: '1 skridt til det hule træ' })).toBeInTheDocument();
  });

  it('shows where the heroes are with a pin of the leader’s face, which walks with them', () => {
    const { container } = open(atFork);
    const pin = container.querySelector('.rs-party');
    expect(pin?.querySelector('img')).toHaveAttribute('src', heroFaces.Knight);
    expect(pin).toHaveAttribute('data-walking', 'false');
    fireEvent.click(screen.getByRole('button', { name: toMain }));
    expect(container.querySelector('.rs-party')).toHaveAttribute('data-walking', 'true');
  });

  it('shows the hearts the heroes have left, carried from fight to fight', () => {
    const { unmount } = open({ ...atFork, wounds: 3 });
    expect(screen.getByRole('img', { name: 'Heltens hjerter: 3,5 af 5' })).toBeInTheDocument();
    unmount();
    // A heart jar gives a heart more; half a heart is always left.
    open({ ...atFork, wounds: 20, treasures: ['heartJar'] });
    expect(screen.getByRole('img', { name: 'Heltens hjerter: 0,5 af 6' })).toBeInTheDocument();
  });

  it('scrolls the map to the heroes as it is laid out, and with them as they set out', () => {
    const scrolled = vi.spyOn(Element.prototype, 'scrollTo');
    const observed: ResizeObserverCallback[] = [];
    const disconnect = vi.fn();
    const observe = vi.fn<(element: Element) => void>();
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: ResizeObserverCallback) {
          observed.push(callback);
        }
        observe = observe;
        disconnect = disconnect;
      },
    );
    const { unmount, container } = open(atFork);
    // The map's stage, as it is drawn wider, and its scroller, as only its height changes.
    expect(observe.mock.calls.map(([element]) => element)).toEqual(
      expect.arrayContaining([
        container.querySelector('.rs-map-stage'),
        container.querySelector('.rs-map-scroll'),
      ]),
    );
    for (const callback of observed) callback([], {} as ResizeObserver);
    expect(scrolled.mock.lastCall?.[0]).toMatchObject({ behavior: 'instant' });
    fireEvent.click(screen.getByRole('button', { name: toMain }));
    expect(scrolled.mock.lastCall?.[0]).toMatchObject({ behavior: 'smooth' });
    unmount();
    expect(disconnect).toHaveBeenCalled();
    // Laid out once more as it goes, the map is no longer there to scroll.
    scrolled.mockClear();
    for (const callback of observed) callback([], {} as ResizeObserver);
    expect(scrolled).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  it('names the unknown road in the cave, and how far it is to the silver hall', () => {
    open({
      ...startJourney(2, 2, 1),
      at: 'rødder',
      done: ['gang', 'rødder'],
      scene: 'map',
    });
    expect(
      screen.getByRole('button', { name: 'Tag den ukendte vej og se, hvad der venter' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('img', { name: '8 skridt til sølvsalen' })).toBeInTheDocument();
  });

  it('marks the monster at the fork that leaves a crystal, and shows the crystals in the belt', () => {
    const { container } = open({
      ...startJourney(2, 2, 1),
      at: 'rødder',
      done: ['gang', 'rødder'],
      scene: 'map',
      crystals: ['rescue', 'guard'],
    });
    expect(
      screen.getByRole('button', { name: /^Gå videre og kæmp mod .+, der har en krystal$/ }),
    ).toBeInTheDocument();
    // Both of the chapter's: at this fork and at the next.
    expect(container.querySelectorAll('.rs-map-crystal')).toHaveLength(2);
    expect(container.querySelectorAll('.rs-map-crystal[data-away="true"]')).toHaveLength(0);
    const belt = screen.getByRole('img', {
      name: 'Krystaller: Redningskrystallen og Hundekrystallen',
    });
    expect(belt.querySelectorAll('img')).toHaveLength(2);
    // Setting out to meet it, the other monster's crystal goes with it; its own stays.
    fireEvent.click(
      screen.getByRole('button', { name: /^Gå videre og kæmp mod .+, der har en krystal$/ }),
    );
    expect(container.querySelectorAll('.rs-map-crystal[data-away="true"]')).toHaveLength(1);
    expect(container.querySelectorAll('.rs-map-crystal[data-away="false"]')).toHaveLength(1);
  });

  it('keeps the crystal beside the monster met as it grows to its fight size', async () => {
    const journey = {
      ...startJourney(2, 2, 1),
      at: 'rødder',
      done: ['gang', 'rødder'],
      scene: 'map' as const,
    };
    const { container } = open(journey);
    const step = stepAt(journey, 'bæk');
    const mark = () => container.querySelector<HTMLElement>('.rs-map-crystal[data-away="false"]');
    const top = (met: boolean) =>
      `calc(var(--px) * ${String(crystalMarkAt(step as Parameters<typeof crystalMarkAt>[0], met).y)})`;
    // The snail is drawn at its own size on the map, and twice it in its fight.
    expect(top(true)).not.toBe(top(false));
    expect(mark()?.style.top).toBe(top(false));
    expect(mark()).toHaveAttribute('data-met', 'false');
    expect(container.querySelector('.rs-map-crystal-lying')).toBeNull();
    fireEvent.click(
      screen.getByRole('button', { name: /^Gå videre og kæmp mod .+, der har en krystal$/ }),
    );
    const walk = walkSeconds(heroesAt(stepAt(journey, 'rødder')), leaderAt(step, 2));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(walk * 1000 + 100);
    });
    expect(document.querySelector('.rs-map-view')).toHaveAttribute('data-meeting', 'true');
    expect(mark()?.style.top).toBe(top(true));
    // Met, its balloon goes while its cross sign shows over its head, one sign at a time.
    expect(mark()).toHaveAttribute('data-met', 'true');
    const css = readFileSync('src/games/regnespil/regnespil.css', 'utf8');
    expect(css).toMatch(
      /\.rs-map-crystal\[data-away='true'\],\s*\.rs-map-crystal\[data-met='true'\] \{\s*opacity: 0;/,
    );
    // In its place the crystal lies at the monster's feet, away from the heroes, so it stays in
    // sight with it through the meeting, and the camera keeps it in view.
    const lying = crystalLyingAt(step as Parameters<typeof crystalLyingAt>[0]);
    const gem = container.querySelector<HTMLElement>('.rs-map-crystal-lying');
    expect(gem).toHaveAttribute('src', crystalArt.mark.picture);
    expect(gem?.style.left).toBe(`calc(var(--px) * ${String(lying.x)})`);
    expect(gem?.style.top).toBe(`calc(var(--px) * ${String(lying.y)})`);
    const body = bodyOf(step as Parameters<typeof bodyOf>[0], true);
    expect(lying.x).toBe(body.x + body.width);
    expect(lying.y + crystalArt.mark.size).toBe(body.y + body.height);
    const box = meetingBox(
      step as Parameters<typeof meetingBox>[0],
      meetingAt(step as Parameters<typeof meetingAt>[0], 1),
    );
    expect(box.x + box.width).toBeGreaterThanOrEqual(lying.x + crystalArt.mark.size);
  });
});
