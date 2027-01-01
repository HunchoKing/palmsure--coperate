import { Component, OnInit, AfterViewInit, OnDestroy, ElementRef, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Title, Meta } from '@angular/platform-browser';
import { runMotion, revealOnScroll, wallParallax } from '../../core/motion';
import { POSTS } from './posts.generated';
import { formatPostDate } from './blog-date';

@Component({
  selector: 'app-blog-list',
  standalone: true,
  imports: [RouterModule],
  templateUrl: './blog-list.html',
  styleUrls: ['./blog.scss'],
})
export class BlogList implements OnInit, AfterViewInit, OnDestroy {
  private el = inject(ElementRef<HTMLElement>);
  private platformId = inject(PLATFORM_ID);
  private title = inject(Title);
  private meta = inject(Meta);
  private cleanup?: () => void;

  /** newest first (sorted by scripts/blog-build.mjs) */
  readonly posts = POSTS;
  readonly formatDate = formatPostDate;

  ngOnInit(): void {
    this.title.setTitle('Learn About Insurance | Palmsure Insurance Brokers');
    this.meta.updateTag({
      name: 'description',
      content: 'Plain-English guides from our representatives: what a broker does, how cover works, and what to do when you need to claim.',
    });
  }

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.cleanup = runMotion(this.el.nativeElement, (reduced) => {
      wallParallax('.hero-sunrise .brand-wall-pattern', '.hero-sunrise', reduced);
      revealOnScroll('.post-card', '.posts-section', reduced, 'top 90%');
    });
  }

  ngOnDestroy(): void { this.cleanup?.(); }
}
