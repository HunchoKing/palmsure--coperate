import { Component } from '@angular/core';
import { PHONE_TEL, WHATSAPP_URL } from '../../core/site';
import { Icon } from '../../shared/icon/icon';

/**
 * Phones only (below 992px): a slim bar fixed to the bottom with
 * "Call" and "WhatsApp". The page gets matching bottom padding
 * (see --mobile-bar-h in styles.scss) so it never covers the footer.
 * The cookie banner (z-index 1100) always sits on top of this bar.
 */
@Component({
  selector: 'app-mobile-contact-bar',
  standalone: true,
  imports: [Icon],
  template: `
    <nav class="mobile-contact-bar" aria-label="Quick contact">
      <a [href]="phoneTel" class="bar-btn call">
        <app-icon name="phone" />
        Call us
      </a>
      <a [href]="whatsappUrl" target="_blank" rel="noopener noreferrer" class="bar-btn whatsapp">
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91C21.96 6.45 17.5 2 12.04 2Zm5.8 14.03c-.24.68-1.42 1.3-1.95 1.35-.5.05-.97.23-3.27-.68-2.77-1.09-4.52-3.92-4.66-4.1-.13-.18-1.11-1.48-1.11-2.83 0-1.34.7-2 .95-2.28.25-.27.54-.34.72-.34l.52.01c.17 0 .39-.06.61.47.24.56.79 1.92.86 2.06.07.14.11.3.02.48-.09.18-.14.3-.27.46-.14.16-.29.36-.41.48-.14.14-.28.28-.12.56.16.27.71 1.17 1.52 1.89 1.05.93 1.93 1.22 2.2 1.36.27.14.43.11.59-.07.16-.18.68-.79.86-1.07.18-.27.36-.23.61-.14.25.09 1.58.75 1.85.88.27.14.45.2.52.32.07.11.07.66-.17 1.34Z"/></svg>
        WhatsApp
      </a>
    </nav>
  `,
  styles: [`
    :host { display: contents; }
    .mobile-contact-bar {
      position: fixed;
      left: 0; right: 0; bottom: 0;
      z-index: 990;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
      padding: 8px 12px calc(8px + env(safe-area-inset-bottom));
      background: var(--white);
      border-top: 1px solid var(--border-color);
      box-shadow: 0 -4px 16px rgba(11, 46, 89, 0.08);
    }
    .bar-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      min-height: 48px;
      border-radius: 10px;
      font-weight: 700;
      text-decoration: none;
    }
    .call { background: var(--navy); color: var(--white); }
    .whatsapp { background: var(--sun); color: var(--navy); }
    @media (min-width: 992px) { .mobile-contact-bar { display: none; } }
  `]
})
export class MobileContactBar {
  readonly phoneTel = PHONE_TEL;
  readonly whatsappUrl = WHATSAPP_URL;
}
