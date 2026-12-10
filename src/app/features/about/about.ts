import { Component, AfterViewInit, OnDestroy, ElementRef, PLATFORM_ID, OnInit, CUSTOM_ELEMENTS_SCHEMA, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Title, Meta } from '@angular/platform-browser';
import { runMotion, revealOnScroll, parallax, countUp } from '../../core/motion';
import { SHOW_STATS } from '../../core/site';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [RouterModule],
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

  readonly showStats = SHOW_STATS;

  ngOnInit(): void {
    this.titleService.setTitle('Our Story | Palmsure Insurance Brokers');
    this.metaService.updateTag({ name: 'description', content: 'Founded in 2016, Palmsure Insurance Brokers has evolved into a comprehensive insurance powerhouse.' });
  }

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const root = this.el.nativeElement as HTMLElement;
    this.cleanup = runMotion(root, (reduced) => {
      // The H1 (LCP) is never hidden; only the subtitle eases in.
      revealOnScroll('.hero-content .subtitle', '.hero-section', reduced, 'top bottom');
      parallax('.parallax-bg', '.founder-card', reduced, 10);
      revealOnScroll('.vision-card', '.mission-vision-section', reduced);
      revealOnScroll('.team-member-card', '.team-section', reduced);
      if (this.showStats) {
        revealOnScroll('.impact-pill', '.impact-section', reduced);
        countUp(root, reduced);
      }
    });
  }

  ngOnDestroy(): void {
    this.cleanup?.();
  }
}
