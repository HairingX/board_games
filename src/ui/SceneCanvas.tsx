import { useReducedMotionConfig } from 'motion/react';
import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import {
  drawScene,
  drawnView,
  filling,
  stageSize,
  type Draw,
  type Scene,
} from '../lib/scene/scene';
import './SceneCanvas.css';

/** Loads a picture for drawing; the tests give their own. */
export type LoadPicture = (url: string) => Promise<CanvasImageSource>;

/**
 * The pictures the browser has loaded, by address, kept so a scene drawn again from them, as a
 * fight after the map, has them on its first frame rather than a dark stage while they load.
 */
const loadedPictures = new Map<string, CanvasImageSource>();

/** Loads a picture with the browser, from an image element `make` gives, or the one it has. */
export function loadPicture(
  url: string,
  make: () => HTMLImageElement = () => new Image(),
): Promise<CanvasImageSource> {
  const known = loadedPictures.get(url);
  if (known !== undefined) return Promise.resolve(known);
  return new Promise((resolve, reject) => {
    const picture = make();
    picture.onload = () => {
      loadedPictures.set(url, picture);
      resolve(picture);
    };
    picture.onerror = () => {
      reject(new Error(`The picture ${url} could not be loaded.`));
    };
    picture.src = url;
  });
}

/**
 * Draws what is to be drawn, enlarged by the whole number given, every pixel sharp; through the
 * camera's view, enlarged as many times again from its corner (`corner`, in the stage's pixels).
 */
export function paint(
  context: CanvasRenderingContext2D,
  draws: readonly Draw[],
  pictures: ReadonlyMap<string, CanvasImageSource>,
  size: { width: number; height: number },
  scale: number,
  view: { zoom: number; corner: { x: number; y: number } } = {
    zoom: 1,
    corner: { x: 0, y: 0 },
  },
): void {
  const k = scale * view.zoom;
  // Taken from nought, so a corner at nought gives nought, not a signed one.
  const left = 0 - view.corner.x * k;
  const top = 0 - view.corner.y * k;
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.clearRect(0, 0, size.width * scale, size.height * scale);
  context.setTransform(k, 0, 0, k, left, top);
  context.imageSmoothingEnabled = false;
  for (const { sheet, cut, x, y, turn, grow, flip, opacity } of draws) {
    const picture = pictures.get(sheet);
    if (!picture) continue;
    context.globalAlpha = opacity ?? 1;
    const { width, height } = cut;
    if (turn === undefined && grow === undefined && !flip) {
      context.drawImage(picture, cut.x, cut.y, width, height, x, y, width, height);
      continue;
    }
    // Grown about its feet, mirrored, and turned about its middle by quarter turns, which keep
    // every pixel on the grid: a monster swelling or spinning, a figure knocked over.
    const size = grow ?? 1;
    const mirror = flip ? -1 : 1;
    const sin = Math.round(Math.sin(((turn ?? 0) * Math.PI) / 2));
    const cos = Math.round(Math.cos(((turn ?? 0) * Math.PI) / 2));
    const middle = { x: x + width / 2, y: y + height - (height * size) / 2 };
    context.setTransform(
      k * cos * size * mirror,
      k * sin * size * mirror,
      -k * sin * size,
      k * cos * size,
      middle.x * k + left,
      middle.y * k + top,
    );
    context.drawImage(picture, cut.x, cut.y, width, height, -width / 2, -height / 2, width, height);
    context.setTransform(k, 0, 0, k, left, top);
  }
}

/**
 * The phone's own pixels to one of the page's, exactly as the browser has it: fractional on
 * most Android phones (2.625, 2.8125, 3.75), and changed when the display's size or the zoom
 * is, which the browser tells as a change of the resolution.
 */
function useRatio(): number {
  const [ratio, setRatio] = useState(() => window.devicePixelRatio);
  useEffect(() => {
    const query = window.matchMedia(`(resolution: ${String(ratio)}dppx)`);
    const change = () => {
      setRatio(window.devicePixelRatio);
    };
    query.addEventListener('change', change);
    return () => {
      query.removeEventListener('change', change);
    };
  }, [ratio]);
  return ratio;
}

/**
 * A box's size in the phone's own pixels: its size on the page, as the browser lays it out to
 * a fraction of a pixel, times the ratio; until the browser has told it, as the box has it.
 */
function devicePixels(
  entry: ResizeObserverEntry | undefined,
  box: HTMLElement,
  ratio: number,
): { across: number; down: number } {
  const { width, height } = entry?.contentRect ?? {
    width: box.clientWidth,
    height: box.clientHeight,
  };
  return { across: width * ratio, down: height * ratio };
}

/**
 * How the stage is drawn on the phone: how many of its own pixels each of the stage's pixels is
 * at no enlargement (`scale`), and the canvas's size in them (`across`, `down`).
 */
