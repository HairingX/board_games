import { readFileSync } from 'node:fs';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { MotionConfig } from 'motion/react';
import type { ComponentProps } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import hourglass from '../../../assets/ninja-adventure/Items/Object/Hourglass.png';
import { fakeSoundBrowser } from '../../../tests/audio';
import { far, mille } from '../../../tests/family';
import type { Profile } from '../../family/family';
import { saves } from '../../lib/saves';
import { chimes } from '../../lib/sound/chimes';
import { SoundEngine } from '../../lib/sound/engine';
import { motionTokens } from '../../ui/motion';
import { wholeSide } from './ChooseOne';
import { fizzle, fuseSeconds, untimedSums } from './gnister';
import { Gnister, onwardRoom } from './Gnister';
import type { PlayerSettings } from './players';
import { sounds, sparkMusic, sparkSounds } from './sounds';
import {
  fuseAshPicture,
  fusePicture,
  jarFullPicture,
  lighterPictures,
  tunnelSheets,
} from './tunnel';
import { heroFaces } from './heroes';
import { economy } from './weapons';

const recordOf = (player: Profile) => `regnespil/${player.id}/gnister`;
const jarOf = 'regnespil/gnister/krukke/far+mille';
const jarAlone = 'regnespil/gnister/krukke/far';

beforeEach(() => {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
});

afterEach(async () => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  Reflect.deleteProperty(document, 'visibilityState');
  for (const key of [recordOf(far), recordOf(mille), jarOf, jarAlone]) await saves.remove(key);
});

const click = (name: string | RegExp) => {
  fireEvent.click(screen.getByRole('button', { name }));
};

/** Lets the clock run on, with what it sets off. */
async function pass(seconds: number): Promise<void> {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(seconds * 1000);
  });
}

/** What is saved under a key, once the writes under way have reached it. */
async function saved(key: string): Promise<unknown> {
  await act(async () => {
    for (let task = 0; task < 20; task += 1) {
      await new Promise((done) => {
        setImmediate(done);
      });
    }
  });
  return saves.read(key);
}

/** The app goes out of sight, or comes back. */
function sight(state: 'hidden' | 'visible'): void {
  Object.defineProperty(document, 'visibilityState', { value: state, configurable: true });
  act(() => {
    document.dispatchEvent(new Event('visibilitychange'));
  });
}

/**
 * The tunnel for Far, and Mille if she plays, with the sums made the same every time: Far at
 * level 8 runs at level 7, "12 · 2" (12 and 36 far off); Mille at level 2 runs at level 1,
 * "1 + 1" (1 and 3 close); at level 1 she runs with no fuse.
 */
async function open({
  players = [far],
  levels = [8],
  dog = false,
  lighter = 'flint',
  still = false,
  book,
}: {
  players?: readonly Profile[];
  levels?: readonly PlayerSettings['level'][];
  dog?: boolean;
  lighter?: 'flint' | 'tinderbox';
  still?: boolean;
  book?: ComponentProps<typeof Gnister>['book'];
} = {}) {
  const settings = levels.map((level, index): PlayerSettings => ({
    level,
    difficulty: index === 0 ? 'svær' : 'let',
    hero: 'Knight',
    owned: ['kølle'],
    weapon: 'kølle',
    coins: 0,
    economy,
    pets: [],
    pet: undefined,
  }));
  const engine = new SoundEngine(fakeSoundBrowser().browser);
  const effect = vi.spyOn(engine, 'effect').mockResolvedValue(undefined);
  const chime = vi.spyOn(engine, 'chime').mockReturnValue(undefined);
  const music = vi.spyOn(engine, 'music').mockReturnValue(undefined);
  const prepare = vi.spyOn(engine, 'prepareEffects').mockResolvedValue(undefined);
  const onBack = vi.fn();
  const tree = () => (
    <MotionConfig reducedMotion={still ? 'always' : 'never'}>
      <Gnister
        players={players}
        settings={settings}
        saveKey="regnespil"
        lighter={lighter}
        dog={dog}
        onBack={onBack}
        aside={<span>lyd</span>}
        random={() => 0}
        sound={engine}
        now={() => Date.now() / 1000}
        load={() => new Promise(() => undefined)}
        {...(book ? { book } : {})}
      />
    </MotionConfig>
  );
  const view = render(tree());
  /** The tunnel drawn again, as anything round it may have it be. */
  const again = () => {
    view.rerender(tree());
  };
  await screen.findByRole('heading', { name: 'Gnisttunnellen' });
  // Once its saves are read, the clock and its timers are the tests' own; the saves run on.
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
  const played = () => effect.mock.calls.map(([url, , after]) => [url, after ?? 0]);
  const chimed = () => chime.mock.calls.map(([made]) => made);
  return { effect, played, chimed, music, prepare, onBack, again };
}

