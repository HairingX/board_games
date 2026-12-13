import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { crystalPicture, crystals, type Crystal } from './crystals';
import { crystalArt } from './map';
import { counterArt, counterRoom } from './shop';
import { jarArt } from './tunnel';
import { treasurePictures } from './treasures';
import { weapons } from './weapons';
import { chapters } from './chapters';

/** The pixels of one of our own 8-bit RGBA pictures, row after row, four bytes each. */
function pixelsOf(file: string): { width: number; height: number; data: Uint8Array } {
  const png = readFileSync(file);
  const width = png.readUInt32BE(16);
  const height = png.readUInt32BE(20);
  expect([png[24], png[25], png[28]]).toEqual([8, 6, 0]);
  const chunks: Buffer[] = [];
  for (let at = 8; at < png.length; at += png.readUInt32BE(at) + 12) {
    if (png.toString('latin1', at + 4, at + 8) === 'IDAT') {
      chunks.push(png.subarray(at + 8, at + 8 + png.readUInt32BE(at)));
    }
  }
  const raw = inflateSync(Buffer.concat(chunks));
  const stride = width * 4;
  const data = new Uint8Array(stride * height);
  for (let y = 0; y < height; y += 1) {
    const filter = raw[y * (stride + 1)];
    for (let x = 0; x < stride; x += 1) {
      const byte = raw[y * (stride + 1) + 1 + x] ?? 0;
      const left = x >= 4 ? (data[y * stride + x - 4] ?? 0) : 0;
      const up = y > 0 ? (data[(y - 1) * stride + x] ?? 0) : 0;
      const corner = x >= 4 && y > 0 ? (data[(y - 1) * stride + x - 4] ?? 0) : 0;
      const guess = left + up - corner;
      const near = [left, up, corner].sort((a, b) => Math.abs(guess - a) - Math.abs(guess - b))[0];
      const predicted = [0, left, up, (left + up) >> 1, near ?? 0][filter ?? 0] ?? 0;
      data[y * stride + x] = (byte + predicted) & 255;
    }
  }
  return { width, height, data };
}

/** The mean colour of a picture's body: neither clear, nor the outline, nor the lit eyes. */
function bodyOf(file: string): readonly number[] {
  const { width, height, data } = pixelsOf(file);
  const body: number[][] = [];
  for (let at = 0; at < width * height * 4; at += 4) {
    const [red = 0, green = 0, blue = 0, alpha = 0] = data.subarray(at, at + 4);
    const outline = red + green + blue < 60;
    const eye = red === 255 && green === 225 && blue === 141;
    if (alpha > 0 && !outline && !eye) body.push([red, green, blue]);
  }
  return [0, 1, 2].map((channel) =>
    Math.round(body.reduce((sum, one) => sum + (one[channel] ?? 0), 0) / body.length),
  );
}

describe('the dogs still to come', () => {
  it('are one breed with the copper dog, in sprite, portrait and dimmed shape, each its metal', () => {
    // Where a picture is drawn, as a mask: the same shape, whatever its colours.
    const shape = (file: string, width?: number) => {
      const picture = pixelsOf(file);
      const across = width ?? picture.width;
      return Array.from({ length: across * picture.height }, (_, at) => {
        const x = at % across;
        const y = Math.floor(at / across);
        return (picture.data[(y * picture.width + x) * 4 + 3] ?? 0) > 0;
      });
    };
    const pack = 'assets/ninja-adventure/Actor/Animal/DogOrange/';
    const drawn = 'src/games/regnespil/drawn/';
    for (const sheet of ['dog-silver.png', 'dog-gold.png']) {
      expect(shape(drawn + sheet)).toEqual(shape(`${pack}SpriteSheet.png`));
    }
    for (const face of ['face-silver.png', 'dog-gold-face.png']) {
      expect(shape(drawn + face)).toEqual(shape(`${pack}Faceset.png`));
    }
    for (const dim of ['dog-copper-dim.png', 'dog-silver-dim.png', 'dog-gold-dim.png']) {
      expect(shape(drawn + dim)).toEqual(shape(`${pack}SpriteSheet.png`, 18));
    }
  });

  it('are dimmed in their own colours, so the gold dog reads as gold, never brown', () => {
    const [red = 0, green = 0, blue = 0] = bodyOf('src/games/regnespil/drawn/dog-gold-dim.png');
    expect(red).toBeGreaterThanOrEqual(140);
    expect(green).toBeGreaterThan(red * 0.65);
    expect(blue).toBeLessThan(red * 0.6);
    // The silver dog stays cool and the copper dog warm, each in its own hue.
    const [silverRed = 0, , silverBlue = 0] = bodyOf(
      'src/games/regnespil/drawn/dog-silver-dim.png',
    );
    expect(silverBlue).toBeGreaterThan(silverRed);
    const [copperRed = 0, , copperBlue = 0] = bodyOf(
      'src/games/regnespil/drawn/dog-copper-dim.png',
    );
    expect(copperRed).toBeGreaterThan(copperBlue);
  });
});

