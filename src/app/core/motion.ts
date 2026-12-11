import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/**
 * One safe way to run GSAP animations in a component.
 *
 * - Call it only in the browser (from afterNextRender / isPlatformBrowser code).
 * - `scope` limits every selector (e.g. '.feature-card') to this component,
 *   so animations on one page never grab elements on another.
 * - `gsap.matchMedia()` gives each animation two versions:
 *     reduced = false -> normal movement
 *     reduced = true  -> no movement; content is simply shown (final state)
 * - The returned function undoes everything (tweens AND ScrollTriggers).
 *   Call it from ngOnDestroy so nothing piles up when you change pages.
 *
 * Content is never hidden by CSS: GSAP only hides an element at the moment
 * it starts animating it in. So if JavaScript fails, the page is fully visible.
 */
export function runMotion(scope: Element, build: (reduced: boolean) => void): () => void {
  gsap.registerPlugin(ScrollTrigger);
  const mm = gsap.matchMedia(scope);
  mm.add(
    {
      motion: '(prefers-reduced-motion: no-preference)',
      reduced: '(prefers-reduced-motion: reduce)',
    },
    (ctx) => {
      build(Boolean(ctx.conditions?.['reduced']));
    },
  );
  return () => mm.revert();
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