interface Drawing {
  scale: number;
  across: number;
  down: number;
  /** Whether the box has been measured, rather than guessed at before it is laid out. */
  measured?: true;
}

/**
 * How the stage is drawn in the box: each of its pixels the largest whole number of the phone's
 * own that fits the box's width, and with `fit` "box" its height too, at least 1, the canvas the
 * stage's size; or, with `fit` "fill", the canvas filling the box to a whole one of the phone's
 * pixels, each of the stage's pixels the smallest whole number that covers it, so the camera shows
 * as much of the stage as the box has room for and never past its edges. Counted in the phone's
 * pixels at its exact ratio, not the page's, so every pixel is the same whole number of the
 * phone's, sharp and even, on every phone.
 */
function useDrawing(
  box: HTMLElement | null,
  size: { width: number; height: number },
  ratio: number,
  fit: Fit,
): Drawing {
  const { width, height } = size;
  const first = Math.max(1, Math.round(ratio));
  const [drawing, setDrawing] = useState<Drawing>({
    scale: first,
    across: width * first,
    down: height * first,
  });
  // Measured before the page is first shown, and as the box changes, so the canvas is never
  // shown at a size it is about to leave, cleared as it is resized.
  useLayoutEffect(() => {
    if (!box) return;
    const measure = (entry?: ResizeObserverEntry) => {
      const { across, down } = devicePixels(entry, box, ratio);
      if (fit === 'fill') {
        const filled = {
          across: Math.max(1, Math.floor(across)),
          down: Math.max(1, Math.floor(down)),
        };
        const { scale } = filling({ width, height }, filled.across, filled.down);
        setDrawing({ scale, ...filled, measured: true });
        return;
      }
      const wide = across / width;
      const high = fit === 'box' ? down / height : wide;
      const scale = Math.max(1, Math.floor(Math.min(wide, high)));
      setDrawing({ scale, across: width * scale, down: height * scale, measured: true });
    };
    measure();
    const observer = new ResizeObserver((entries) => {
      measure(entries[0]);
    });
    observer.observe(box);
    return () => {
      observer.disconnect();
    };
  }, [box, width, height, ratio, fit]);
  return drawing;
}

/**
 * Whether the stage fills the box's width, fits inside the box both ways, or fills the box with
 * as much of the stage as it has room for.
 */
type Fit = 'width' | 'box' | 'fill';

/** The scene's pictures, by name, once every one has loaded. */
/** Every one of the scene's pictures, by name, if the browser has loaded them all already. */
function loadedFor(
  sheets: Readonly<Record<string, string>>,
): ReadonlyMap<string, CanvasImageSource> | undefined {
  const found = Object.entries(sheets).flatMap(([name, url]) => {
    const picture = loadedPictures.get(url);
    return picture === undefined ? [] : [[name, picture] as const];
  });
  return found.length === Object.keys(sheets).length ? new Map(found) : undefined;
}

function usePictures(
  sheets: Readonly<Record<string, string>>,
  load: LoadPicture,
): ReadonlyMap<string, CanvasImageSource> | undefined {
  // Those the browser has already loaded are there from the first frame.
  const [pictures, setPictures] = useState(() =>
    load === loadPicture ? loadedFor(sheets) : undefined,
  );
  useEffect(() => {
    let current = true;
    void Promise.all(
      Object.entries(sheets).map(async ([name, url]) => [name, await load(url)] as const),
    )
      .then((loaded) => {
        if (current) setPictures(new Map(loaded));
      })
      .catch(() => undefined);
    return () => {
      current = false;
    };
  }, [sheets, load]);
  return pictures;
}

interface Props {
  scene: Scene;
  /** The address of each picture the scene names. */
  sheets: Readonly<Record<string, string>>;
  /** What the scene shows, said to those who cannot see it. */
  label: string;
  load?: LoadPicture;
  /**
   * What lies over the scene, such as a game's hearts and name plates, placed in the stage's
   * own pixels with the custom property `--px`, the size of one of them on the page.
   */
  overlay?: ReactNode;
  /**
   * What lies in front of the scene and stays put while the camera moves, as a film's dialog
   * box, placed in the stage's pixels with `--px` too.
   */
  front?: ReactNode;
  /**
   * "width" (the default) to fill the box's width, the box as tall as the stage then is;
   * "box" to fit inside a box whose height is set from outside, as a screen with little
   * height makes it, smaller on a low phone; "fill" to fill a box whose size is set from
   * outside, showing as much of the stage as it has room for, as a film does.
   */
  fit?: Fit;
  /**
   * Told the stage's size on the page whenever it changes: its width and one of its pixels,
   * for what lies beside the scene and must line up with it, as the map's plates.
   */
  onFrame?: (frame: { width: number; pixel: number }) => void;
  /** Told once every picture the scene names is loaded and it can be drawn, as a film waits for. */
  onReady?: () => void;
}

