import { Component, AfterViewInit, OnDestroy, ElementRef, PLATFORM_ID, OnInit, CUSTOM_ELEMENTS_SCHEMA, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Title, Meta } from '@angular/platform-browser';
import { runMotion, revealOnScroll, parallax } from '../../core/motion';
import { Icon } from '../../shared/icon/icon';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [Icon, RouterModule],
  templateUrl: './about.html',
  styleUrls: ['./about.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class About implements OnInit, AfterViewInit, OnDestroy {
  private platformId = inject(PLATFORM_ID);
  private titleService = inject(Title);
  private metaService = inject(Meta);
  private el = inject(ElementRef<HTMLElement>);
  private cleanup?: () => void;


  ngOnInit(): void {
    this.titleService.setTitle('Our Story | Palmsure Insurance Brokers');
    this.metaService.updateTag({ name: 'description', content: 'Founded in 2016 by the late Ranganayi Nyamhute, Palmsure Insurance Brokers built its reputation in the taxi and transport industry.' });
  }

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const root = this.el.nativeElement as HTMLElement;
    this.cleanup = runMotion(root, (reduced) => {
      parallax('.hero-sunrise .brand-wall-pattern', '.hero-sunrise', reduced, 18);
      // The H1 (LCP) is never hidden; only the subtitle eases in.
      revealOnScroll('.hero-content .subtitle', '.hero-section', reduced, 'top bottom');
      revealOnScroll('.vision-card', '.mission-vision-section', reduced);
      revealOnScroll('.team-member-card', '.team-section', reduced);
    });
  }

  ngOnDestroy(): void {
    this.cleanup?.();
  }
}
