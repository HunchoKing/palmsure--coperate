import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { OPEN_CONSENT_EVENT } from '../../core/consent';
import { Icon } from '../../shared/icon/icon';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [Icon, CommonModule, RouterLink],
  templateUrl: './footer.html',
  styleUrl: './footer.scss'
})
export class Footer {
  // Dynamic getter evaluates at runtime to ensure the current year is always live
  get currentYear(): number {
    return new Date().getFullYear();
  }

  /** Opens the cookie banner again so visitors can change their choice. */
  openCookieSettings(): void {
    window.dispatchEvent(new Event(OPEN_CONSENT_EVENT));
  }
}
