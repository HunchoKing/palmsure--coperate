import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ICONS, IconName } from './icons';

/**
 * <app-icon name="phone" />: a Phosphor duotone icon drawn as inline SVG.
 *
 * - Size: 1em, so it follows the font-size of the element it sits in
 *   (set font-size on the icon or its parent, like the old icon font).
 * - Line colour: currentColor (set `color`).
 * - Fill colour: --icon-duo (default: the line colour) at --icon-duo-opacity
 *   (default 0.2). Card icons use the logo sun as fill (see styles.scss).
 * - Always decorative (aria-hidden): the text next to it carries the meaning.
 */
@Component({
  selector: 'app-icon',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'icon', 'aria-hidden': 'true' },
  template: `
    <svg viewBox="0 0 256 256" width="1em" height="1em" focusable="false">
      @for (d of paths().duo; track $index) { <path class="duo" [attr.d]="d" /> }
      @for (d of paths().line; track $index) { <path class="line" [attr.d]="d" /> }
    </svg>
  `,
  styles: [`
    :host { display: inline-flex; flex-shrink: 0; line-height: 1; vertical-align: -0.125em; }
    svg { display: block; overflow: visible; }
    .line { fill: currentColor; }
    .duo { fill: var(--icon-duo, currentColor); opacity: var(--icon-duo-opacity, 0.2); }
  `],
})
export class Icon {
  readonly name = input.required<IconName | string>();
  /** Unknown names draw nothing instead of breaking the page. */
  readonly paths = computed(() => (ICONS as Record<string, { duo: string[]; line: string[] }>)[this.name()] ?? { duo: [], line: [] });
}
