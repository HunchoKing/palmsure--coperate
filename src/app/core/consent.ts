/**
 * Cookie consent (replaces Cookiebot).
 *
 * How it works, step by step:
 * 1. index.html sets Google Consent Mode to "denied" and defines window.palmsureLoadGTM().
 * 2. If someone accepted before, index.html loads Google Tag Manager straight away.
 * 3. Otherwise the <app-cookie-consent> banner asks. "Accept" saves the choice and
 *    calls palmsureLoadGTM(). "Decline" saves the choice and nothing is loaded.
 * 4. "Cookie settings" in the footer opens the banner again so people can change their mind.
 *
 * Bump CONSENT_VERSION if what we track changes: everyone will be asked again.
 */
export const CONSENT_KEY = 'palmsure-consent';
export const CONSENT_VERSION = 1;

export interface ConsentChoice {
  analytics: boolean;
  version: number;
  /** ISO date of the choice, kept as proof of consent (POPIA) */
  date: string;
}

type GtmWindow = Window & {
  palmsureLoadGTM?: () => void;
  gtag?: (...args: unknown[]) => void;
};

export function readConsent(): ConsentChoice | null {
  try {
    const c = JSON.parse(localStorage.getItem(CONSENT_KEY) || 'null') as ConsentChoice | null;
    return c && c.version === CONSENT_VERSION ? c : null;
  } catch {
    return null;
  }
}

export function saveConsent(analytics: boolean): void {
  const choice: ConsentChoice = { analytics, version: CONSENT_VERSION, date: new Date().toISOString() };
  try { localStorage.setItem(CONSENT_KEY, JSON.stringify(choice)); } catch { /* private mode: ask again next time */ }

  const w = window as GtmWindow;
  if (analytics) {
    w.palmsureLoadGTM?.();
  } else {
    w.gtag?.('consent', 'update', { analytics_storage: 'denied' });
    removeGoogleAnalyticsCookies();
  }
}

/** If someone changes Accept -> Decline, delete the Google Analytics cookies already set. */
function removeGoogleAnalyticsCookies(): void {
  const host = location.hostname.replace(/^www\./, '');
  document.cookie.split(';').map(c => c.split('=')[0].trim())
    .filter(name => name === '_ga' || name.startsWith('_ga_') || name === '_gid')
    .forEach(name => {
      for (const domain of ['', `; domain=.${host}`, `; domain=${location.hostname}`]) {
        document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain}`;
      }
    });
}

/** The footer's "Cookie settings" link fires this event to open the banner again. */
export const OPEN_CONSENT_EVENT = 'palmsure:open-consent';
