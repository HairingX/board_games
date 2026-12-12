import { useReducedMotionConfig } from 'motion/react';
import { useEffect, useEffectEvent, useState, type CSSProperties, type ReactNode } from 'react';
import { drawScene, drawnView, stageSize, type Draw, type Scene } from '../lib/scene/scene';
import './SceneCanvas.css';

/** Loads a picture for drawing; the tests give their own. */
export type LoadPicture = (url: string) => Promise<CanvasImageSource>;

/** Loads a picture with the browser, from an image element `make` gives. */
export function loadPicture(
  url: string,
  make: () => HTMLImageElement = () => new Image(),
): Promise<CanvasImageSource> {
  return new Promise((resolve, reject) => {
    const picture = make();
    picture.onload = () => {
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
 * How many of the phone's own pixels each pixel of the stage is drawn as: the largest whole
 * number that fits the box's width, and with `fit` "box" its height too, at least 1. Counted
 * in the phone's pixels at its exact ratio, not the page's, so the stage fills the box closely
 * and every pixel is the same whole number of the phone's, sharp and even, on every phone.
 */
function useDeviceScale(
  box: HTMLElement | null,
  size: { width: number; height: number },
  ratio: number,
  fit: Fit,
): number {
  const [scale, setScale] = useState(Math.max(1, Math.round(ratio)));
  const { width, height } = size;
  useEffect(() => {
    if (!box) return;
    const observer = new ResizeObserver((entries) => {
      const { across, down } = devicePixels(entries[0], box, ratio);
      const wide = across / width;
      const high = fit === 'box' ? down / height : wide;
      setScale(Math.max(1, Math.floor(Math.min(wide, high))));
    });
    observer.observe(box);
    return () => {
      observer.disconnect();
    };
  }, [box, width, height, ratio, fit]);
  return scale;
}

/** Whether the stage fills the box's width, or fits inside the box both ways. */
type Fit = 'width' | 'box';

/** The scene's pictures, by name, once every one has loaded. */
function usePictures(
  sheets: Readonly<Record<string, string>>,
  load: LoadPicture,
): ReadonlyMap<string, CanvasImageSource> | undefined {
  const [pictures, setPictures] = useState<ReadonlyMap<string, CanvasImageSource>>();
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
   * height makes it, smaller on a low phone.
   */
  fit?: Fit;
  /**
   * Told the stage's size on the page whenever it changes: its width and one of its pixels,
   * for what lies beside the scene and must line up with it, as the map's plates.
   */
  onFrame?: (frame: { width: number; pixel: number }) => void;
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
}: Props) {
  const [box, setBox] = useState<HTMLDivElement | null>(null);
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null);
  /** What shines through the light, as eyes in the dark, drawn on a canvas of its own over it. */
  const [glowing, setGlowing] = useState<HTMLCanvasElement | null>(null);
  const glows = (scene.effects ?? []).some((effect) => effect.glow === true);
  /** What lies over the scene, moved with the camera. */
  const [layer, setLayer] = useState<HTMLDivElement | null>(null);
  const size = stageSize(scene);
  const ratio = useRatio();
  const scale = useDeviceScale(box, size, ratio, fit);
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
  useEffect(() => {
    framed(size.width * pixel, pixel);
  }, [size.width, pixel]);

  useEffect(() => {
    if (!canvas || !layer || !pictures) return;
    const context = canvas.getContext('2d');
    if (!context) return;
    const pen = context;
    const glowPen = glowing?.getContext('2d') ?? null;
    const loaded = pictures;
    const over = layer;
    const stage = stageSize(scene);
    let frame = 0;
    let drawn = '';
    function tick(now: number): void {
      const draws = drawScene(scene, now / 1000, still);
      const view = drawnView(scene, now / 1000, scale, still);
      const { zoom, corner } = view;
      const picture = JSON.stringify([draws, view]);
      if (picture !== drawn) {
        drawn = picture;
        paint(
          pen,
          draws.filter((draw) => draw.glow !== true),
          loaded,
          stage,
          scale,
          view,
        );
        if (glowPen) {
          paint(
            glowPen,
            draws.filter((draw) => draw.glow === true),
            loaded,
            stage,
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
  }, [canvas, glowing, layer, scene, pictures, scale, pixel, still]);

  return (
    <div ref={setBox} className="scene" data-fit={fit}>
      <div
        className="scene-frame"
        style={
          {
            width: size.width * pixel,
            height: size.height * pixel,
            '--px': `${String(pixel)}px`,
          } as CSSProperties
        }
      >
        <canvas
          ref={setCanvas}
          role="img"
          aria-label={label}
          width={size.width * scale}
          height={size.height * scale}
        />
        {scene.light !== undefined && scene.light !== 'day' && (
          <div className="scene-light" data-light={scene.light} aria-hidden="true" />
        )}
        {glows && (
          <canvas
            ref={setGlowing}
            className="scene-glow"
            aria-hidden="true"
            width={size.width * scale}
            height={size.height * scale}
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
