import { LanguagePreference } from '../types';

declare global {
  interface Window {
    google?: {
      translate?: {
        TranslateElement: new (
          options: {
            pageLanguage: string;
            includedLanguages: string;
            autoDisplay: boolean;
            layout?: number;
          },
          elementId: string
        ) => unknown;
      };
    };
    googleTranslateElementInit?: () => void;
  }
}

const STORAGE_LANG_KEY = 'krishimitra_lang';
const STORAGE_GT_ENABLED_KEY = 'krishimitra_gt_enabled';
const SCRIPT_ID = 'google-translate-script';

let domPatchApplied = false;

/**
 * Prevents React 18 "Failed to execute 'removeChild' / 'insertBefore' on 'Node'"
 * crashes that happen when Google Translate wraps text nodes inside <font> tags
 * and React later unmounts or updates those nodes during navigation.
 */
export function patchDomForGoogleTranslate(): void {
  if (domPatchApplied || typeof Node === 'undefined' || !Node.prototype) return;
  domPatchApplied = true;

  const originalRemoveChild = Node.prototype.removeChild;
  Node.prototype.removeChild = function <T extends Node>(child: T): T {
    if (child.parentNode !== this) {
      return child;
    }
    return originalRemoveChild.call(this, child) as T;
  };

  const originalInsertBefore = Node.prototype.insertBefore;
  Node.prototype.insertBefore = function <T extends Node>(
    newNode: T,
    referenceNode: Node | null
  ): T {
    if (referenceNode && referenceNode.parentNode !== this) {
      return newNode;
    }
    return originalInsertBefore.call(this, newNode, referenceNode) as T;
  };
}

export function getSavedLanguagePreference(): LanguagePreference {
  try {
    const val = window.localStorage.getItem(STORAGE_LANG_KEY);
    if (val === 'en' || val === 'hi' || val === 'mr' || val === 'auto') return val;
  } catch {
    // Ignore storage errors
  }
  return 'auto';
}

export function saveLanguagePreference(lang: LanguagePreference): void {
  try {
    window.localStorage.setItem(STORAGE_LANG_KEY, lang);
  } catch {
    // Ignore storage errors
  }
}

export function getGoogleTranslateEnabled(): boolean {
  try {
    const val = window.localStorage.getItem(STORAGE_GT_ENABLED_KEY);
    if (val === 'false') return false;
  } catch {
    // Ignore storage errors
  }
  return true;
}

export function setGoogleTranslateEnabled(enabled: boolean): void {
  try {
    window.localStorage.setItem(STORAGE_GT_ENABLED_KEY, enabled ? 'true' : 'false');
  } catch {
    // Ignore storage errors
  }
}

function setGoogTransCookie(value: string | null): void {
  const host = window.location.hostname;
  if (!value) {
    document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
    document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=${host}`;
    document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=.${host}`;
    return;
  }
  document.cookie = `googtrans=${value}; path=/`;
  if (host && host !== 'localhost' && !/^\d+\.\d+\.\d+\.\d+$/.test(host)) {
    document.cookie = `googtrans=${value}; path=/; domain=.${host}`;
  }
}

function getCurrentTranslatedLang(): string {
  const match = document.cookie.match(/(?:^|;\s*)googtrans=\/[^/]+\/([^;]+)/);
  return match?.[1] || 'en';
}

/**
 * Dynamically loads Google Website Translator script once and mounts it inside
 * the hidden #google_translate_element container.
 */
export function loadGoogleTranslateScript(): void {
  if (typeof window === 'undefined') return;

  if (!document.getElementById('google_translate_element')) {
    const div = document.createElement('div');
    div.id = 'google_translate_element';
    div.style.display = 'none';
    div.setAttribute('aria-hidden', 'true');
    document.body.appendChild(div);
  }

  window.googleTranslateElementInit = () => {
    try {
      if (window.google?.translate?.TranslateElement) {
        const container = document.getElementById('google_translate_element');
        if (container) container.innerHTML = '';
        new window.google.translate.TranslateElement(
          {
            pageLanguage: 'en',
            includedLanguages: 'en,hi,mr',
            autoDisplay: false,
          },
          'google_translate_element'
        );
      }
    } catch {
      // Ignore init errors when offline
    }
  };

  if (document.getElementById(SCRIPT_ID)) {
    if (window.google?.translate?.TranslateElement) {
      window.googleTranslateElementInit();
    }
    return;
  }

  const script = document.createElement('script');
  script.id = SCRIPT_ID;
  script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
  script.async = true;
  document.head.appendChild(script);
}

function triggerComboChange(targetLang: 'en' | 'hi' | 'mr', attempt = 0): void {
  const select = document.querySelector<HTMLSelectElement>('select.goog-te-combo');
  if (select) {
    if (select.value !== targetLang) {
      select.value = targetLang;
      select.dispatchEvent(new Event('change', { bubbles: true }));
    }
    return;
  }
  if (attempt < 20) {
    window.setTimeout(() => triggerComboChange(targetLang, attempt + 1), 200);
  }
}

export function isGoogleTranslateReady(): boolean {
  return Boolean(document.querySelector<HTMLSelectElement>('select.goog-te-combo'));
}

export function isPageCurrentlyTranslated(): boolean {
  if (typeof document === 'undefined') return false;
  return (
    document.documentElement.classList.contains('translated-ltr') ||
    document.documentElement.classList.contains('translated-rtl')
  );
}

/**
 * Translates the entire page UI using Google Translate based on the selected language.
 * - 'hi' / 'mr': translates the page into Hindi / Marathi smoothly without reload.
 * - 'en' / 'auto': restores original English UI cleanly.
 * Note: Never alters MySQL database content — browser-only visual translation.
 */
export function applyGoogleTranslateLanguage(
  preference: LanguagePreference,
  enabled = true
): void {
  if (typeof window === 'undefined') return;

  const target: 'en' | 'hi' | 'mr' =
    !enabled || preference === 'auto' || preference === 'en' ? 'en' : preference;

  const currentlyTranslated = getCurrentTranslatedLang();

  if (target === 'en') {
    setGoogTransCookie(null);
    const isDomTranslated =
      document.documentElement.classList.contains('translated-ltr') ||
      document.documentElement.classList.contains('translated-rtl') ||
      (currentlyTranslated !== 'en' && currentlyTranslated !== '');

    if (isDomTranslated) {
      const select = document.querySelector<HTMLSelectElement>('select.goog-te-combo');
      if (select) {
        select.value = 'en';
        select.dispatchEvent(new Event('change', { bubbles: true }));
        // If Google still keeps translated classes after a short tick, reload cleanly to restore English
        window.setTimeout(() => {
          if (
            document.documentElement.classList.contains('translated-ltr') ||
            document.documentElement.classList.contains('translated-rtl')
          ) {
            window.location.reload();
          }
        }, 350);
      } else {
        window.location.reload();
      }
    }
    return;
  }

  loadGoogleTranslateScript();
  setGoogTransCookie(`/en/${target}`);
  triggerComboChange(target);
}
