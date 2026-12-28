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
  /** small label after the name, e.g. "Commercial Lines" */
  tag?: string;
  /** one plain-language line under the name */
  detail?: string;
}

interface Service {
  id: string;
  /** short name: menu, page title, quote button */
  title: string;
  /** the big heading on the page (falls back to title) */
  headline?: string;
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

  // Copy approved by Ronnie, 27 Dec 2026 (short-term insurance only:
  // personal + commercial lines). Regulated advertising under FAIS: do not
  // reword without his approval.
  private allServices: Service[] = [
    {
      id: 'property',
      title: 'Property Insurance',
      headline: 'Home & Commercial Property Insurance',
      description: 'Whether it is your family home or your business premises, tell us what you need to cover and what it is worth. We get quotes from the insurers we work with and recommend building and contents cover that fits your needs and your budget.',
      keyFeatures: [
        { text: 'Residential Buildings & Household Contents', tag: 'Personal Lines', icon: 'house' },
        { text: 'Commercial Premises, Warehouses & Stock', tag: 'Commercial Lines', icon: 'warehouse' },
        { text: 'Protection Against Fire, Theft, Storm Damage & Geyser Burst', icon: 'fire' },
        { text: 'Personal & Public Property Liability Cover', icon: 'gavel' }
      ],
      image: 'service-property', largeW: 1600, largeH: 1067, h: 533
    },
    {
      id: 'vehicle',
      title: 'Vehicle Insurance',
      headline: 'Vehicle Insurance: Taxis, E-Hailing, Private Cars & Fleets',
      description: "Whether you earn your living on the road or just need dependable cover for your family car, vehicle insurance isn't one-size-fits-all. With experience in transport insurance since 2016, we place your vehicles with insurers who understand South African roads.",
      keyFeatures: [
        { text: 'Minibus Taxis & Taxi Fleets', tag: 'Commercial Lines', icon: 'van',
          detail: 'Our core specialty since 2016. Comprehensive cover, passenger liability and loss of income/downtime options, for single taxis, whole fleets or associations.' },
        { text: 'E-Hailing – Uber, Bolt & InDrive', tag: 'Commercial Lines', icon: 'device-mobile',
          detail: 'Specialist commercial e-hailing policies that keep you compliant and covered while carrying paying passengers (a private car policy usually does not cover this).' },
        { text: 'Private Cars & Bakkies', tag: 'Personal Lines', icon: 'car-profile',
          detail: 'Quotes compared across our insurer panel, an excess that suits your budget, and options like roadside assistance and car hire.' },
        { text: 'Commercial Vehicles & LDVs', tag: 'Commercial Lines', icon: 'truck',
          detail: 'Cover for delivery vans, trucks, and business bakkies that keep your operations moving.' }
      ],
      image: 'service-vehicle', largeW: 1600, largeH: 965, h: 482
    },
    {
      id: 'business',
      title: 'Business Insurance',
      headline: 'Commercial & Business Insurance',
      description: 'Focus on running and growing your business. Tell us what your business does, what you want to insure and what it is worth. We look at what you need and what you can afford, send your details to the insurers we work with, and recommend the cover that fits.',
      keyFeatures: [
        { text: 'Commercial Property & Buildings', icon: 'buildings',
          detail: 'Offices, warehouses, workshops, and stock against fire, theft, and natural disasters' },
        { text: 'Public & Employer Liability', icon: 'users-three',
          detail: 'Legal claims from customers, visitors, or employees' },
        { text: 'Business Interruption', icon: 'hourglass',
          detail: 'Lost income and ongoing expenses if an insured event forces you to close temporarily' },
        { text: 'Goods in Transit & Electronic Equipment', icon: 'devices',
          detail: 'Stock on the move, laptops, servers, and specialised machinery' }
      ],
      image: 'service-business', largeW: 1600, largeH: 1067, h: 533
    },
    {
      id: 'personal',
      title: 'Personal Insurance',
      headline: 'Personal Short-Term Insurance',
      description: "Protect the things you work hard for every day. Tell us what you want to cover. We look at what you need and what you can afford, get quotes from the insurers we work with, and recommend straightforward short-term cover, without paying for extras you don't need.",
      keyFeatures: [
        { text: 'Private Motor Insurance', icon: 'car',
          detail: 'Comprehensive, Third-Party Fire & Theft, Third-Party Only' },
        { text: 'Home Contents Insurance', icon: 'couch',
          detail: 'Furniture, appliances, and belongings inside your home' },
        { text: 'Buildings / Homeowners Insurance', icon: 'house',
          detail: 'Physical structure, boundary walls, solar systems, and geysers' },
        { text: 'All-Risk / Portable Possessions', icon: 'device-mobile',
          detail: 'Cellphones, laptops, jewellery, and tools carried outside the home' },
        { text: 'Personal Liability Cover', icon: 'gavel',
          detail: 'Protection against accidental injury to others or damage to their property' }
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
