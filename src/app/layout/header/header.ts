import { Component, HostListener, inject, PLATFORM_ID } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { PHONE_DISPLAY, PHONE_TEL } from '../../core/site';
import { Icon } from '../../shared/icon/icon';

/**
 * Site header: solid white, full width, sticky.
 * Once you scroll, it gets a hairline border + soft shadow (no floating pill).
 * Below 992px the nav becomes a slide-in drawer.
 */
@Component({
  selector: 'app-header',
  standalone: true,
  imports: [Icon, RouterLink, RouterLinkActive],
  templateUrl: './header.html',
  styleUrls: ['./header.scss']
})
export class Header {
  private platformId = inject(PLATFORM_ID);
  private document = inject(DOCUMENT);

  readonly phoneDisplay = PHONE_DISPLAY;
  readonly phoneTel = PHONE_TEL;

  isMobileMenuOpen = false;
  isScrolled = false;

  @HostListener('window:scroll')
  onScroll(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.isScrolled = window.scrollY > 8;
    }
  }

  // Escape closes the drawer (keyboard users).
  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.isMobileMenuOpen) this.closeMobileMenu();
  }

  toggleMobileMenu(): void {
    this.setMenu(!this.isMobileMenuOpen);
  }

  closeMobileMenu(): void {
    this.setMenu(false);
  }

  private setMenu(open: boolean): void {
    this.isMobileMenuOpen = open;
    // Stop the page behind the drawer from scrolling.
    this.document.body.classList.toggle('menu-open', open);
  }
}
