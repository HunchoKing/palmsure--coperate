import { Component, AfterViewInit, OnDestroy, ElementRef, PLATFORM_ID, OnInit, CUSTOM_ELEMENTS_SCHEMA, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Title, Meta } from '@angular/platform-browser';
import { runMotion, revealOnScroll, parallax } from '../../core/motion';
import { Icon } from '../../shared/icon/icon';

interface ServiceOffering {
  id: string;
  /** base name in assets/images/opt */
  image: string;
  /** real width of the large file */
  largeW: number;
  /** height of the 800px file */
  h: number;
  title: string;
}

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

  readonly services: ServiceOffering[] = [
    { id: 'personal', image: 'service-personal', largeW: 1200, h: 616, title: 'Personal Insurance' },
    { id: 'property', image: 'service-property', largeW: 1600, h: 533, title: 'Property Insurance' },
    { id: 'vehicle', image: 'service-vehicle', largeW: 1600, h: 482, title: 'Vehicle Insurance' },
    { id: 'business', image: 'service-business', largeW: 1600, h: 533, title: 'Business Insurance' }
  ];

  ngOnInit(): void {
    this.titleService.setTitle('Our Solutions | Palmsure Insurance Brokers');
    this.metaService.updateTag({ name: 'description', content: 'Comprehensive insurance solutions tailored to protect what matters most to you.' });
  }

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.cleanup = runMotion(this.el.nativeElement, (reduced) => {
      revealOnScroll('.service-image-card', '.core-services-section', reduced, 'top 90%');
      revealOnScroll('.offering-item', '.core-offerings-section', reduced);
      revealOnScroll('.feature-card', '.why-choose-us-section', reduced);
      parallax('.cta-section .brand-wall-pattern', '.cta-section', reduced, 14);
      parallax('.cta-section .brand-mark--left', '.cta-section', reduced, -18);
      parallax('.cta-section .brand-mark--right', '.cta-section', reduced, 22);
      parallax('.hero-sunrise .brand-wall-pattern', '.hero-sunrise', reduced, 18);
    });
  }

  ngOnDestroy(): void {
    this.cleanup?.();
  }
}
