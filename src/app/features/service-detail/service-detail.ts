import { Component, OnInit, OnDestroy, PLATFORM_ID, ElementRef, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { Title, Meta } from '@angular/platform-browser';
import { Subscription } from 'rxjs';
import { runMotion, revealOnScroll, parallax } from '../../core/motion';
import { Icon } from '../../shared/icon/icon';

interface KeyFeature {
  text: string;
  icon: string;
}

interface Service {
  id: string;
  title: string;
  description: string;
  keyFeatures: KeyFeature[];
  /** base name in assets/images/opt */
  image: string;
  /** size of the large file */
  largeW: number;
  largeH: number;
  /** height of the 800px file */
  h: number;
}

@Component({
  selector: 'app-service-detail',
  standalone: true,
  imports: [Icon, RouterModule],
  templateUrl: './service-detail.html',
  styleUrls: ['./service-detail.scss']
})
export class ServiceDetail implements OnInit, OnDestroy {
  private platformId = inject(PLATFORM_ID);
  private route = inject(ActivatedRoute);
  private titleService = inject(Title);
  private metaService = inject(Meta);
  private el = inject(ElementRef<HTMLElement>);
  private sub?: Subscription;
  private cleanup?: () => void;

  service: Service | undefined;

  private allServices: Service[] = [
    {
      id: 'property',
      title: 'Property Insurance',
      description: 'Your property is your most valuable asset. We source and negotiate comprehensive building and contents cover from top underwriters to ensure total peace of mind',
      keyFeatures: [
        { text: 'Negotiated Cover for Fire, Theft & Natural Disasters', icon: 'fire' },
        { text: 'Comprehensive Personal Liability Protection', icon: 'gavel' },
        { text: 'Flexible, Market-Compared Policy Structures', icon: 'sliders-horizontal' },
        { text: 'Specialised All-Risk Cover for High-Value Assets', icon: 'diamond' }
      ],
      image: 'service-property', largeW: 1600, largeH: 1067, h: 533
    },
    {
      id: 'vehicle',
      title: 'Vehicle Insurance',
      description: 'Whether it is your daily drive or a commercial fleet, we compare quotes across the market to secure the most competitive, robust motor cover available.',
      keyFeatures: [
        { text: 'Market-Compared Comprehensive & Liability Options', icon: 'shield-check' },
        { text: 'Integrated Roadside Assistance & Towing Benefits', icon: 'car-profile' },
        { text: 'Tailored Cover for Personal & Commercial Vehicles', icon: 'truck' },
        { text: 'Dedicated Claims Advocacy & Expedited Resolutions', icon: 'lightning' }
      ],
      image: 'service-vehicle', largeW: 1600, largeH: 965, h: 482
    },
    {
      id: 'business',
      title: 'Business Insurance',
      description: 'Focus on running your business while we navigate the commercial market. We negotiate custom risk portfolios to protect your assets, liabilities, and bottom line.',
      keyFeatures: [
        { text: 'Tailored Commercial Property & Asset Cover', icon: 'buildings' },
        { text: 'Specialised Public & Employer Liability', icon: 'users-three' },
        { text: 'Strategic Business Interruption Solutions', icon: 'hourglass' },
        { text: 'Industry-Specific Risk Portfolios', icon: 'squares-four' }
      ],
      image: 'service-business', largeW: 1600, largeH: 1067, h: 533
    },
    {
      id: 'personal',
      title: 'Personal Insurance',
      description: 'We analyse your unique lifestyle to source and structure the perfect personal risk portfolio, expertly negotiated to protect your loved ones.',
      keyFeatures: [
        { text: 'Market-Leading Life & Disability Cover', icon: 'first-aid-kit' },
        { text: 'Tailored Income Protection Plans', icon: 'wallet' },
        { text: 'Specialised Critical Illness Cover', icon: 'heartbeat' },
        { text: 'Strategic Retirement & Savings Solutions', icon: 'piggy-bank' }
      ],
      image: 'service-personal', largeW: 1200, largeH: 924, h: 616
    }
  ];

  ngOnInit(): void {
    this.sub = this.route.paramMap.subscribe(params => {
      const serviceId = params.get('id');
      this.service = this.allServices.find(s => s.id === serviceId);
      if (!this.service) return;

      this.updateSEO(this.service);

      if (isPlatformBrowser(this.platformId)) {
        // Moving from one service to another re-uses this component:
        // undo the old animations, then set up new ones after the view updates.
        this.cleanup?.();
        setTimeout(() => this.initMotion(), 0);
      }
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
    this.cleanup?.();
  }

  /** Path to an optimised image, e.g. img(s, '800', 'webp'). */
  img(service: Service, size: '800' | '1600', ext: 'avif' | 'webp' | 'jpg'): string {
    return `assets/images/opt/${service.image}-${size}.${ext}`;
  }

  private updateSEO(service: Service) {
    this.titleService.setTitle(`${service.title} | Palmsure Insurance Brokers`);
    this.metaService.updateTag({ name: 'description', content: service.description });
  }

  private initMotion(): void {
    // The H1 is the LCP element: it is never hidden or delayed.
    this.cleanup = runMotion(this.el.nativeElement, (reduced) => {
      parallax('.service-hero .brand-wall-pattern', '.service-hero', reduced, 18);
      revealOnScroll('.feature-item', '.features', reduced);
      parallax('.cta-section .brand-wall-pattern', '.cta-section', reduced, 14);
      parallax('.cta-section .brand-mark--left', '.cta-section', reduced, -18);
      parallax('.cta-section .brand-mark--right', '.cta-section', reduced, 22);
    });
  }
}
