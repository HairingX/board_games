import { appMeta } from '../appMeta';

/**
 * How the app looks on this phone, as the owner asked: as the phone's own setting, the light
 * theme, or the dark. It follows the phone until one is chosen in the settings.
 */
export const themes = ['phone', 'light', 'dark'] as const;
export type Theme = (typeof themes)[number];

/**
 * Where the phone keeps the theme chosen. Unlike every other choice, in localStorage, not the
 * saves: the theme must be read before the page is first drawn, so it never shows a moment in
 * the wrong colours, and only localStorage can be read at once. `earlyTheme` reads it there.
 */
export const themeSaveKey = 'tema';

function isTheme(value: unknown): value is Theme {
  return themes.includes(value as Theme);
}

/** The theme chosen on this phone, or the phone's own when none was, or storage is blocked. */
export function readTheme(storage: Pick<Storage, 'getItem'> = localStorage): Theme {
  try {
    const saved = storage.getItem(themeSaveKey);
    return isTheme(saved) ? saved : 'phone';
  } catch {
    return 'phone';
  }
}

/** Keeps the theme chosen, if the phone lets it; following the phone keeps nothing. */
export function saveTheme(
  theme: Theme,
  storage: Pick<Storage, 'setItem' | 'removeItem'> = localStorage,
) {
  try {
    if (theme === 'phone') storage.removeItem(themeSaveKey);
    else storage.setItem(themeSaveKey, theme);
  } catch {
    // Storage blocked, as in a private window: the theme holds until the app is closed.
  }
}

/**
 * Shows the theme: the page's colours, and the colour the phone draws round the app, so its
 * bars match a theme chosen against the phone's own.
 */
export function applyTheme(theme: Theme, page: Document = document): void {
  // `src/app.css` says each theme's color-scheme for the page's data-theme.
  if (theme === 'phone') delete page.documentElement.dataset.theme;
  else page.documentElement.dataset.theme = theme;
  for (const meta of page.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) {
    const own = (meta.getAttribute('media') ?? '').includes('dark')
      ? appMeta.background.dark
      : appMeta.background.light;
    meta.content = theme === 'phone' ? own : appMeta.background[theme];
  }
}

/**
 * The same as `readTheme` and `applyTheme`, as a few lines run in the page's head before
 * anything is drawn (put there by `vite.config.ts`). It has to be plain script text, so this
 * is the one copy of their work, built from the same values; a test runs it and checks that it
 * does just what `applyTheme` does.
 */
export function earlyTheme(): string {
  const colours = JSON.stringify(appMeta.background);
  const key = JSON.stringify(themeSaveKey);
  return `(function(){try{var t=localStorage.getItem(${key});if(t!=="light"&&t!=="dark")return;var c=${colours};document.documentElement.dataset.theme=t;document.querySelectorAll('meta[name="theme-color"]').forEach(function(m){m.content=c[t];});}catch(e){}})();`;
}
