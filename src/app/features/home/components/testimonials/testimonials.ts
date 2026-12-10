import { Component, AfterViewInit, OnDestroy, PLATFORM_ID, ElementRef, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { runMotion, revealOnScroll } from '../../../../core/motion';
import { GOOGLE_REVIEWS_URL } from '../../../../core/site';

interface Review {
  name: string;
  role: string;
  text: string;
  /** language code when the review is not in English (helps screen readers) */
  lang?: string;
}

@Component({
  selector: 'app-testimonials',
  standalone: true,
  templateUrl: './testimonials.html',
  styleUrls: ['./testimonials.scss']
})
export class Testimonials implements AfterViewInit, OnDestroy {
  private platformId = inject(PLATFORM_ID);
  private el = inject(ElementRef<HTMLElement>);
  private cleanup?: () => void;

  readonly googleReviewsUrl = GOOGLE_REVIEWS_URL;

  // Review wording is unchanged (real client words). Only the emojis were removed.
  readonly reviews: Review[] = [
    {
      name: 'Yanga Gxaba',
      role: 'Client',
      text: 'I had a pleasant experience with the registration of the insurance and the fast responses received. I love the fact I was called when I had a question about anything. Very much satisfied with everything from beginning to end.'
    },
    {
      name: 'Z Tu',
      role: 'Client',
      text: 'I am very happy with your service. You truly go above and beyond and show how deeply you care about your clients.'
    },
    {
      name: 'Makwande Zimela',
      role: 'Driver',
      lang: 'xh',
      text: 'Ndithathe ithuba ndibulele kuwe mnumzana Ronnie ngokundinceda. Ndithe ngofika kwam kwi Palmsure wandamkela ngezandla ezishushu. Xa ndifaka i-claim wandinceda ngazo zonke izinto edingekayo. Qhubeka usenza kakuhle. Enkosi kakhulu.'
    }
  ];

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.cleanup = runMotion(this.el.nativeElement, (reduced) => {
      revealOnScroll('.review-card', '.testimonials-section', reduced);
    });
  }

  ngOnDestroy(): void {
    this.cleanup?.();
  }
}
