import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { crystalPicture, crystals, gems, type Crystal } from './crystals';
import { clearingSheets } from './clearing';
import { crystalArt } from './map';
import { counterArt, counterRoom } from './shop';
import { pedlarFace } from './art';
import { jarArt, jarSpark } from './tunnel';
import { treasurePictures } from './treasures';
import { weapons } from './weapons';
import { chapters } from './chapters';
import { monsters } from './monsters';
import { petSheets } from './pets';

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

/**
 * A dimmed dog's pixels, but its lit eyes: those at its edge, beside a pixel not drawn (`rim`),
 * or the rest inside it.
 */
function pixelsIn(file: string, rim: boolean): readonly (readonly number[])[] {
  const { width, height, data } = pixelsOf(`src/games/regnespil/drawn/${file}`);
  const alphaAt = (x: number, y: number) =>
    x < 0 || y < 0 || x >= width || y >= height ? 0 : (data[(y * width + x) * 4 + 3] ?? 0);
  const found: number[][] = [];
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const [red = 0, green = 0, blue = 0, alpha = 0] = data.subarray(
        (y * width + x) * 4,
        (y * width + x) * 4 + 4,
      );
      const eye = red === 255 && green === 225 && blue === 141;
      const edge = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ].some(([dx = 0, dy = 0]) => alphaAt(x + dx, y + dy) === 0);
      if (alpha > 0 && !eye && edge === rim) found.push([red, green, blue]);
    }
  }
  return found;
}