/**
 * A scene of the puppet theatre, drawn on a canvas: each of its pixels a whole number of the
 * phone's own pixels, as many as fill the width, and drawn again only when the picture
 * changes, so it costs the battery little. Its clock is the page's (`performance.now()`, in seconds), so a
 * screen can start an act at the moment it happens. With reduced motion on, nothing moves.
 */
export function SceneCanvas({
  scene,
  sheets,
  label,
  load = loadPicture,
  overlay,
  front,
  fit = 'width',
  onFrame,
  onReady,
}: Props) {
  const [box, setBox] = useState<HTMLDivElement | null>(null);
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null);
  /** What shines through the light, as eyes in the dark, drawn on a canvas of its own over it. */
  const [glowing, setGlowing] = useState<HTMLCanvasElement | null>(null);
  const glows =
    (scene.effects ?? []).some((effect) => effect.glow === true) ||
    scene.figures.some((figure) => figure.lit === true) ||
    scene.signsShine === true;
  /** What lies over the scene, moved with the camera. */
  const [layer, setLayer] = useState<HTMLDivElement | null>(null);
  const size = stageSize(scene);
  const ratio = useRatio();
  const { scale, across, down, measured } = useDrawing(box, size, ratio, fit);
  const pictures = usePictures(sheets, load);
  const still = useReducedMotionConfig() === true;
  /**
   * One of the stage's pixels on the page: a fraction of the page's pixels where the phone's
   * ratio is one, as the browser lays it on the phone's own.
   */
  const pixel = scale / ratio;

  const framed = useEffectEvent((width: number, at: number) => {
    onFrame?.({ width, pixel: at });
  });
  // Told only once the box is measured, and before the page is shown, so what lines up with the
  // scene, as the map's hearts, is never first drawn at the guessed size and then jumps.
  useLayoutEffect(() => {
    if (measured) framed(size.width * pixel, pixel);
  }, [size.width, pixel, measured]);

  const drawable = useEffectEvent(() => {
    onReady?.();
  });
  useEffect(() => {
    if (pictures) drawable();
  }, [pictures]);

  // Drawn before the page is shown, so a canvas just resized, and so cleared, is never seen blank.
  useLayoutEffect(() => {
    if (!canvas || !layer || !pictures) return;
    const context = canvas.getContext('2d');
    if (!context) return;
    const pen = context;
    const glowPen = glowing?.getContext('2d') ?? null;
    const loaded = pictures;
    const over = layer;
    /** How much of the stage the canvas shows at no enlargement, in its pixels. */
    const shown = { width: across / scale, height: down / scale };
    let frame = 0;
    let drawn = '';
    function tick(now: number): void {
      const draws = drawScene(scene, now / 1000, still);
      const view = drawnView(scene, now / 1000, scale, still, shown);
      const { zoom, corner } = view;
      const picture = JSON.stringify([draws, view]);
      if (picture !== drawn) {
        drawn = picture;
        paint(
          pen,
          draws.filter((draw) => draw.glow !== true),
          loaded,
          shown,
          scale,
          view,
        );
        if (glowPen) {
          paint(
            glowPen,
            draws.filter((draw) => draw.glow === true),
            loaded,
            shown,
            scale,
            view,
          );
        }
        // What lies over the scene goes with the camera, in step with the picture; what in it
        // keeps its own size on the page reads how much it is enlarged (`--zoom`).
        over.style.transform = `translate(${String(-corner.x * pixel * zoom)}px, ${String(
          -corner.y * pixel * zoom,
        )}px) scale(${String(zoom)})`;
        over.style.setProperty('--zoom', String(zoom));
      }
      frame = requestAnimationFrame(tick);
    }
    tick(performance.now());
    return () => {
      cancelAnimationFrame(frame);
    };
  }, [canvas, glowing, layer, scene, pictures, scale, across, down, pixel, still]);

  return (
    <div ref={setBox} className="scene" data-fit={fit}>
      <div
        className="scene-frame"
        style={
          {
            width: across / ratio,
            height: down / ratio,
            '--px': `${String(pixel)}px`,
          } as CSSProperties
        }
      >
        <canvas ref={setCanvas} role="img" aria-label={label} width={across} height={down} />
        {scene.light !== undefined && scene.light !== 'day' && (
          <div className="scene-light" data-light={scene.light} aria-hidden="true" />
        )}
        {glows && (
          <canvas
            ref={setGlowing}
            className="scene-glow"
            aria-hidden="true"
            width={across}
            height={down}
          />
        )}
        <div ref={setLayer} className="scene-over">
          {overlay}
        </div>
        {front}
      </div>
    </div>
  );
}
