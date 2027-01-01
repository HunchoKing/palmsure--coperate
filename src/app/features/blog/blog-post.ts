import { Component, OnInit, AfterViewInit, OnDestroy, ElementRef, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { Title, Meta } from '@angular/platform-browser';
import { runMotion, wallParallax } from '../../core/motion';
import { WHATSAPP_URL } from '../../core/site';
import { POSTS } from './posts.generated';
import { BlogPost as Post } from './blog-post.model';
import { formatPostDate } from './blog-date';

@Component({
  selector: 'app-blog-post',
  standalone: true,
  imports: [RouterModule],
  templateUrl: './blog-post.html',
  styleUrls: ['./blog.scss'],
})
export class BlogPostPage implements OnInit, AfterViewInit, OnDestroy {
  private el = inject(ElementRef<HTMLElement>);
  private platformId = inject(PLATFORM_ID);
  private route = inject(ActivatedRoute);
  private title = inject(Title);
  private meta = inject(Meta);
  private cleanup?: () => void;

  post: Post | undefined;
  readonly whatsappUrl = WHATSAPP_URL;
  readonly formatDate = formatPostDate;

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      this.post = POSTS.find((p) => p.slug === params.get('slug'));
      if (this.post) {
        this.title.setTitle(`${this.post.title} | Palmsure Insurance Brokers`);
        this.meta.updateTag({ name: 'description', content: this.post.description });
      } else {
        this.title.setTitle('Guide not found | Palmsure Insurance Brokers');
        this.meta.updateTag({ name: 'robots', content: 'noindex' });
      }
    });
  }

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.cleanup = runMotion(this.el.nativeElement, (reduced) => {
      wallParallax('.cta-section .brand-wall-pattern', '.cta-section', reduced);
    });
  }

  ngOnDestroy(): void {
    this.cleanup?.();
    this.meta.removeTag('name="robots"');
  }
}
