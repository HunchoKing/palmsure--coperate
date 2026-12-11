import { Component, OnInit, OnDestroy, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { readConsent, saveConsent, OPEN_CONSENT_EVENT } from '../../core/consent';

@Component({
  selector: 'app-cookie-consent',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './cookie-consent.html',
  styleUrl: './cookie-consent.scss'
})
export class CookieConsent implements OnInit, OnDestroy {
  private platformId = inject(PLATFORM_ID);
  readonly open = signal(false);
  private reopen = () => this.open.set(true);

  ngOnInit(): void {
    // Only in the browser: the server never knows a visitor's choice.
    if (!isPlatformBrowser(this.platformId)) return;
    this.open.set(readConsent() === null);
    window.addEventListener(OPEN_CONSENT_EVENT, this.reopen);
  }

  ngOnDestroy(): void {
    if (isPlatformBrowser(this.platformId)) window.removeEventListener(OPEN_CONSENT_EVENT, this.reopen);
  }

  choose(analytics: boolean): void {
    saveConsent(analytics);
    this.open.set(false);
  }
}