describe('the copper dog dimmed', () => {
  it('keeps its own colours, its white patches too, so it is the same dog as on the road', () => {
    const { width, height, data } = pixelsOf('src/games/regnespil/drawn/dog-copper-dim.png');
    let light = 0;
    for (let at = 0; at < width * height * 4; at += 4) {
      const [red = 0, green = 0, blue = 0, alpha = 0] = data.subarray(at, at + 4);
      const eye = red === 255 && green === 225 && blue === 141;
      if (alpha > 0 && !eye && Math.min(red, green, blue) >= 130) light += 1;
    }
    expect(light).toBeGreaterThan(10);
  });
});

describe('the weapons on the shop’s counter', () => {
  it('lie as large as fits their square, so even the thinnest fills it, the files as said', () => {
    for (const weapon of weapons) {
      const art = counterArt[weapon];
      // Every one our own, on the diagonal: none lying flat, as the pack's bow read as a bowl.
      expect(art.picture).toMatch(/^\/src\/games\/regnespil\/drawn\/counter-/);
      const { width, height } = pixelsOf(art.picture.slice(1));
      expect([width, height]).toEqual([art.width, art.height]);
      expect(height).toBeGreaterThanOrEqual(width * 0.8);
      const longer = Math.max(width, height) * art.scale;
      expect(longer).toBeLessThanOrEqual(counterRoom);
      // As large as a whole scale allows: one more would not fit.
      expect(Math.max(width, height) * (art.scale + 1)).toBeGreaterThan(counterRoom);
      expect(longer).toBeGreaterThanOrEqual(52);
    }
  });
});

describe('the tinderbox still to come', () => {
  it('is dimmed in its own colours with its flame lit, never a dark blot', () => {
    const { width, height, data } = pixelsOf('src/games/regnespil/drawn/tinderbox-dim.png');
    const light = (x: number, y: number) => {
      const at = (y * width + x) * 4;
      return (data[at] ?? 0) + (data[at + 1] ?? 0) + (data[at + 2] ?? 0);
    };
    // The flame's heart, as bright as in the films' tinderbox.
    expect(light(7, 3)).toBeGreaterThan(600);
    // The box's red, dimmed yet still red rather than black.
    const at = (12 * width + 3) * 4;
    expect(data[at]).toBeGreaterThan(70);
    expect(data[at]).toBeLessThan(120);
    expect(data[at] ?? 0).toBeGreaterThan(2 * (data[at + 2] ?? 0));
    expect(height).toBe(16);
  });
});

describe('the crystals and the crystal rock', () => {
  it('are our own cut gems, each plainly its colour, never the pack’s round stones', () => {
    const hues: Record<Crystal, (mean: readonly number[]) => boolean> = {
      rescue: ([red = 0, green = 0, blue = 0]) => red > 1.5 * green && red > 1.5 * blue,
      power: ([red = 0, green = 0, blue = 0]) => red > 1.5 * blue && green > 1.5 * blue,
      guard: ([red = 0, green = 0, blue = 0]) => green > 1.2 * red && green > 1.2 * blue,
      breaker: ([red = 0, green = 0, blue = 0]) => blue > 1.2 * green && red > 1.2 * green,
    };
    for (const crystal of crystals) {
      const picture = crystalPicture(crystal);
      expect(picture).toMatch(/^\/src\/games\/regnespil\/drawn\/gem-/);
      expect(hues[crystal](bodyOf(picture.slice(1)))).toBe(true);
    }
  });

  it('is a rock of blue crystals, on the map’s balloon too', () => {
    for (const { picture, size } of [crystalArt.rock, crystalArt.mark]) {
      expect(picture).toMatch(/^\/src\/games\/regnespil\/drawn\/crystal-/);
      expect(pixelsOf(picture.slice(1)).width).toBe(size);
      const [red = 0, , blue = 0] = bodyOf(picture.slice(1));
      expect(blue).toBeGreaterThan(red);
    }
  });
});