/** The mean colour of a dimmed dog's edge. */
const rimOf = (file: string): readonly number[] => {
  const rim = pixelsIn(file, true);
  return [0, 1, 2].map((channel) =>
    Math.round(rim.reduce((sum, one) => sum + (one[channel] ?? 0), 0) / rim.length),
  );
};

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

  it('read as dogs in their own colours: gold on cream, silver white with a dark ear and a collar', () => {
    // A grey coat over a white belly read as a seal or a shark, however light or dark the grey:
    // the silver dog is white, as a dog a child knows, with a dark floppy ear, its back and tail
    // grey, and a red collar; the gold dog's coat plainly darker than its cream, as the copper
    // dog's orange is than its white, so it reads as a beagle, never a lion.
    const pack = pixelsOf('assets/ninja-adventure/Actor/Animal/DogOrange/SpriteSheet.png');
    const light = (data: Uint8Array | Uint8ClampedArray, at: number) =>
      0.299 * (data[at] ?? 0) + 0.587 * (data[at + 1] ?? 0) + 0.114 * (data[at + 2] ?? 0);
    const where = (red: number, green: number, blue: number) =>
      [...Array(pack.data.length / 4).keys()]
        .map((at) => at * 4)
        .filter(
          (at) =>
            pack.data[at] === red && pack.data[at + 1] === green && pack.data[at + 2] === blue,
        );
    const coat = where(239, 145, 79);
    const white = where(242, 234, 241);
    const mean = (data: Uint8Array | Uint8ClampedArray, places: readonly number[]) =>
      places.reduce((sum, at) => sum + light(data, at), 0) / places.length;
    const column = (at: number) => (at / 4) % pack.width;
    const row = (at: number) => Math.floor(at / 4 / pack.width);
    const ear = (at: number) => column(at) % 18 >= 8 && column(at) % 18 <= 10 && row(at) <= 9;
    const gold = pixelsOf('src/games/regnespil/drawn/dog-gold.png');
    expect(mean(gold.data, coat) / mean(gold.data, white)).toBeLessThan(0.76);
    const silver = pixelsOf('src/games/regnespil/drawn/dog-silver.png');
    const ears = coat.filter(ear);
    const head = coat.filter((at) => !ear(at) && row(at) <= 9);
    expect(ears.length).toBeGreaterThan(8);
    expect(head.length).toBeGreaterThan(4);
    // The head white, the ear dark against it.
    expect(mean(silver.data, head) / mean(silver.data, white)).toBeGreaterThan(0.9);
    expect(mean(silver.data, ears) / mean(silver.data, head)).toBeLessThan(0.6);
    // A red collar at the neck, in both frames.
    const red = [...Array(silver.data.length / 4).keys()].filter((at) => {
      const [r = 0, g = 0, b = 0] = silver.data.subarray(at * 4, at * 4 + 3);
      return r > 150 && g < 80 && b < 80;
    });
    expect(red.length).toBeGreaterThanOrEqual(6);
    expect(new Set(red.map((at) => Math.floor(at / silver.width)))).toEqual(new Set([10]));
  });

  it('draw the silver dog as one white dog everywhere: sprite, face, and its shape in the dark', () => {
    // A judge saw a grey dog in the cave's film and on the title card and a white one at the
    // chapter's end. Its sprite, its face and its dimmed shape (the title card's, the dialog
    // boxes' and the film's in the dark) share one coat: the commonest colour of each that is
    // not ink a cool white, the shape in the dark only a tenth less light than the sprite.
    const light = ([red = 0, green = 0, blue = 0]: readonly number[]) =>
      0.299 * red + 0.587 * green + 0.114 * blue;
    const coat = (file: string) => {
      const { data } = pixelsOf(`src/games/regnespil/drawn/${file}`);
      const counts = new Map<string, number>();
      for (let at = 0; at < data.length; at += 4) {
        const colour = [data[at] ?? 0, data[at + 1] ?? 0, data[at + 2] ?? 0];
        if ((data[at + 3] ?? 0) === 0 || light(colour) < 30) continue;
        const key = colour.join(',');
        counts.set(key, (counts.get(key) ?? 0) + 1);
      }
      const [commonest = ''] = [...counts].sort((a, b) => b[1] - a[1])[0] ?? [];
      return commonest.split(',').map(Number);
    };
    const sprite = coat('dog-silver.png');
    for (const file of ['dog-silver.png', 'face-silver.png', 'dog-silver-dim.png']) {
      const [red = 0, green = 0, blue = 0] = coat(file);
      expect(light([red, green, blue])).toBeGreaterThan(200);
      expect(blue).toBeGreaterThanOrEqual(red);
      expect(Math.max(red, green, blue) - Math.min(red, green, blue)).toBeLessThan(30);
    }
    expect(coat('face-silver.png')).toEqual(sprite);
    const share = light(coat('dog-silver-dim.png')) / light(sprite);
    expect(share).toBeGreaterThan(0.85);
    expect(share).toBeLessThan(0.95);
  });

  it('are dimmed only a little from their own sprites, so ear, snout, tail and legs still read', () => {
    // A dimmed dog is its own first frame, every pixel a little darker and cooler, the ink kept:
    // dimmed far, the gold dog read as a lion or a T. rex and the silver as a shark. Each pair of
    // neighbours that differ in the lit sprite, as an ear against the head or a leg against the
    // belly, still differ in the shadow, so every feature that makes it a dog is kept.
    const lit: Readonly<Record<string, string>> = {
      'dog-copper-dim.png': 'assets/ninja-adventure/Actor/Animal/DogOrange/SpriteSheet.png',
      'dog-silver-dim.png': 'src/games/regnespil/drawn/dog-silver.png',
      'dog-gold-dim.png': 'src/games/regnespil/drawn/dog-gold.png',
    };
    const light = (data: Uint8Array, at: number) =>
      0.299 * (data[at] ?? 0) + 0.587 * (data[at + 1] ?? 0) + 0.114 * (data[at + 2] ?? 0);
    for (const [dim, from] of Object.entries(lit)) {
      const shadow = pixelsOf(`src/games/regnespil/drawn/${dim}`);
      const sprite = pixelsOf(from);
      const at = (picture: typeof shadow, x: number, y: number) => (y * picture.width + x) * 4;
      let kept = 0;
      let features = 0;
      for (let y = 0; y < shadow.height; y += 1) {
        for (let x = 0; x < shadow.width; x += 1) {
          const here = at(shadow, x, y);
          const there = at(sprite, x, y);
          // The same outline as the lit sprite, pixel for pixel.
          expect((shadow.data[here + 3] ?? 0) > 0).toBe((sprite.data[there + 3] ?? 0) > 0);
          if ((shadow.data[here + 3] ?? 0) === 0) continue;
          const eye = shadow.data[here] === 255 && shadow.data[here + 1] === 225;
          const ink = light(sprite.data, there) < 30;
          if (eye || ink) continue;
          // A little darker, never a dark shape: between 0.73 and 0.95 of its light.
          const share = light(shadow.data, here) / light(sprite.data, there);
          expect(share).toBeGreaterThan(0.73);
          expect(share).toBeLessThan(0.95);
          if (x + 1 < shadow.width && (shadow.data[here + 7] ?? 0) > 0) {
            const step = Math.abs(light(sprite.data, there) - light(sprite.data, there + 4));
            if (step > 12) {
              features += 1;
              if (Math.abs(light(shadow.data, here) - light(shadow.data, here + 4)) > 8) kept += 1;
            }
          }
        }
      }
      expect(features).toBeGreaterThan(10);
      expect(kept).toBe(features);
    }
  });

  it('are dogs in the shadow, inked as the copper dog is, each in its own hue', () => {
    // The outline stays ink, as on every dog, so the breed's ears, legs and tail read.
    for (const dim of ['dog-copper-dim.png', 'dog-silver-dim.png', 'dog-gold-dim.png']) {
      expect(Math.max(...rimOf(dim))).toBeLessThan(60);
    }
    // Each in its own hue: the gold dog's warm and yellow, never brown or grey, the silver dog's
    // cool, the copper dog's warm.
    const coat = (file: string) => {
      const inside = pixelsIn(file, false);
      return [0, 1, 2].map(
        (channel) => inside.reduce((sum, one) => sum + (one[channel] ?? 0), 0) / inside.length,
      );
    };
    const [red = 0, green = 0, blue = 0] = coat('dog-gold-dim.png');
    expect(green).toBeGreaterThan(red * 0.75);
    expect(blue).toBeLessThan(red * 0.75);
    const [silverRed = 0, , silverBlue = 0] = coat('dog-silver-dim.png');
    expect(silverBlue).toBeGreaterThan(silverRed);
    const [copperRed = 0, , copperBlue = 0] = coat('dog-copper-dim.png');
    expect(copperRed).toBeGreaterThan(copperBlue);
    // One eye lit, as the dog is seen from the side: two side by side made a face looking at us,
    // which a blind review read as a cat's.
    for (const dim of ['dog-copper-dim.png', 'dog-silver-dim.png', 'dog-gold-dim.png']) {
      const { data } = pixelsOf(`src/games/regnespil/drawn/${dim}`);
      const lit = [...Array(data.length / 4).keys()].filter(
        (at) => data[at * 4] === 255 && data[at * 4 + 1] === 225 && data[at * 4 + 2] === 141,
      );
      expect(lit).toHaveLength(1);
    }
  });
});

