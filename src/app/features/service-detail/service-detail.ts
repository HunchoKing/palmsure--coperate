import { Component, OnInit, OnDestroy, PLATFORM_ID, ElementRef, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { Title, Meta } from '@angular/platform-browser';
import { Subscription } from 'rxjs';
import { runMotion, revealOnScroll, parallax, wallParallax } from '../../core/motion';
import { Icon } from '../../shared/icon/icon';
import { WHATSAPP_URL } from '../../core/site';

interface KeyFeature {
  text: string;
  icon: string;
  /** small label after the name, e.g. "Commercial insurance" */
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
  /** big brand icon in the panel beside the features (no stock photos) */
  icon: string;
  /** quote buttons: first is the main (sun) button, the rest are outline */
  quoteButtons: string[];
  /** small print under the features list */
  note?: string;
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
  readonly whatsappUrl = WHATSAPP_URL;

  // Copy approved by Ronnie, 27 Dec 2026 (short-term insurance only:
  // personal + commercial lines). Regulated advertising under FAIS: do not
  // reword without his approval.
  private allServices: Service[] = [
    {
      // [DRAFT] new page (28 Dec plan): headline + intro are new wording, Ronnie to approve.
      // The two features are the approved Vehicle copy, moved here.
      id: 'taxi',
      title: 'Taxi & E-Hailing Insurance',
      headline: 'Taxi & E-Hailing Insurance',
      description: "Whether you own one taxi, run a fleet or drive for Uber, Bolt or inDrive, you earn your living on the road. We've arranged taxi insurance since 2016. We find out what you need and recommend cover from the insurers we work with.",
      keyFeatures: [
        { text: 'Minibus Taxis & Taxi Fleets', tag: 'Commercial insurance', icon: 'van',
          detail: 'Our core specialty since 2016. Comprehensive cover, passenger liability and loss of income/downtime options, for single taxis, whole fleets or associations. Options depend on the insurer.' },
        { text: 'E-Hailing – Uber, Bolt & inDrive', tag: 'Commercial insurance', icon: 'device-mobile',
          detail: "Cover for driving paying passengers, from insurers we work with that offer it. A normal private car policy usually doesn't cover e-hailing trips." }
      ],
      icon: 'van',
      quoteButtons: ['Get a taxi insurance quote', 'Get an e-hailing insurance quote']
    },
    {
      id: 'personal',
      title: 'Personal Insurance',
      headline: 'Personal Insurance',
      description: 'Short-term cover for your car, home and belongings. Tell us what you want to cover and what you can afford. We look at your needs, get quotes from the insurers we work with, and recommend the cover that suits you. You choose.',
      keyFeatures: [
        // [DRAFT] merged: "Private Cars & Bakkies" (old Vehicle page) + "Private Motor Insurance".
        { text: 'Private Cars & Bakkies', icon: 'car-profile',
          detail: 'Comprehensive, Third-Party Fire & Theft or Third-Party Only, with options like roadside assistance and car hire.' },
        { text: 'Home Contents Insurance', icon: 'couch',
          detail: 'Furniture, appliances, and belongings inside your home' },
        { text: 'Buildings / Homeowners Insurance', icon: 'house',
          detail: 'Physical structure, boundary walls, solar systems, and geysers' },
        { text: 'All-Risk / Portable Possessions', icon: 'device-mobile',
          detail: 'Cellphones, laptops, jewellery, and tools carried outside the home' },
        { text: 'Personal Liability Cover', icon: 'gavel',
          detail: 'Protection against accidental injury to others or damage to their property' }
      ],
      icon: 'house',
      quoteButtons: ['Get a car insurance quote', 'Get a home insurance quote'],
      note: 'Cover, options and extras depend on the insurer and the policy.'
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
          detail: 'Stock on the move, laptops, servers, and specialised machinery' },
        // moved from the old Vehicle page
        { text: 'Commercial Vehicles & LDVs', icon: 'truck',
          detail: 'Cover for delivery vans, trucks, and business bakkies that keep your operations moving.' }
      ],
      icon: 'storefront',
      quoteButtons: ['Get a business insurance quote']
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

  private updateSEO(service: Service) {
    this.titleService.setTitle(`${service.title} | Palmsure Insurance Brokers`);
    this.metaService.updateTag({ name: 'description', content: service.description });
  }

  private initMotion(): void {
    // The H1 is the LCP element: it is never hidden or delayed.
    this.cleanup = runMotion(this.el.nativeElement, (reduced) => {
      wallParallax('.service-hero .brand-wall-pattern', '.service-hero', reduced);
      revealOnScroll('.feature-item', '.features', reduced);
      wallParallax('.cta-section .brand-wall-pattern', '.cta-section', reduced);
      parallax('.cta-section .brand-mark--left', '.cta-section', reduced, -18);
      parallax('.cta-section .brand-mark--right', '.cta-section', reduced, 22);
    });
  }
}