describe('the power ring', () => {
  it('is our own gold ring with a gem, never the pack’s ring that read as a padlock', () => {
    const picture = treasurePictures.powerRing;
    expect(picture).toMatch(/^\/src\/games\/regnespil\/drawn\/ring-power/);
    const { width, height, data } = pixelsOf(picture.slice(1));
    let gold = 0;
    for (let at = 0; at < width * height * 4; at += 4) {
      const [red = 0, green = 0, blue = 0, alpha = 0] = data.subarray(at, at + 4);
      if (alpha > 0 && red > 180 && green > 120 && blue < 90) gold += 1;
    }
    expect(gold).toBeGreaterThan(20);
  });
});

describe('the spark jar', () => {
  it('is a rounded jar, a lid on a neck over shoulders, its glass deep blue that no rock shows through', () => {
    const { width, height, data } = pixelsOf('src/games/regnespil/drawn/jar.png');
    expect([width, height]).toEqual([jarArt.width, jarArt.height]);
    const at = (x: number, y: number) => [
      ...data.slice((y * width + x) * 4, (y * width + x) * 4 + 4),
    ];
    const across = (y: number) =>
      Array.from({ length: width }, (_, x) => at(x, y)[3] ?? 0).filter((alpha) => alpha > 0).length;
    // Its glass opaque and deep blue, so the tunnel never shows through it and pale sparks
    // stand out in it.
    const [red = 0, green = 0, blue = 0, alpha = 0] = at(width / 2, 30);
    expect(alpha).toBe(255);
    expect(blue).toBeGreaterThan(red + 30);
    expect(red + green + blue).toBeLessThan(300);
    // A wooden lid on top, brown, never glass.
    const [lidRed = 0, , lidBlue = 0] = at(width / 2, 2);
    expect(lidRed).toBeGreaterThan(lidBlue + 50);
    // A neck narrower than its body, and its foot rounded, never a box's square corners.
    expect(across(8)).toBeLessThan(across(30) * 0.7);
    expect(at(0, height - 1)[3]).toBe(0);
    expect(at(width - 1, height - 1)[3]).toBe(0);
    // A shine down its side, so it reads as glass.
    expect(
      Array.from({ length: width }, (_, x) => at(x, 24)).some(
        ([r = 0, g = 0, b = 0]) => r + g + b > 650,
      ),
    ).toBe(true);
  });
});

describe('what waits in the next chapter', () => {
  it('lights exactly the parts of its picture that shine in the dark, its eyes or its flame', () => {
    for (const { teaser } of chapters) {
      const { width, height, data } = pixelsOf(teaser.picture.slice(1));
      expect([width, height]).toEqual([teaser.width, teaser.height]);
      const lit = (x: number, y: number) =>
        teaser.lit.some(
          (spot) =>
            x >= spot.x && x < spot.x + spot.width && y >= spot.y && y < spot.y + spot.height,
        );
      for (let y = 0; y < height; y += 1) {
        for (let x = 0; x < width; x += 1) {
          const [red = 0, green = 0, blue = 0, alpha = 0] = data.subarray(
            (y * width + x) * 4,
            (y * width + x) * 4 + 4,
          );
          // The films' glowing tones: a pale gold and an ember orange.
          const glows = alpha > 0 && red === 255 && green > 140 && blue < 160;
          // What glows is lit, and nothing else is: the dimmed body never shines through.
          if (alpha > 0) expect([x, y, lit(x, y)]).toEqual([x, y, glows]);
        }
      }
    }
  });
});

