export const THEME_STORAGE_KEY = 'jaryan-theme';

export type ThemeMode = 'light' | 'dark';

export const DEFAULT_THEME: ThemeMode = 'light';

/**
 * Blocking script — runs before first paint to prevent light/dark flash.
 * Must stay in sync with THEME_STORAGE_KEY.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var k=${JSON.stringify(THEME_STORAGE_KEY)};var t=localStorage.getItem(k);var r=document.documentElement;r.classList.remove('light','dark');r.classList.add(t==='dark'?'dark':'light');}catch(e){document.documentElement.classList.add('light');}})();`;