describe('the copper dog dimmed', () => {
  it('keeps the pattern of its coat inside, its pale patches lighter, so it is the same dog', () => {
    const inside = pixelsIn('dog-copper-dim.png', false).map(([r = 0, g = 0, b = 0]) => r + g + b);
    expect(Math.max(...inside)).toBeGreaterThan(2 * Math.min(...inside));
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

describe('the old woman’s raccoon and the pedlar', () => {
  /** The colours a picture is drawn in, but its ink. */
  const coloursOf = (file: string) => {
    const { data } = pixelsOf(`src/games/regnespil/drawn/${file}`);
    return [...Array(data.length / 4).keys()]
      .map((at) => Array.from(data.subarray(at * 4, at * 4 + 4)))
      .filter(([red = 0, green = 0, blue = 0, alpha = 0]) => alpha > 0 && red + green + blue > 120);
  };

  it('draws the raccoon grey with its mask and ringed tail, never red, which read as a cat', () => {
    for (const [red = 0, green = 0] of coloursOf('raccoon.png')) {
      expect(red).toBeLessThan(green * 1.2);
    }
  });

  it('dresses the pedlar in brown with a face of skin, never the orange and red of a crab', () => {
    for (const colour of [
      [239, 145, 79, 255],
      [209, 75, 52, 255],
    ]) {
      expect(coloursOf('pedlar.png')).not.toContainEqual(colour);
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
    expect(light(7, 6)).toBeGreaterThan(600);
    // The box's red, dimmed yet still red rather than black.
    const at = (12 * width + 5) * 4;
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

  it('is a rock of crystals in the gems’ own colours, never blue ones that no gem has', () => {
    const colours = (file: string) => {
      const { width, height, data } = pixelsOf(file);
      return new Set(
        Array.from({ length: width * height }, (_, at) => data.subarray(at * 4, at * 4 + 4))
          .filter((pixel) => (pixel[3] ?? 0) > 0)
          .map((pixel) => [...pixel].join()),
      );
    };
    const gemColours = (gem: 'red' | 'purple' | 'green' | 'yellow') =>
      colours(gems[gem].picture.slice(1));
    for (const { picture, size } of [crystalArt.rock, crystalArt.mark]) {
      expect(picture).toMatch(/^\/src\/games\/regnespil\/drawn\/crystal-/);
      expect(pixelsOf(picture.slice(1)).width).toBe(size);
      const has = colours(picture.slice(1));
      // Red, purple and green crystals, as no one knows yet which it holds; no blue.
      for (const gem of ['red', 'purple', 'green'] as const) {
        const own = [...gemColours(gem)].filter((colour) => colour !== '20,16,28,255');
        expect(own.some((colour) => has.has(colour))).toBe(true);
      }
      expect([...has].some((colour) => colour === '56,150,230,255')).toBe(false);
    }
    // Opened, its crystals are the gems that come out: a column for each place, a row a gem,
    // each row in that gem's colours alone; its stone apart, with none.
    const sheet = pixelsOf(crystalArt.gems.picture.slice(1));
    expect([sheet.width, sheet.height]).toEqual([32 * crystalArt.gems.places, 32 * 4]);
    for (const [gem, row] of Object.entries(crystalArt.gems.rows)) {
      const own = gemColours(gem as 'red');
      for (let y = row * 32; y < row * 32 + 32; y += 1) {
        for (let x = 0; x < sheet.width; x += 1) {
          const pixel = sheet.data.subarray(
            (y * sheet.width + x) * 4,
            (y * sheet.width + x) * 4 + 4,
          );
          if ((pixel[3] ?? 0) > 0 && pixel.join() !== '20,16,28,255') {
            expect(own.has([...pixel].join())).toBe(true);
          }
        }
      }
    }
    const stone = colours(crystalArt.stone.picture.slice(1));
    for (const gem of ['red', 'purple', 'green', 'yellow'] as const) {
      const own = [...gemColours(gem)].filter((colour) => colour !== '20,16,28,255');
      expect(own.some((colour) => stone.has(colour))).toBe(false);
    }
  });
});

describe('the pedlar', () => {
  it('smiles, our own portrait from the pack’s old man, never his scowl', () => {
    expect(pedlarFace).toBe('/src/games/regnespil/drawn/pedlar-face.png');
    const { width, height, data } = pixelsOf(pedlarFace.slice(1));
    expect([width, height]).toEqual([38, 38]);
    // The mouth open in a smile: teeth over a red tongue, where his moustache hid it.
    const at = (x: number, y: number) => [
      ...data.subarray((y * width + x) * 4, (y * width + x) * 4 + 3),
    ];
    expect(at(17, 27)).toEqual([242, 234, 241]);
    expect(at(17, 28)).toEqual([196, 40, 48]);
  });
});

describe('the snail', () => {
  it('looks out of its shell with eyes, facing us and to either side, never from behind', () => {
    expect(clearingSheets.snail).toBe('/src/games/regnespil/drawn/snail.png');
    const { width, data } = pixelsOf(clearingSheets.snail.slice(1));
    // A white eye's pixels in each 16-pixel frame's column: down, up, left and right.
    const whites = (column: number) => {
      let count = 0;
      for (let y = 0; y < 16; y += 1) {
        for (let x = column * 16; x < column * 16 + 16; x += 1) {
          const at = (y * width + x) * 4;
          if (data[at] === 255 && data[at + 1] === 255 && data[at + 2] === 255) count += 1;
        }
      }
      return count;
    };
    expect(whites(0)).toBeGreaterThanOrEqual(6);
    expect(whites(1)).toBe(0);
    expect(whites(2)).toBeGreaterThanOrEqual(3);
    expect(whites(3)).toBeGreaterThanOrEqual(3);
  });
});

describe('the pictures that read as something else', () => {
  /** Whether a picture holds a colour. */
  const holds = (file: string, [r, g, b]: readonly number[]) => {
    const { data } = pixelsOf(file.slice(1));
    for (let at = 0; at < data.length; at += 4) {
      if (data[at + 3] !== 0 && data[at] === r && data[at + 1] === g && data[at + 2] === b) {
        return true;
      }
    }
    return false;
  };

  it('draws the snail with a brown spiral shell on its foot, never a red shell on legs', () => {
    // The pack's red striped shell on orange legs read as a ladybird.
    for (const file of [clearingSheets.snail, monsters.snail.face.calm]) {
      expect(holds(file, [224, 57, 76])).toBe(false);
      expect(holds(file, [228, 109, 58])).toBe(false);
      expect(holds(file, [120, 74, 52])).toBe(true);
      expect(holds(file, [171, 194, 188])).toBe(true);
    }
  });

  it('draws the mouse grey with pink ears and tail, never brown as a squirrel', () => {
    expect(clearingSheets.mouse).toBe('/src/games/regnespil/drawn/mouse.png');
    for (const file of [clearingSheets.mouse, monsters.mouse.face.calm]) {
      expect(holds(file, [150, 83, 64])).toBe(false);
      expect(holds(file, [236, 160, 170])).toBe(true);
    }
  });

  it('draws the hamster round and golden with no tail, the donkey with long ears on long legs', () => {
    expect(petSheets['pet-hamster']).toBe('/src/games/regnespil/drawn/pet-hamster.png');
    expect(holds(petSheets['pet-hamster'], [222, 146, 74])).toBe(true);
    // The donkey stands on the horse's long legs, its ears two pixels over the horse's.
    const donkey = pixelsOf(petSheets['pet-æsel'].slice(1));
    expect([donkey.width, donkey.height]).toEqual([46, 20]);
  });

  it('draws the donkey’s long ears laid back, never standing up as a deer’s antlers', () => {
    const { width, data } = pixelsOf(petSheets['pet-æsel'].slice(1));
    /** The leftmost pixel drawn in a row of the first frame, its top being the ears' tips. */
    const left = (y: number) => {
      for (let x = 0; x < 23; x += 1) if ((data[(y * width + x) * 4 + 3] ?? 0) > 0) return x;
      return 23;
    };
    // The tips lie further back, towards the tail, than where the ears leave the head.
    expect(left(0)).toBeLessThan(left(3));
    expect(holds(petSheets['pet-æsel'], [196, 146, 146])).toBe(true);
  });

  it('draws the panda from the side on all fours, black and white, never a face as a skull', () => {
    const panda = pixelsOf(petSheets['pet-panda'].slice(1));
    expect([panda.width, panda.height]).toEqual([44, 17]);
    expect(holds(petSheets['pet-panda'], [238, 236, 228])).toBe(true);
    expect(holds(petSheets['pet-panda'], [44, 44, 54])).toBe(true);
  });

  it('draws the wand with a pink star at its head, never the spear’s twin', () => {
    expect(holds(counterArt.tryllestav.picture, [240, 112, 176])).toBe(true);
    expect(holds(counterArt.spyd.picture, [240, 112, 176])).toBe(false);
  });

  it('draws the club on the counter with a leather grip and iron spikes, never a drumstick', () => {
    expect(holds(counterArt.kølle.picture, [171, 194, 188])).toBe(true);
    expect(holds(counterArt.kølle.picture, [96, 58, 40])).toBe(true);
  });
});

describe('the shield bubble', () => {
  it('is pale blue and see-through, never gold, which is coins', () => {
    const { width, height, data } = pixelsOf('src/games/regnespil/drawn/bubble.png');
    let gold = 0;
    let blue = 0;
    for (let at = 0; at < width * height * 4; at += 4) {
      const [red = 0, green = 0, bluish = 0, alpha = 0] = data.subarray(at, at + 4);
      if (alpha > 0 && red > 180 && green > 120 && bluish < 90) gold += 1;
      if (alpha === 255 && bluish > red + 60) blue += 1;
    }
    expect(gold).toBe(0);
    expect(blue).toBeGreaterThan(100);
    // Its middle see-through, so the hero in it is seen.
    expect(data[(18 * width + 18) * 4 + 3]).toBeLessThan(80);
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
  it('is a rounded glass jar, its mouth an open oval, its glass pale and see-through with shines', () => {
    const { width, height, data } = pixelsOf('src/games/regnespil/drawn/jar.png');
    expect([width, height]).toEqual([jarArt.width, jarArt.height]);
    const at = (x: number, y: number) => [
      ...data.slice((y * width + x) * 4, (y * width + x) * 4 + 4),
    ];
    const across = (y: number) =>
      Array.from({ length: width }, (_, x) => at(x, y)[3] ?? 0).filter((alpha) => alpha > 0).length;
    // Its glass pale blue and see-through, so it reads as glass, never a navy pot.
    const [red = 0, green = 0, blue = 0, alpha = 0] = at(width / 2, 30);
    expect(alpha).toBeGreaterThan(60);
    expect(alpha).toBeLessThan(180);
    expect(blue).toBeGreaterThan(red + 80);
    expect(red + green + blue).toBeGreaterThan(400);
    // No lid: its mouth an oval seen from a little above, a pale rim of glass all round the
    // dark inside, above it, below it and at its sides, never a flat lip or a dark band across
    // its top, which read as a closed lid; so the sparks fly in there.
    const pale = (x: number, y: number) => {
      const [red = 0, , blue = 0] = at(x, y);
      return blue > red && blue > 200;
    };
    const dark = (x: number, y: number) => {
      const [red = 0, green = 0, blue = 0, seen = 0] = at(x, y);
      return seen === 255 && red + green + blue < 300;
    };
    expect([pale(width / 2, 1), dark(width / 2, 3), pale(width / 2, 6)]).toEqual([
      true,
      true,
      true,
    ]);
    expect([pale(5, 4), dark(7, 4), dark(width - 8, 4), pale(width - 6, 4)]).toEqual([
      true,
      true,
      true,
      true,
    ]);
    // An oval, rounded at its ends: the opening narrower on its top row than across its middle.
    const opening = (y: number) =>
      Array.from({ length: width }, (_, x) => dark(x, y)).filter(Boolean).length;
    expect(opening(2)).toBeLessThan(opening(4));
    // A neck narrower than its body, and its foot rounded, never a box's square corners.
    expect(across(9)).toBeLessThan(across(30) * 0.7);
    expect(at(0, height - 1)[3]).toBe(0);
    expect(at(width - 1, height - 1)[3]).toBe(0);
    // Shines down both its sides.
    const shines = (from: number, to: number) =>
      Array.from({ length: to - from }, (_, x) => at(from + x, 24)).some(
        ([r = 0, g = 0, b = 0]) => r + g + b > 700,
      );
    expect(shines(0, 10)).toBe(true);
    expect(shines(width - 10, width)).toBe(true);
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

  /** Whether a frame of a sheet has a pixel drawn at a place in it. */
  const drawnAt =
    (sheet: { width: number; data: Uint8Array }, frame: number, side: number) =>
    (x: number, y: number) =>
      (sheet.data[(y * sheet.width + frame * side + x) * 4 + 3] ?? 0) > 0;

  it('flicks a small round pebble, outlined in ink, never a square block', () => {
    const pebble = pixelsOf('src/games/regnespil/drawn/pebble.png');
    expect([pebble.width, pebble.height]).toEqual([24, 6]);
    for (let frame = 0; frame < 4; frame++) {
      const at = drawnAt(pebble, frame, 6);
      // Its corners clear, so it is round; its middle drawn.
      for (const [x, y] of [
        [0, 0],
        [5, 0],
        [0, 5],
        [5, 5],
      ] as const) {
        expect(at(x, y)).toBe(false);
      }
      expect(at(2, 2) && at(3, 3)).toBe(true);
    }
  });

  it('drops a bunch of the bush’s own red berries, never another fruit', () => {
    const berry = pixelsOf('src/games/regnespil/drawn/berry.png');
    const bush = pixelsOf('src/games/regnespil/berries.png');
    const colours = (data: Uint8Array) => {
      const seen = new Set<string>();
      for (let at = 0; at < data.length; at += 4) {
        if ((data[at + 3] ?? 0) > 0) seen.add(Array.from(data.subarray(at, at + 3)).join());
      }
      return seen;
    };
    const its = colours(bush.data);
    for (const colour of colours(berry.data)) expect(its).toContain(colour);
    expect(colours(berry.data)).toContain('228,59,68');
  });

  it('crosses two cuts in every frame, never two dashes lying at the frame’s foot', () => {
    const cuts = pixelsOf('src/games/regnespil/drawn/cut-x.png');
    expect([cuts.width, cuts.height]).toEqual([96, 32]);
    for (let frame = 0; frame < 3; frame++) {
      const at = drawnAt(cuts, frame, 32);
      const rows = Array.from({ length: 32 }, (_, y) =>
        Array.from({ length: 32 }, (_, x) => at(x, y)).some(Boolean),
      );
      // From near its top to near its foot.
      expect(rows.indexOf(true)).toBeLessThanOrEqual(4);
      expect(rows.lastIndexOf(true)).toBeGreaterThanOrEqual(24);
    }
  });

  it('draws the spark to catch as the pack’s star alone, with no stray twinkle beside it', () => {
    const { width, height, data } = pixelsOf('src/games/regnespil/drawn/spark-star.png');
    expect([width, height]).toEqual([15, 20]);
    const seen = new Set<string>();
    for (let at = 0; at < data.length; at += 4) {
      if ((data[at + 3] ?? 0) > 0) seen.add(Array.from(data.subarray(at, at + 3)).join());
    }
    // Its pale body and gold edge only: never the pink twinkle in the pack's same box.
    expect([...seen].sort()).toEqual(['241,196,113', '242,234,241']);
  });

  it('puts the very star caught in the jar, four-pointed in its colours, never a second star', () => {
    const { width, height, data } = pixelsOf('src/games/regnespil/drawn/jar-spark.png');
    expect([width, height]).toEqual([jarSpark.size, jarSpark.size]);
    const seen = new Set<string>();
    for (let at = 0; at < data.length; at += 4) {
      if ((data[at + 3] ?? 0) > 0) seen.add(Array.from(data.subarray(at, at + 3)).join());
    }
    expect([...seen].sort()).toEqual(['241,196,113', '242,234,241']);
    // Four points, one at the middle of each side, and nothing in the corners, as the caught
    // star's: never the five points of a star that is drawn, which made it a second kind.
    const shown = (x: number, y: number) => (data[(y * width + x) * 4 + 3] ?? 0) > 0;
    const middle = Math.floor(width / 2);
    expect([
      shown(middle, 0),
      shown(middle, height - 1),
      shown(0, middle),
      shown(width - 1, middle),
    ]).toEqual([true, true, true, true]);
    expect([
      shown(0, 0),
      shown(width - 1, 0),
      shown(0, height - 1),
      shown(width - 1, height - 1),
    ]).toEqual([false, false, false, false]);
    expect(shown(1, height - 2)).toBe(false);
  });

  it('tells the first chapter’s deed by the films’ hollow tree with the hole at its roots', () => {
    const { width, height, data } = pixelsOf('src/games/regnespil/drawn/deed-pit.png');
    // The pack's big tree, 48 square, and the films' hole, 24 by 12, in front of its roots.
    expect([width, height]).toEqual([48, 54]);
    const at = (x: number, y: number) => [
      ...data.subarray((y * width + x) * 4, (y * width + x) * 4 + 4),
    ];
    // A green crown at the top, never a ring of grass round a hole.
    const [red = 0, green = 0, blue = 0] = at(24, 12);
    expect(green).toBeGreaterThan(red);
    expect(green).toBeGreaterThan(blue + 80);
    // The hole dark at the foot, under the trunk, with no arrow in it.
    for (const x of [20, 24, 28]) {
      const [r = 0, g = 0, b = 0, alpha = 0] = at(x, 48);
      expect(alpha).toBe(255);
      expect(r + g + b).toBeLessThan(120);
    }
  });

  it('cracks the crystal rock open as a geode: crystal inside one half, the other on its back', () => {
    const { width, height, data } = pixelsOf('src/games/regnespil/drawn/crystal-rock-cracked.png');
    expect([width, height]).toEqual([32, 32]);
    const at = (x: number, y: number) => [
      ...data.subarray((y * width + x) * 4, (y * width + x) * 4 + 4),
    ];
    const kind = (x: number, y: number) => {
      const [red = 0, green = 0, blue = 0, alpha = 0] = at(x, y);
      if (alpha === 0) return 'none';
      const spread = Math.max(red, green, blue) - Math.min(red, green, blue);
      if (spread < 16 && red > 80 && red < 200) return 'stone';
      if (red + green + blue > 690) return 'band';
      if (blue > red && red > green + 40) return 'crystal';
      if (red + green + blue < 140 && blue > green) return 'hollow';
      return 'other';
    };
    const count = (wanted: string, xs: readonly number[]) =>
      xs
        .flatMap((x) => Array.from({ length: height }, (_, y) => kind(x, y)))
        .filter((each) => each === wanted).length;
    const left = Array.from({ length: 16 }, (_, x) => x + 2);
    const right = Array.from({ length: 10 }, (_, x) => x + 21);
    // The near half faces us: its broken face crystal points round a dark hollow, inside a pale
    // band and the grey rind, as a geode, never a white zip or a row of teeth down a loaf.
    expect(count('crystal', left)).toBeGreaterThan(60);
    expect(count('hollow', left)).toBeGreaterThan(4);
    expect(count('band', left)).toBeGreaterThan(20);
    expect(count('stone', left)).toBeGreaterThan(40);
    // Its hollow in the middle of its face, crystal all round it.
    expect(kind(12, 17)).toBe('hollow');
    for (const [x, y] of [
      [8, 17],
      [16, 17],
      [12, 11],
      [12, 23],
    ] as const) {
      expect(kind(x, y)).toBe('crystal');
    }
    // The other half lies beside it on its back: grey stone outside, crystal only on its edge.
    expect(count('stone', right)).toBeGreaterThan(50);
    expect(count('crystal', right)).toBeLessThan(count('stone', right) / 2);
    expect(kind(25, 27)).toBe('stone');
  });

  it('shows the crystal a monster leaves as one cut gem, never pillars in a pot', () => {
    const colours = (path: string) => {
      const { data } = pixelsOf(path);
      const seen = new Set<string>();
      for (let at = 0; at < data.length; at += 4) {
        if ((data[at + 3] ?? 0) > 0) seen.add(Array.from(data.subarray(at, at + 3)).join());
      }
      return seen;
    };
    const mark = 'src/games/regnespil/drawn/crystal-mark.png';
    const balloon = colours('src/games/regnespil/drawn/want-crystal.png');
    // The crystals' red, purple and green, on the berry's paper, and no grey stone under them,
    // as three pillars on a stone read as crayons in a pot.
    for (const colour of ['240,96,80', '184,120,240', '104,214,84']) {
      expect(colours(mark)).toContain(colour);
      expect(balloon).toContain(colour);
    }
    expect(colours(mark)).not.toContain('170,168,160');
    expect(balloon).not.toContain('170,168,160');
    expect(balloon).toContain('252,226,202');
    // A gem's shape: widest at its girdle, its pavilion narrowing to a point at its foot.
    const { width, height, data } = pixelsOf(mark);
    const widths = Array.from(
      { length: height },
      (_, y) =>
        Array.from({ length: width }, (_, x) => data[(y * width + x) * 4 + 3] ?? 0).filter(
          (alpha) => alpha > 0,
        ).length,
    ).filter((across) => across > 0);
    expect(Math.max(...widths)).toBeGreaterThanOrEqual(10);
    expect(widths.at(-1)).toBeLessThanOrEqual(2);
    const shape = pixelsOf('src/games/regnespil/drawn/want-crystal.png');
    const berry = pixelsOf('src/games/regnespil/drawn/want-berry.png');
    expect([shape.width, shape.height]).toEqual([berry.width, berry.height]);
  });

  it('shows the stick wanted as a long thin stick, never a short thick carrot', () => {
    const { width, height, data } = pixelsOf('src/games/regnespil/drawn/want-stick.png');
    const paper = '252,226,202';
    const stick = (x: number, y: number) =>
      (data[(y * width + x) * 4 + 3] ?? 0) > 0 &&
      Array.from(data.subarray((y * width + x) * 4, (y * width + x) * 4 + 3)).join() !== paper;
    const columns = Array.from({ length: width }, (_, x) =>
      Array.from({ length: height }, (_, y) => stick(x, y)).filter(Boolean),
    );
    // Across most of the balloon, and thin: two pixels down anywhere, or four where it forks.
    expect(columns.filter((one) => one.length > 0).length).toBeGreaterThanOrEqual(9);
    expect(columns.filter((one) => one.length > 2).length).toBeLessThanOrEqual(2);
    expect(Math.max(...columns.map((one) => one.length))).toBeLessThanOrEqual(4);
  });

  it('shows the gold dog scared with wide white eyes and a tear, never a row of teeth', () => {
    const { width, data } = pixelsOf('src/games/regnespil/drawn/scared.png');
    const colour = (x: number, y: number) =>
      Array.from(data.subarray((y * width + x) * 4, (y * width + x) * 4 + 3)).join();
    const all = Array.from({ length: 13 * width }, (_, at) =>
      colour(at % width, Math.floor(at / width)),
    );
    // Two wide eyes, each white round a small pupil, and a blue tear.
    expect(all.filter((one) => one === '255,255,255')).toHaveLength(6);
    expect(all.filter((one) => one === '79,164,232').length).toBeGreaterThan(0);
    // No grey of teeth, and the mouth a small dark one: under the eyes, at most four of ink.
    expect(all).not.toContain('78,72,74');
    const mouth = all.slice(9 * width).filter((one) => one === '20,27,27');
    expect(mouth.length).toBeLessThanOrEqual(4);
  });

  it('lights a lantern with a small spark, white-hot in its middle, never a ball of fire', () => {
    const ember = pixelsOf('src/games/regnespil/drawn/ember.png');
    expect([ember.width, ember.height]).toEqual([32, 8]);
    for (let frame = 0; frame < 4; frame++) {
      const at = drawnAt(ember, frame, 8);
      const drawn = Array.from({ length: 64 }, (_, one) => at(one % 8, Math.floor(one / 8)));
      expect(drawn.filter(Boolean).length).toBeLessThanOrEqual(14);
      const middle = (3 * ember.width + frame * 8 + 3) * 4;
      expect(Array.from(ember.data.subarray(middle, middle + 3)).join()).toBe('255,251,224');
    }
  });

  it('twinkles in thin points of light, never a white square', () => {
    // A thin four-pointed star: no frame has a block of two by two outside its middle row and
    // column, where its points cross.
    const twinkle = pixelsOf('src/games/regnespil/drawn/twinkle.png');
    expect([twinkle.width, twinkle.height]).toEqual([70, 8]);
    for (let frame = 0; frame < 7; frame++) {
      const at = drawnAt(twinkle, frame, 10);
      for (let y = 0; y < 7; y++) {
        for (let x = 0; x < 9; x++) {
          const block = at(x, y) && at(x + 1, y) && at(x, y + 1) && at(x + 1, y + 1);
          // The points cross at the frame's middle, at (4, 4).
          const crossing = x >= 3 && x <= 4 && y >= 3 && y <= 4;
          if (!crossing) expect(block).toBe(false);
        }
      }
    }
  });

  it('rings the feet of the one whose turn it is, orange to attack and blue to defend', () => {
    const attack = bodyOf('src/games/regnespil/drawn/turn-ring-attack.png');
    const defend = bodyOf('src/games/regnespil/drawn/turn-ring-defend.png');
    expect(Math.max(...attack)).toBe(attack[0]);
    expect(Math.max(...defend)).toBe(defend[2]);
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

describe('the scared balloon', () => {
  it('has a trembling mouth, never a dark block that reads as a skull’s nose in the dark', () => {
    const { width, height, data } = pixelsOf('src/games/regnespil/drawn/scared.png');
    const dark = (x: number, y: number) =>
      (data[(y * width + x) * 4 + 3] ?? 0) > 0 && (data[(y * width + x) * 4] ?? 0) < 60;
    // Under the eyes, no two dark pixels side by side or one over another: a wavy line.
    for (let y = Math.ceil(height * 0.65); y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        expect(dark(x, y) && (dark(x + 1, y) || (y + 1 < height && dark(x, y + 1)))).toBe(false);
      }
    }
  });
});

describe('the coin', () => {
  it('has a square hole struck through its face, so it reads as a coin, never a plain disc', () => {
    const { width, data } = pixelsOf('src/games/regnespil/drawn/coin.png');
    const dark = (x: number, y: number) => (data[(y * width + x) * 4] ?? 255) < 60;
    expect([dark(4, 4), dark(5, 4), dark(4, 5), dark(5, 5)]).toEqual([true, true, true, true]);
    expect([dark(3, 3), dark(6, 6)]).toEqual([false, false]);
  });
});

describe('the town’s house in the old woman’s boxes', () => {
  const counted = (file: string, rows: number, kept: (pixel: readonly number[]) => boolean) => {
    const { width, data } = pixelsOf(file);
    let count = 0;
    for (let at = 0; at < rows * width * 4; at += 4) {
      if (kept([...data.subarray(at, at + 4)])) count += 1;
    }
    return count;
  };
  const cold = 'src/games/regnespil/drawn/house-dark.png';
  const warm = 'src/games/regnespil/drawn/house-lit.png';

  it('is cold, blue and snowed on, or warm with smoke from its chimney, never alike', () => {
    // Cold: bluer than it is red, with snow on its roof and falling round it, white, in its top.
    const [red = 0, , blue = 0] = bodyOf(cold);
    expect(blue).toBeGreaterThan(red * 1.25);
    const white = (pixel: readonly number[]) =>
      (pixel[3] ?? 0) === 255 && pixel.slice(0, 3).every((one) => one > 230);
    expect(counted(cold, 18, white)).toBeGreaterThan(60);
    expect(counted(warm, 18, white)).toBe(0);
    // Warm: grey smoke over its roof, which the cold one has none of.
    const smoke = (pixel: readonly number[]) => {
      const [r = 0, g = 0, b = 0, a = 0] = pixel;
      return a === 255 && r > 130 && r < 200 && Math.abs(r - g) < 8 && b >= g && b - g < 16;
    };
    expect(counted(warm, 8, smoke)).toBeGreaterThan(40);
    expect(counted(cold, 8, smoke)).toBe(0);
  });
});

describe('the stairs down', () => {
  const file = 'src/games/regnespil/drawn/stairs-down.png';
  const { width, height, data } = pixelsOf(file);
  const light = (x: number, y: number) =>
    (data[(y * width + x) * 4] ?? 0) +
    (data[(y * width + x) * 4 + 1] ?? 0) +
    (data[(y * width + x) * 4 + 2] ?? 0);

  it('is a hole in the floor, its steps going down away from us, narrower and darker', () => {
    // Seen from above and in front, as the floor is: a stairwell sunk in it, never a picture of
    // stairs on the wall going up, which a child took for a window. Down its middle from the
    // near rim, each step's tread is darker than the one before it, and narrower, as the walls
    // either side grow with the way down.
    const middle = width / 2;
    const ink = (y: number) => light(middle, y) < 100;
    const treads: { light: number; wide: number }[] = [];
    for (let y = height - 5; y > 0; y -= 1) {
      if (ink(y)) continue;
      // A tread from its near edge up to the ink line of the drop before the next: its light at
      // its brightest, and how wide it runs from the middle.
      let brightest = 0;
      let top = y;
      for (; top > 0 && !ink(top); top -= 1) brightest = Math.max(brightest, light(middle, top));
      let wide = 0;
      while (Math.abs(light(middle + wide, y - 1) - light(middle, y - 1)) < 60) wide += 1;
      treads.push({ light: brightest, wide });
      y = top;
    }
    expect(treads.length).toBeGreaterThanOrEqual(4);
    for (const [near, far] of treads.slice(0, -1).map((one, at) => [one, treads[at + 1]])) {
      expect(far?.light).toBeLessThan(near?.light ?? 0);
      expect(far?.wide).toBeLessThanOrEqual(near?.wide ?? 0);
    }
    // The floor's near rim lies across its foot, lit: no frame stands round it as on a wall.
    expect(light(middle, height - 4)).toBeGreaterThan(450);
    expect(data[3]).toBe(0);
  });
});

describe('the old woman’s sad face', () => {
  it('is her own portrait with its smile turned down and a tear, nothing else changed', () => {
    // Her portrait smiled while she showed why she was sad, as a judge saw.
    const glad = pixelsOf('src/games/regnespil/drawn/crone-face.png');
    const sad = pixelsOf('src/games/regnespil/drawn/crone-sad-face.png');
    expect([sad.width, sad.height]).toEqual([glad.width, glad.height]);
    const inkAt = (picture: typeof sad, x: number, y: number) =>
      (picture.data[(y * picture.width + x) * 4] ?? 255) < 40;
    // Changed only about her eyes and mouth.
    for (let at = 0; at < sad.data.length; at += 4) {
      const y = Math.floor(at / 4 / sad.width);
      if (y >= 14 && y <= 25) continue;
      expect(sad.data.subarray(at, at + 4)).toEqual(glad.data.subarray(at, at + 4));
    }
    // The mouth: its ends lower than its middle, where the glad one's were higher.
    const mouth = (picture: typeof sad) =>
      [23, 24, 25, 26].flatMap((y) =>
        [11, 12, 13, 14, 15, 16, 17, 18].filter((x) => inkAt(picture, x, y)).map((x) => ({ x, y })),
      );
    const ends = (picture: typeof sad) => {
      const ink = mouth(picture);
      const left = Math.min(...ink.map(({ x }) => x));
      const right = Math.max(...ink.map(({ x }) => x));
      const middle = ink.filter(({ x }) => x > left && x < right).map(({ y }) => y);
      const corners = ink.filter(({ x }) => x === left || x === right).map(({ y }) => y);
      return Math.min(...corners) - Math.max(...middle);
    };
    expect(ends(glad)).toBeLessThan(0);
    expect(ends(sad)).toBeGreaterThan(0);
  });
});