describe('what the fight shows of our own', () => {
  /** How light a colour looks, from nought to 255. */
  const light = ([red = 0, green = 0, blue = 0]: readonly number[]) =>
    0.299 * red + 0.587 * green + 0.114 * blue;

  /** How light a picture looks, inside its ink outline: the mean of what is not ink. */
  const lightOf = (file: string) => {
    const { data } = pixelsOf(file);
    const seen: number[] = [];
    for (let at = 0; at < data.length; at += 4) {
      const shade = light(Array.from(data.subarray(at, at + 3)));
      if ((data[at + 3] ?? 0) > 0 && shade > 40) seen.push(shade);
    }
    return seen.reduce((sum, one) => sum + one, 0) / seen.length;
  };

  it('has one stick, the twig, ringed in light against the mill wheel’s dark wood', () => {
    const twig = pixelsOf('src/games/regnespil/drawn/twig.png');
    const lit = pixelsOf('src/games/regnespil/drawn/twig-lit.png');
    // The twig itself, a pixel in from a ring of pale light round it.
    expect([lit.width, lit.height]).toEqual([twig.width + 2, twig.height + 2]);
    for (let y = 0; y < twig.height; y++) {
      for (let x = 0; x < twig.width; x++) {
        const from = (y * twig.width + x) * 4;
        if ((twig.data[from + 3] ?? 0) === 0) continue;
        const to = ((y + 1) * lit.width + x + 1) * 4;
        expect(Array.from(lit.data.subarray(to, to + 4))).toEqual(
          Array.from(twig.data.subarray(from, from + 4)),
        );
      }
    }
    const ring: number[] = [];
    for (let at = 0; at < lit.data.length; at += 4) {
      const shade = light(Array.from(lit.data.subarray(at, at + 3)));
      if ((lit.data[at + 3] ?? 0) > 0 && shade > 200) ring.push(shade);
    }
    expect(ring.length).toBeGreaterThan(20);
    expect(
      Math.min(...ring) - lightOf('src/games/regnespil/drawn/wheel.png'),
    ).toBeGreaterThanOrEqual(50);
    // The balloon's stick is the twig drawn small, in its own colours, on the balloon's pale paper.
    const wants = pixelsOf('src/games/regnespil/drawn/want-stick.png');
    const colours = (data: Uint8Array | Uint8ClampedArray) => {
      const seen = new Set<string>();
      for (let at = 0; at < data.length; at += 4) {
        if ((data[at + 3] ?? 0) > 0) seen.add(Array.from(data.subarray(at, at + 3)).join());
      }
      return seen;
    };
    const balloon = colours(wants.data);
    for (const colour of colours(twig.data)) expect(balloon).toContain(colour);
    expect(lightOf('src/games/regnespil/drawn/want-stick.png')).toBeGreaterThanOrEqual(150);
  });

  it('has fireworks of red, green and blue, rising and bursting, never gold, which is coins', () => {
    for (const [colour, strongest] of [
      ['red', 0],
      ['green', 1],
      ['blue', 2],
    ] as const) {
      const file = `src/games/regnespil/drawn/firework-${colour}.png`;
      const { width, height } = pixelsOf(file);
      // Ten frames of 32 by 40.
      expect([width, height]).toEqual([320, 40]);
      const body = bodyOf(file);
      expect(Math.max(...body)).toBe(body[strongest]);
    }
  });

  it('casts a soft oval of a shadow, darkest in its middle and faint at its edge', () => {
    const { width, height, data } = pixelsOf('src/games/regnespil/drawn/shade.png');
    expect([width, height]).toEqual([12, 5]);
    const alpha = (x: number, y: number) => data[(y * width + x) * 4 + 3] ?? 0;
    expect(alpha(6, 2)).toBeGreaterThan(alpha(1, 2));
    expect(alpha(0, 0)).toBe(0);
    expect(alpha(11, 4)).toBe(0);
  });

  it('has a lantern burning and gone out, side by side, each with its glass and frame', () => {
    const { width, height, data } = pixelsOf('src/games/regnespil/drawn/lantern.png');
    expect([width, height]).toEqual([32, 24]);
    // Gone out, its glass is drawn, dark, never left clear as a pot of stone would be.
    const seen = (from: number) =>
      Array.from({ length: 16 * height }, (_, at) => {
        const x = from + (at % 16);
        const y = Math.floor(at / 16);
        return data[(y * width + x) * 4 + 3] ?? 0;
      }).filter((alpha) => alpha > 0).length;
    expect(seen(0)).toBeGreaterThan(100);
    expect(seen(16)).toBeGreaterThan(100);
  });
});
