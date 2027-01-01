import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/**
 * One safe way to run GSAP animations in a component.
 *
 * - Call it only in the browser (from afterNextRender / isPlatformBrowser code).
 * - `scope` limits every selector (e.g. '.feature-card') to this component,
 *   so animations on one page never grab elements on another.
 * - The visitor can also switch animations off in the footer (setMotionOff);
 *   then every page runs its "reduced" version.
 * - `gsap.matchMedia()` gives each animation two versions:
 *     reduced = false -> normal movement
 *     reduced = true  -> no movement; content is simply shown (final state)
 * - The returned function undoes everything (tweens AND ScrollTriggers).
 *   Call it from ngOnDestroy so nothing piles up when you change pages.
 *
 * Content is never hidden by CSS: GSAP only hides an element at the moment
 * it starts animating it in. So if JavaScript fails, the page is fully visible.
 */
/** localStorage key for the visitor's own "Animations: Off" choice (footer switch). */
export const MOTION_KEY = 'palmsure-motion';
/** Fired on window when the visitor flips the switch (detail: { off: boolean }). */
export const MOTION_EVENT = 'palmsure:motion-change';

/** True when the visitor turned animations off with our switch (class set early in index.html). */
export function motionSwitchedOff(): boolean {
  return typeof document !== 'undefined' && document.documentElement.classList.contains('motion-off');
}

/** True when there should be no movement: our switch OR the phone/computer setting. */
export function motionOff(): boolean {
  return motionSwitchedOff() ||
    (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

interface MotionEntry { scope: Element; build: (reduced: boolean) => void; mm: gsap.MatchMedia; }
const active = new Set<MotionEntry>();

function makeMatchMedia(scope: Element, build: (reduced: boolean) => void): gsap.MatchMedia {
  const mm = gsap.matchMedia(scope);
  if (motionSwitchedOff()) {
    mm.add('all', () => build(true));
  } else {
    mm.add(
      {
        motion: '(prefers-reduced-motion: no-preference)',
        reduced: '(prefers-reduced-motion: reduce)',
      },
      (ctx) => {
        build(Boolean(ctx.conditions?.['reduced']));
      },
    );
  }
  return mm;
}

export function runMotion(scope: Element, build: (reduced: boolean) => void): () => void {
  gsap.registerPlugin(ScrollTrigger);
  const entry: MotionEntry = { scope, build, mm: makeMatchMedia(scope, build) };
  active.add(entry);
  // After a click inside the site (no full page load), Angular sets the new
  // page up before it is laid out on screen, so ScrollTrigger measured every
  // position as 0 and the "fade in" cards stayed invisible until a refresh.
  // Measure again once the page is really painted, and once more when late
  // images/fonts have settled.
  let alive = true;
  // ScrollTrigger.refresh() can put back an old scroll position; keep where
  // the visitor really is (the router has just moved them to the top).
  const remeasure = () => {
    if (!alive) return;
    const y = window.scrollY;
    ScrollTrigger.refresh();
    if (Math.abs(window.scrollY - y) > 1) window.scrollTo(0, y);
  };
  const raf = requestAnimationFrame(() => requestAnimationFrame(remeasure));
  const late = window.setTimeout(remeasure, 600);
  return () => {
    alive = false;
    cancelAnimationFrame(raf);
    clearTimeout(late);
    entry.mm.revert();
    active.delete(entry);
  };
}

/**
 * The footer switch calls this. It saves the choice, adds/removes the
 * `motion-off` class on <html> (CSS then stops every CSS animation) and
 * rebuilds every running GSAP set-up in "reduced" mode, which first puts
 * every element back to its normal, fully visible state.
 */
export function setMotionOff(off: boolean): void {
  document.documentElement.classList.toggle('motion-off', off);
  try {
    if (off) localStorage.setItem(MOTION_KEY, 'off');
    else localStorage.removeItem(MOTION_KEY);
  } catch { /* private mode: the choice lasts until the page is closed */ }
  for (const entry of active) {
    entry.mm.revert();
    entry.mm = makeMatchMedia(entry.scope, entry.build);
  }
  ScrollTrigger.refresh();
  window.dispatchEvent(new CustomEvent(MOTION_EVENT, { detail: { off } }));
}

/** Shared timing so every page moves the same calm way (200-600ms, ease-out). */
export const MOTION = {
  duration: 0.55,
  stagger: 0.08,
  ease: 'power2.out',
  distance: 24,
} as const;

/**
 * Fade + rise elements in when their section scrolls into view.
 * Under reduced motion it does nothing: the elements are already visible.
 */
export function revealOnScroll(targets: string, trigger: string, reduced: boolean, start = 'top 85%'): void {
  if (reduced) return;
  // A CSS `transition: all` on a card fights GSAP: the browser eases opacity
  // towards 0 while GSAP reads the "end" value, so the card stays invisible.
  // Switch CSS transitions off while GSAP animates, then hand them back.
  gsap.set(targets, { transition: 'none' });
  gsap.from(targets, {
    y: MOTION.distance,
    opacity: 0,
    duration: MOTION.duration,
    stagger: MOTION.stagger,
    ease: MOTION.ease,
    scrollTrigger: { trigger, start, once: true },
    onComplete: () => { gsap.set(targets, { clearProps: 'transition' }); },
  });
}

/**
 * Parallax for the brand wallpaper pattern. It moves the same distance up
 * and down (-6% to +6% of its height) so it always stays inside the extra
 * 25% it has above and below the section: the pattern never runs out.
 */
export function wallParallax(target: string, trigger: string, reduced: boolean): void {
  if (reduced) return;
  gsap.fromTo(target, { yPercent: -6 }, {
    yPercent: 6,
    ease: 'none',
    scrollTrigger: { trigger, start: 'top bottom', end: 'bottom top', scrub: 0.5 },
  });
}

/** Gentle background parallax (transform only). Skipped under reduced motion. */
export function parallax(target: string, trigger: string, reduced: boolean, yPercent = 15): void {
  if (reduced) return;
  gsap.to(target, {
    yPercent,
    ease: 'none',
    scrollTrigger: { trigger, start: 'top bottom', end: 'bottom top', scrub: 0.5 },
  });
}

/**
 * Count numbers up from 0 when they scroll into view.
 * The real number is already in the HTML, so under reduced motion
 * (or if JS fails) people simply see the final number.
 */
export function countUp(scope: Element, reduced: boolean): void {
  if (reduced) return;
  scope.querySelectorAll<HTMLElement>('.counter').forEach((counter) => {
    const target = parseInt(counter.dataset['target'] || counter.textContent || '0', 10);
    const proxy = { val: 0 };
    gsap.to(proxy, {
      val: target,
      duration: 1.2,
      ease: 'power2.out',
      scrollTrigger: { trigger: counter, start: 'top 95%', once: true },
      onUpdate: () => {
        counter.textContent = Math.round(proxy.val).toString();
      },
      onComplete: () => {
        counter.textContent = target.toString();
      },
    });
  });
}
