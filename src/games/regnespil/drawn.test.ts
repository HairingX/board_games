import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { counterArt, counterRoom } from './shop';
import { weapons } from './weapons';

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
  it('are dimmed in their own colours, so the gold dog reads as gold, never brown', () => {
    const [red = 0, green = 0, blue = 0] = bodyOf('src/games/regnespil/drawn/dog-gold-dim.png');
    expect(red).toBeGreaterThanOrEqual(140);
    expect(green).toBeGreaterThan(red * 0.65);
    expect(blue).toBeLessThan(red / 4);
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

describe('the weapons on the shop’s counter', () => {
  it('lie as large as fits their square, so even the thinnest fills it, the files as said', () => {
    for (const weapon of weapons) {
      const art = counterArt[weapon];
      const file = art.picture.startsWith('/src/')
        ? art.picture.slice(1)
        : `assets/ninja-adventure/Items/Weapons/Bow/Sprite.png`;
      const { width, height } = pixelsOf(file);
      expect([width, height]).toEqual([art.width, art.height]);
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
