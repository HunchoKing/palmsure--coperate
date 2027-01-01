import { Component, AfterViewInit, OnDestroy, ElementRef, PLATFORM_ID, OnInit, CUSTOM_ELEMENTS_SCHEMA, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Title, Meta } from '@angular/platform-browser';
import { runMotion, revealOnScroll, parallax, wallParallax } from '../../core/motion';
import { Icon } from '../../shared/icon/icon';
import { LINES, solutionsFor } from '../../core/solutions';
import { WHATSAPP_URL } from '../../core/site';

@Component({
  selector: 'app-services',
  standalone: true,
  imports: [Icon, RouterModule],
  templateUrl: './services.html',
  styleUrls: ['./services.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class Services implements OnInit, AfterViewInit, OnDestroy {
  private platformId = inject(PLATFORM_ID);
  private titleService = inject(Title);
  private metaService = inject(Meta);
  private el = inject(ElementRef<HTMLElement>);
  private cleanup?: () => void;

  readonly lines = LINES;
  readonly whatsappUrl = WHATSAPP_URL;
  readonly solutionsFor = solutionsFor;

  ngOnInit(): void {
    this.titleService.setTitle('Our Solutions | Palmsure Insurance Brokers');
    this.metaService.updateTag({ name: 'description', content: 'Short-term insurance broker (FSP 47156): personal insurance for your car, home and belongings; commercial insurance for taxis, e-hailing and businesses.' });
  }

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.cleanup = runMotion(this.el.nativeElement, (reduced) => {
      revealOnScroll('.service-image-card', '.core-services-section', reduced, 'top 90%');
      revealOnScroll('.offering-item', '.core-offerings-section', reduced);
      wallParallax('.cta-section .brand-wall-pattern', '.cta-section', reduced);
      parallax('.cta-section .brand-mark--left', '.cta-section', reduced, -18);
      parallax('.cta-section .brand-mark--right', '.cta-section', reduced, 22);
      wallParallax('.hero-sunrise .brand-wall-pattern', '.hero-sunrise', reduced);
    });
  }

  ngOnDestroy(): void {
    this.cleanup?.();
  }
}
