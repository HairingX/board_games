import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { afterEach, describe, expect, it } from 'vitest';
import { appMeta } from '../appMeta';
import { applyTheme, earlyTheme, readTheme, saveTheme, themeSaveKey } from './theme';

function metas() {
  document.head.innerHTML =
    `<meta name="theme-color" content="${appMeta.background.light}" media="(prefers-color-scheme: light)">` +
    `<meta name="theme-color" content="${appMeta.background.dark}" media="(prefers-color-scheme: dark)">`;
  return [...document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')];
}

const blocked = {
  getItem: () => {
    throw new Error('blocked');
  },
  setItem: () => {
    throw new Error('blocked');
  },
  removeItem: () => {
    throw new Error('blocked');
  },
};

afterEach(() => {
  localStorage.clear();
  delete document.documentElement.dataset.theme;
  document.head.innerHTML = '';
});

describe('theme', () => {
  it('follows the phone until a theme is chosen, and keeps the one chosen', () => {
    expect(readTheme()).toBe('phone');
    saveTheme('dark');
    expect(localStorage.getItem(themeSaveKey)).toBe('dark');
    expect(readTheme()).toBe('dark');
    saveTheme('phone');
    expect(localStorage.getItem(themeSaveKey)).toBeNull();
    localStorage.setItem(themeSaveKey, 'purple');
    expect(readTheme()).toBe('phone');
  });

  it('follows the phone where storage is blocked, and chooses without keeping', () => {
    expect(readTheme(blocked)).toBe('phone');
    expect(() => {
      saveTheme('light', blocked);
    }).not.toThrow();
  });

  it('shows a theme in the page and in the colour round the app', () => {
    const [light, dark] = metas();
    applyTheme('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect([light?.content, dark?.content]).toEqual([
      appMeta.background.dark,
      appMeta.background.dark,
    ]);
    applyTheme('light');
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(dark?.content).toBe(appMeta.background.light);
    applyTheme('phone');
    expect(document.documentElement.dataset.theme).toBeUndefined();
    expect([light?.content, dark?.content]).toEqual([
      appMeta.background.light,
      appMeta.background.dark,
    ]);
  });

  it('gives a theme colour with no media the light background when the phone is followed', () => {
    document.head.innerHTML = '<meta name="theme-color" content="#000000">';
    applyTheme('phone');
    expect(document.querySelector<HTMLMetaElement>('meta')?.content).toBe(appMeta.background.light);
  });

  it('shows a chosen theme before anything is drawn, just as applyTheme does', () => {
    const run = () => {
      runInNewContext(earlyTheme(), { localStorage, document });
    };
    for (const theme of ['dark', 'light'] as const) {
      const [light, dark] = metas();
      localStorage.setItem(themeSaveKey, theme);
      run();
      const early = [document.documentElement.dataset.theme, light?.content, dark?.content];
      metas();
      applyTheme(theme);
      const later = [...document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')];
      expect(early).toEqual([
        document.documentElement.dataset.theme,
        later[0]?.content,
        later[1]?.content,
      ]);
    }
    // Following the phone, it changes nothing.
    localStorage.clear();
    delete document.documentElement.dataset.theme;
    run();
    expect(document.documentElement.dataset.theme).toBeUndefined();
  });

  it('says each chosen theme as color-scheme in CSS, where the build can carry it to old phones', () => {
    // The build rewrites light-dark() for older phones by rewriting color-scheme rules, so a
    // theme set on the page from script alone left the colours as the phone's own.
    const css = readFileSync('src/app.css', 'utf8');
    expect(css).toMatch(/:root\[data-theme='light'\] \{\s*color-scheme: light;/);
    expect(css).toMatch(/:root\[data-theme='dark'\] \{\s*color-scheme: dark;/);
  });
});