/** Lights the fuse, and lets it catch. */
async function light(): Promise<void> {
  click('Tænd lunten');
  await pass(motionTokens.sparks.light);
}

const { right, wrong, result, race, wait } = motionTokens.sparks;
/** From the fuse burnt out to the sparks counted: the rocket fizzing, then flying and bursting. */
async function counted(): Promise<void> {
  await pass(wait);
  await pass(result);
}

describe('Gnister', () => {
  it('waits by the fuse, with the player’s own best, quietly, until it is lit', async () => {
    await saves.write(recordOf(far), { best: { 7: 12 }, total: 40 });
    const { prepare, onBack } = await open();
    expect(prepare).toHaveBeenCalledOnce();
    expect(screen.getByRole('status')).toHaveTextContent('Far');
    expect(screen.getByText('Nu er det Fars tur')).toBeInTheDocument();
    expect(screen.getByText('Bedste: 12')).toBeInTheDocument();
    expect(
      screen.getByRole('img', { name: 'Lunten brænder hen mod raketten' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Far: 0 gnister' })).toBeInTheDocument();
    expect(screen.getByText('lyd')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '24' })).not.toBeInTheDocument();
    click('Tilbage');
    expect(onBack).toHaveBeenCalledOnce();
  });

  it('lays the fuse as a thick twisted cord, its strands still as it burns', () => {
    const css = readFileSync('src/games/regnespil/regnespil.css', 'utf8');
    const rule = (selector: string) =>
      new RegExp(`\\n${selector.replace('.', '\\.')} \\{([^}]*)\\}`).exec(css)?.[1] ?? '';
    // Five of the stage's pixels thick, as the flame at its end is to scale, never a thin line.
    expect(rule('.rs-fuse')).toContain('height: calc(var(--px) * 5)');
    // Our own rope's strands tiled from the rocket's end, the end that does not burn away.
    expect(rule('.rs-fuse-cord')).toContain('background-position: right;');
    expect(rule('.rs-fuse-cord')).toContain('background-repeat: repeat-x;');
    // The ash a whole line, never dashed, which read as a dotted path along the floor, nor a
    // thin dark line, which read as a crack: our own charred twist, a pixel inside the cord.
    expect(rule('.rs-fuse::before')).toContain('inset: calc(var(--px) * 1) 0;');
    expect(rule('.rs-fuse::before')).toContain(
      'background: var(--pixel-fuse-ash) var(--ash) repeat-x left / calc(var(--px) * 4) 100%;',
    );
    // The flame burns through the fire's full frames, never its first, a tall pale bar.
    expect(css).toMatch(
      /@keyframes rs-fuse-flicker \{\s*from \{\s*background-position-x: calc\(var\(--px\) \* -32\);/,
    );
  });

  it('strikes the flint, and the first sum burns the fuse only once it catches', async () => {
    const { played, music } = await open();
    expect(screen.getByText('Ingen løb endnu')).toBeInTheDocument();
    const lighterPicture = screen.getByRole('button', { name: 'Tænd lunten' }).querySelector('img');
    expect(lighterPicture).toHaveAttribute('src', lighterPictures.flint);
    click('Tænd lunten');
    expect(music).toHaveBeenCalledWith(sparkMusic.url, sparkMusic.gain);
    expect(played()).toEqual([
      [sparkSounds.strike.url, 0],
      [sounds.crackle.url, motionTokens.sparks.light / 2],
    ]);
    expect(screen.getByRole('button', { name: 'Tænd lunten' })).toBeDisabled();
    await pass(motionTokens.sparks.light);
    expect(screen.getByRole('button', { name: '24' })).toBeInTheDocument();
    expect(document.querySelector('.rs-fuse-cord')).toHaveAttribute('data-burning', 'true');
    expect(document.querySelector('.rs-fuse-cord')?.getAttribute('style')).toContain(fusePicture);
    expect(document.querySelector('.rs-fuse')?.getAttribute('style')).toContain(fuseAshPicture);
  });

  it('lights it with the tinderbox once it is found', async () => {
    await open({ lighter: 'tinderbox' });
    const lighterPicture = screen.getByRole('button', { name: 'Tænd lunten' }).querySelector('img');
    expect(lighterPicture).toHaveAttribute('src', lighterPictures.tinderbox);
  });

  it('catches a spark for a right answer, and shows the right answer kindly for a wrong one', async () => {
    const { played, chimed, effect } = await open({ dog: true });
    await light();
    effect.mockClear();
    click('24');
    expect(chimed()).toEqual([chimes.right]);
    expect(played()).toEqual([[sparkSounds.caught.url, motionTokens.sparks.dash]]);
    expect(screen.getByRole('img', { name: 'Far: 1 gnist' })).toBeInTheDocument();
    // The sum answered stays while it shows how it went, though the next is drawn.
    expect(screen.getByRole('button', { name: '24' })).toHaveAttribute('data-state', 'right');
    await pass(right);
    expect(screen.getByRole('button', { name: '24' })).not.toHaveAttribute('data-state');
    effect.mockClear();
    click('36');
    expect(chimed()).toEqual([chimes.right, chimes.far]);
    expect(played()).toEqual([[sparkSounds.sputter.url, 0]]);
    expect(screen.getByText('Det rigtige svar er 24.')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Far: 1 gnist' })).toBeInTheDocument();
    await pass(wrong);
    expect(screen.queryByText('Det rigtige svar er 24.')).not.toBeInTheDocument();
    // Four sparks along a stretch, then a cut to the next.
    for (let caught = 2; caught <= 5; caught += 1) {
      click('24');
      await pass(right);
    }
    expect(screen.getByRole('img', { name: 'Far: 5 gnister' })).toBeInTheDocument();
    // The dog cheers with the hero as the rocket goes up, the sparks not caught fizzling out.
    effect.mockClear();
    await pass(fuseSeconds);
    expect(played().slice(0, 2)).toEqual([
      [sparkSounds.sputter.url, 0],
      [sparkSounds.launch.url, wait],
    ]);
  });

  it('sends the rocket up when the fuse is out, keeping the record at once, then counts', async () => {
    await saves.write(jarOf, 100);
    const { played, effect } = await open({ players: [far, mille], levels: [8, 2] });
    await light();
    click('24');
    await pass(right);
    effect.mockClear();
    // A sum left waiting burns the fuse to the rocket.
    await pass(fuseSeconds);
    const { launch } = motionTokens.sparks;
    // The sparks not caught fizzle out; the flame at the rocket, it stands fizzing a moment,
    // and only then goes up.
    expect(played()).toEqual([
      [sparkSounds.sputter.url, 0],
      [sparkSounds.launch.url, wait],
      [sparkSounds.pop.url, wait + launch],
      [sparkSounds.pop.url, wait + launch + 0.4],
      [sparkSounds.pop.url, wait + launch + 0.8],
    ]);
    expect(await saved(recordOf(far))).toEqual({ best: { 7: 1 }, total: 1 });
    expect(await saved(jarOf)).toBe(101);
    // The sum and its answers are gone at once, the pack's hourglass in their place, so it is
    // plain the time is out, and never a second rocket beside the one going up on the stage;
    // the run counted, and the way on waits unseen.
    expect(document.querySelector('.rs-spark-sum')).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Tiden er gået. Raketten letter!');
    const off = document.querySelector<HTMLElement>('.rs-spark-off');
    expect(off?.querySelectorAll('img')).toHaveLength(1);
    expect(off?.querySelector('img')).toHaveAttribute('src', hourglass);
    expect(document.querySelector(`.rs-panel img[src="${tunnelSheets.rocket}"]`)).toBeNull();
    // The player's plate stays put in the corner as the camera closes in on the rocket.
    expect(
      document.querySelector('.rs-hud[data-front="true"] .rs-spark-plate'),
    ).toBeInTheDocument();
    // At a whole number of the phone's pixels to each of the hourglass's, as tall as the room.
    expect(off?.querySelector('img')?.style.height).toBe(
      `${String(wholeSide({ art: 16, room: 88 }))}px`,
    );
    expect(screen.queryByText('Sikke et løb!')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { hidden: true, name: 'Videre' })).toHaveAttribute(
      'data-waiting',
      'true',
    );
    expect(screen.queryByText('Ny rekord!')).not.toBeInTheDocument();
    // The fuse burnt to the rocket, its flame there, until the rocket goes up.
    expect(document.querySelector('.rs-fuse-cord')).toHaveAttribute('data-racing', 'false');
    expect(document.querySelector('.rs-fuse-flame')).toBeInTheDocument();
    await pass(wait);
    // Gone up, nothing of the fuse is left on the floor, not even its outline.
    expect(document.querySelector('.rs-fuse')).not.toBeInTheDocument();
    // The rocket flown on the stage, the run is counted where it stood.
    expect(document.querySelector('.rs-spark-off')).not.toBeInTheDocument();
    expect(screen.getByText('Sikke et løb!')).toBeInTheDocument();
    effect.mockClear();
    await pass(result);
    expect(screen.getByText('Sikke et løb!')).toBeInTheDocument();
    expect(screen.getByText(/fangede 1 gnist$/)).toBeInTheDocument();
    // Who ran, by their face, and what the run won as pictures, a star for each spark caught;
    // the way on shows the next runner's face, so it is plain whose turn comes.
    const count = document.querySelector('.rs-spark-count');
    expect(count?.querySelectorAll('.rs-spark-caught .rs-spark-star')).toHaveLength(1);
    // Their number pops in after the last star, never before, so the two always agree.
    expect(count?.querySelector('.rs-spark-sum')).toHaveTextContent('1');
    expect(
      count?.querySelector<HTMLElement>('.rs-spark-sum')?.style.getPropertyValue('--count'),
    ).toBe('1');
    expect(readFileSync('src/games/regnespil/regnespil.css', 'utf8')).toMatch(
      /\.rs-spark-sum \{\s*animation: rs-spark-pop var\(--duration-spark-pop\) var\(--ease-spring\)\s*calc\(var\(--count\) \* var\(--duration-spark-apart\)\) backwards;/,
    );
    expect(count?.querySelector('img')).toHaveAttribute('src', heroFaces.Knight);
    expect(screen.getByRole('button', { name: 'Videre' }).querySelector('img')).toHaveAttribute(
      'src',
      heroFaces.Knight,
    );
    // Large enough to tell whose turn comes, at whole pixels: the face's 38 drawn about 58 px.
    expect(screen.getByRole('button', { name: 'Videre' }).querySelector('img')?.style.width).toBe(
      `${String(wholeSide({ art: 38, room: onwardRoom }))}px`,
    );
    expect(wholeSide({ art: 38, room: onwardRoom }, 2)).toBe(57);
    expect(screen.getByText('Ny rekord!')).toBeInTheDocument();
    expect(played()).toEqual([[sounds.victory.url, 0]]);
    // Mille's turn: her own run, with the sums one level below hers.
    click('Videre');
    expect(screen.getByText('Nu er det Milles tur')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Mille: 0 gnister' })).toBeInTheDocument();
    await light();
    click('3');
    expect(screen.getByText('Tæt på. Det rigtige svar er 2.')).toBeInTheDocument();
    await pass(wrong);
    click('2');
    await pass(right);
    await pass(fuseSeconds);
    await counted();
    expect(screen.getByText('Ny rekord!')).toBeInTheDocument();
    // After the last runner, the way on leads to the jar, and shows it.
    expect(screen.getByRole('button', { name: 'Videre' }).querySelector('img')).toHaveAttribute(
      'src',
      jarFullPicture,
    );
    expect(screen.getByRole('button', { name: 'Videre' }).querySelector('img')?.style.height).toBe(
      `${String(wholeSide({ art: 16, room: onwardRoom }))}px`,
    );
    click('Videre');
    // The end: everyone in seat order, and the jar the players fill together.
    // One line each: the sparks as a star and a number, said in words.
    expect(screen.getAllByRole('listitem').map((line) => line.textContent)).toEqual([
      'Far11 gnistNy rekord!',
      'Mille11 gnistNy rekord!',
    ]);
    expect(screen.getByRole('img', { name: '102 gnister i krukken' })).toBeInTheDocument();
    // Every spark in the jar is seen: two jars filled stand beside it, and the two in it are this
    // game's, flying in from the hero.
    const sparks = [...document.querySelectorAll('.rs-jar-spark')];
    expect(sparks.map((spark) => spark.getAttribute('data-fresh'))).toEqual(['true', 'true']);
    expect(document.querySelectorAll('.rs-jar-shelf')).toHaveLength(2);
    expect(document.querySelector('.rs-jar-more')).not.toBeInTheDocument();
    // What they caught together heads the panel, never a plate laid over the scene.
    const sum = screen.getByText('Sammen: 2');
    expect(sum.closest('.rs-spark-result')).toBeInTheDocument();
    expect(sum.closest('.rs-jar-place')).not.toBeInTheDocument();
    // The jar and what stands by it placed in the stage's pixels, each where it is put, so the
    // jar keeps its size beside the heroes, never stretched over the whole tunnel.
    expect(readFileSync('src/games/regnespil/regnespil.css', 'utf8')).toMatch(
      /\n\.rs-jar,\n\.rs-jar-shelf,\n\.rs-jar-more,\n\.rs-jar-spark \{\n {2}position: absolute;\n\}/,
    );
    expect(await saved(recordOf(mille))).toEqual({ best: { 1: 1 }, total: 1 });
    click('Løb igen');
    expect(screen.getByText('Nu er det Fars tur')).toBeInTheDocument();
    expect(screen.getByText('Bedste: 1')).toBeInTheDocument();
  });

  it('counts quietly against the best when it is not beaten, and says nothing of none', async () => {
    await saves.write(recordOf(far), { best: { 7: 12 }, total: 40 });
    await saves.write(jarAlone, 230);
    const { played, effect } = await open();
    await light();
    await pass(fuseSeconds);
    effect.mockClear();
    await counted();
    expect(screen.getByText('Din bedste: 12')).toBeInTheDocument();
    expect(screen.queryByText('Ny rekord!')).not.toBeInTheDocument();
    expect(played()).toEqual([]);
    click('Videre');
    expect(screen.getByRole('listitem')).toHaveTextContent('Far00 gnister');
    // No spark flies this time: the thirty in the jar lie there, three of the four jars filled
    // stand beside it, and the fourth is counted.
    const sparks = [...document.querySelectorAll('.rs-jar-spark')];
    expect(sparks).toHaveLength(30);
    expect(sparks.filter((spark) => spark.getAttribute('data-fresh') === 'true')).toHaveLength(0);
    expect(document.querySelectorAll('.rs-jar-shelf')).toHaveLength(3);
    expect(document.querySelector('.rs-jar-more')).toHaveTextContent('+1');
    // Played alone, the jar is not shared out.
    expect(screen.queryByText(/Sammen/)).not.toBeInTheDocument();
    click('Løb igen');
    await light();
    await pass(fuseSeconds);
    await counted();
    expect(screen.queryByText(/Din bedste/)).toBeInTheDocument();
  });

  it('says nothing of a best when there is none and no spark was caught', async () => {
    await open();
    await light();
    await pass(fuseSeconds);
    await counted();
    expect(screen.getByText(/fangede 0 gnister$/)).toBeInTheDocument();
    expect(screen.queryByText(/Din bedste|Ny rekord/)).not.toBeInTheDocument();
  });

  it('burns a little of the fuse at once for a wrong answer, by difficulty', async () => {
    await open();
    await light();
    // Far plays at Svær: an answer far off burns six seconds more.
    await pass(fuseSeconds - fizzle.svær.far - 1);
    click('12');
    // While it shows, the run goes on; one second left after it, too little for another sum.
    expect(screen.queryByText('Sikke et løb!')).not.toBeInTheDocument();
    await pass(wrong);
    // The hourglass where the sum was, as the flame races to the rocket on the stage.
    expect(screen.getByText('Tiden er gået. Raketten letter!')).toBeInTheDocument();
    expect(document.querySelector('.rs-fuse-cord')).toHaveAttribute('data-racing', 'true');
    expect(screen.getByRole('button', { hidden: true, name: 'Videre' })).toHaveAttribute(
      'data-waiting',
      'true',
    );
    // The flame races along the last second to the rocket, which goes up and bursts.
    await pass(race);
    await counted();
    expect(screen.getByRole('button', { name: 'Videre' })).toHaveAttribute('data-waiting', 'false');
  });

  it('sends the rocket up after the answer that burnt the last of the fuse, never while it shows', async () => {
    const { played, effect } = await open();
    await light();
    await pass(fuseSeconds - 2);
    effect.mockClear();
    click('36');
    // While the answer shows how it went, the fuse is held where it was and the rocket stands.
    const cord = () => document.querySelector<HTMLElement>('.rs-fuse-cord');
    expect(screen.getByRole('button', { name: '36' })).toHaveAttribute('data-state', 'far');
    expect(Number(cord()?.style.getPropertyValue('--left'))).toBeCloseTo(2 / 60);
    expect(cord()).toHaveAttribute('data-racing', 'false');
    expect(played().map(([url]) => url)).not.toContain(sparkSounds.launch.url);
    await pass(wrong);
    // Then no answer is coloured any more, and the flame races along the rest to the rocket,
    // which fizzes a moment and goes up.
    expect(screen.queryByRole('button', { name: '36' })).not.toBeInTheDocument();
    expect(cord()).toHaveAttribute('data-racing', 'true');
    expect(Number(cord()?.style.getPropertyValue('--from'))).toBeCloseTo(2 / 60);
    expect(cord()?.style.getPropertyValue('--left')).toBe('0');
    expect(played()).toContainEqual([sparkSounds.launch.url, race + wait]);
    await pass(race + wait);
    expect(document.querySelector('.rs-fuse')).not.toBeInTheDocument();
    await pass(result);
    expect(screen.getByText('Sikke et løb!')).toBeInTheDocument();
  });

  it('races the flame along the stretch a wrong answer burns, as it shows', async () => {
    await open();
    await light();
    await pass(30);
    click('36');
    const cord = document.querySelector<HTMLElement>('.rs-fuse-cord');
    expect(cord).toHaveAttribute('data-racing', 'true');
    expect(Number(cord?.style.getPropertyValue('--from'))).toBeCloseTo(30 / 60);
    expect(Number(cord?.style.getPropertyValue('--left'))).toBeCloseTo(24 / 60);
    const css = readFileSync('src/games/regnespil/regnespil.css', 'utf8');
    expect(css).toMatch(/\[data-racing='true'\] \{\s*animation: rs-fuse-race var\(--race\)/);
  });

  it('ends the run after an answer that leaves too little fuse for another sum', async () => {
    const { played, effect } = await open();
    await light();
    // Seven seconds left; a wrong answer far off at Svær burns six of them.
    await pass(fuseSeconds - 7);
    click('36');
    effect.mockClear();
    await pass(wrong);
    // No new sum comes to answer as the rocket goes up: the last one fades, and it goes.
    expect(document.querySelector('.rs-spark-sum')).not.toBeInTheDocument();
    expect(played()).toContainEqual([sparkSounds.launch.url, race + wait]);
    // The flame races from what was left to the rocket.
    const cord = document.querySelector<HTMLElement>('.rs-fuse-cord');
    expect(Number(cord?.style.getPropertyValue('--from'))).toBeCloseTo(1 / 60);
    await pass(race + wait);
    await pass(result);
    expect(screen.getByText('Sikke et løb!')).toBeInTheDocument();
  });

  it('fizzles nothing more as the run ends when the last spark of a stretch went out already', async () => {
    const { played, effect } = await open();
    await light();
    for (let caught = 1; caught <= 3; caught += 1) {
      click('24');
      await pass(right);
    }
    // The fourth spark fizzles at a wrong answer; wrong answers burn the fuse until it ends.
    let launched = false;
    for (let tries = 0; tries < 20 && !launched; tries += 1) {
      effect.mockClear();
      click('36');
      await pass(wrong);
      launched = played().some(([url]) => url === sparkSounds.launch.url);
    }
    expect(launched).toBe(true);
    // Only the answer's own sputter: no spark was left to fizzle out.
    expect(played().filter(([url]) => url === sparkSounds.sputter.url)).toHaveLength(1);
  });

  it('counts nothing for an answer tapped once the fuse is out', async () => {
    const { played, effect } = await open();
    await light();
    effect.mockClear();
    // The clock has passed the fuse's end before its timer has run.
    vi.setSystemTime(Date.now() + (fuseSeconds + 1) * 1000);
    click('24');
    expect(played()[1]).toEqual([sparkSounds.launch.url, wait]);
    await counted();
    expect(screen.getByText(/fangede 0 gnister$/)).toBeInTheDocument();
  });

  it('stops the fuse while the app is out of sight, and burns on when it is back', async () => {
    await open();
    await light();
    sight('hidden');
    await pass(fuseSeconds * 2);
    expect(screen.queryByText('Sikke et løb!')).not.toBeInTheDocument();
    sight('visible');
    expect(document.querySelector('.rs-fuse-cord')).toHaveAttribute('data-burning', 'true');
    // An answer while out of sight: the next sum waits, unburnt, until the app is back.
    click('24');
    sight('hidden');
    await pass(right);
    expect(document.querySelector('.rs-fuse-cord')).toHaveAttribute('data-burning', 'false');
    await pass(fuseSeconds * 2);
    sight('visible');
    expect(document.querySelector('.rs-fuse-cord')).toHaveAttribute('data-burning', 'true');
    await pass(fuseSeconds);
    await counted();
    expect(screen.getByText(/fangede 1 gnist$/)).toBeInTheDocument();
  });

  it('comes back into sight before the fuse is lit without lighting it', async () => {
    await open();
    sight('hidden');
    sight('visible');
    expect(screen.getByRole('button', { name: 'Tænd lunten' })).toBeEnabled();
  });

  it('runs a player at level 1 without a fuse, a set number of sums', async () => {
    const { played, effect } = await open({ players: [mille], levels: [1] });
    expect(screen.queryByRole('img', { name: 'Lunten brænder hen mod raketten' })).toBeNull();
    click('Løb!');
    expect(played()).toEqual([]);
    await pass(fuseSeconds * 3);
    for (let sum = 1; sum <= untimedSums; sum += 1) {
      effect.mockClear();
      click(sum % 2 === 0 ? '3' : '2');
      await pass(sum % 2 === 0 ? wrong : right);
    }
    expect(played()).toContainEqual([sparkSounds.launch.url, wait]);
    await counted();
    expect(
      screen.getByText(`Mille fangede ${String(untimedSums / 2)} gnister`),
    ).toBeInTheDocument();
  });

  it('colours how an answer went the moment its words show, and lays the ash where the fuse burnt', () => {
    const css = readFileSync('src/games/regnespil/regnespil.css', 'utf8');
    expect(css).toMatch(
      /task-choice\[data-state='far'\] \{\s*text-shadow: none;\s*transition: none;/,
    );
    // The whole way from where the fuse was lit to the rocket is seen, the burnt part as ash.
    expect(css).toMatch(
      /\.rs-fuse::before \{[^}]*inset: [^}]*var\(--pixel-fuse-ash\) var\(--ash\)/,
    );
    expect(css).not.toMatch(/rs-spark-rocket/);
  });

  it('keeps the burning cord as it was lit however often the tunnel is drawn again', async () => {
    const { again } = await open();
    await light();
    const cord = () => document.querySelector<HTMLElement>('.rs-fuse-cord');
    expect(cord()?.style.getPropertyValue('--left')).toBe('1');
    expect(cord()?.style.getPropertyValue('--burn')).toBe(`${String(fuseSeconds)}s`);
    await pass(15);
    again();
    // Drawn again mid-burn, the running animation's start and time stay; it burns on as lit.
    expect(cord()?.getAttribute('data-burning')).toBe('true');
    expect(cord()?.style.getPropertyValue('--left')).toBe('1');
    expect(cord()?.style.getPropertyValue('--burn')).toBe(`${String(fuseSeconds)}s`);
  });

  it('shortens the fuse a second at a time, never gliding, with motion reduced', async () => {
    await open({ still: true });
    await light();
    const cord = () => document.querySelector<HTMLElement>('.rs-fuse-cord');
    const left = () => Number(cord()?.style.getPropertyValue('--left'));
    expect(left()).toBe(1);
    await pass(15);
    expect(left()).toBeCloseTo(0.75);
    click('24');
    await pass(right);
    await pass(1);
    expect(left()).toBeCloseTo(44 / 60);
  });

  describe('with the rule book', () => {
    const book = { reach: { chapter: 1, dog: false } };
    const burning = () => document.querySelector('.rs-fuse-cord')?.getAttribute('data-burning');
    const now = () => screen.getByRole('complementary', { name: 'Lige nu' }).textContent;

    beforeEach(() => {
      vi.spyOn(window.history, 'back').mockImplementation(() => undefined);
    });
    afterEach(() => {
      window.history.replaceState(null, '');
    });

    it('stops the fuse while it is open, and burns on from where it stood once it is closed', async () => {
      await open({ book });
      await light();
      await pass(10);
      click('Sådan spiller I');
      expect(now()).toBe('Lige nuGnisttunnellenFars løb. Lunten venter, mens bogen er åben.');
      expect(burning()).toBe('false');
      await pass(fuseSeconds * 2);
      expect(screen.queryByText('Sikke et løb!')).not.toBeInTheDocument();
      // Out of sight and back while it is open, the fuse still waits.
      sight('hidden');
      sight('visible');
      expect(burning()).toBe('false');
      click('Luk reglerne');
      expect(burning()).toBe('true');
      await pass(fuseSeconds - 10 - 1);
      expect(screen.queryByText('Sikke et løb!')).not.toBeInTheDocument();
      await pass(1);
      await counted();
      expect(screen.getByText('Sikke et løb!')).toBeInTheDocument();
    });

    it('holds the next sum unburnt while it is open, and closed out of sight burns nothing', async () => {
      await open({ book });
      await light();
      click('24');
      click('Sådan spiller I');
      await pass(right);
      expect(burning()).toBe('false');
      sight('hidden');
      click('Luk reglerne');
      expect(burning()).toBe('false');
      sight('visible');
      expect(burning()).toBe('true');
    });

    it('waits before the fuse is lit, and says when a run has no fuse, and when all have run', async () => {
      await open({ players: [mille], levels: [1], book });
      click('Sådan spiller I');
      expect(now()).toContain('Ingen lunte på niveau 1');
      click('Luk reglerne');
      expect(screen.getByRole('button', { name: 'Løb!' })).toBeEnabled();
      click('Løb!');
      for (let sum = 1; sum <= untimedSums; sum += 1) {
        click('2');
        await pass(right);
      }
      await counted();
      click('Videre');
      click('Sådan spiller I');
      expect(now()).toContain('Alle har løbet. Gnisterne er i krukken.');
    });
  });
});
