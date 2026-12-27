import { Component, AfterViewInit, OnDestroy, ElementRef, PLATFORM_ID, OnInit, CUSTOM_ELEMENTS_SCHEMA, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Title, Meta } from '@angular/platform-browser';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { Testimonials } from './components/testimonials/testimonials';
import { runMotion, revealOnScroll, parallax, motionOff, MOTION_EVENT } from '../../core/motion';
import { PHONE_DISPLAY, PHONE_TEL, WHATSAPP_URL, FSP_NUMBER, INSURER_LOGOS_APPROVED } from '../../core/site';
import { Icon } from '../../shared/icon/icon';

interface InsuranceService {
  id: string;
  title: string;
  /** base name in assets/images/opt (without -800/-1600 and extension) */
  image: string;
  /** real width of the large file (one source photo is only 1200px wide) */
  largeW: number;
  /** height of the 800px file, so the browser can reserve space */
  h: number;
  description: string;
}

interface InsurerLogo { name: string; file: string; w: number; h: number; }

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [Icon, RouterModule, Testimonials],
  templateUrl: './home.html',
  styleUrls: ['./home.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class Home implements OnInit, AfterViewInit, OnDestroy {
  private platformId = inject(PLATFORM_ID);
  private titleService = inject(Title);
  private metaService = inject(Meta);
  private el = inject(ElementRef<HTMLElement>);
  private cleanup?: () => void;

  readonly phoneDisplay = PHONE_DISPLAY;
  readonly phoneTel = PHONE_TEL;
  readonly whatsappUrl = WHATSAPP_URL;
  readonly fsp = FSP_NUMBER;

  // Only logos with written permission are shown (see INSURER_LOGOS_APPROVED).
  private readonly allInsurers: InsurerLogo[] = [
    { name: 'VUM', file: 'vum-logo', w: 188, h: 73 },
    { name: 'Momentum', file: 'momentum-logo', w: 198, h: 27 },
    { name: 'SA Taxi', file: 'sa-taxi-logo', w: 165, h: 77 },
    { name: 'Auto & General', file: 'auto-and-general-logo', w: 172, h: 35 },
    { name: '1st for Women', file: '1st-for-women-logo', w: 162, h: 84 },
    { name: 'CTU', file: 'ctu-logo', w: 200, h: 70 }
  ];
  readonly insurers = this.allInsurers.filter(l => INSURER_LOGOS_APPROVED.includes(l.name));

  readonly services: InsuranceService[] = [
    {
      id: 'personal',
      title: 'Personal Insurance',
      image: 'service-personal', largeW: 1200, h: 616,
      description: 'Comprehensive coverage tailored for individuals and families.'
    },
    {
      id: 'property',
      title: 'Property Insurance',
      image: 'service-property', largeW: 1600, h: 533,
      description: 'Comprehensive coverage against fire, theft, and natural disasters for your home.'
    },
    {
      id: 'vehicle',
      title: 'Vehicle Insurance',
      image: 'service-vehicle', largeW: 1600, h: 482,
      description: 'Protection for private cars, e-hailing (Uber/Bolt), taxis, and commercial fleets.'
    },
    {
      id: 'business',
      title: 'Business Insurance',
      image: 'service-business', largeW: 1600, h: 533,
      description: 'Risk management, liability, and bespoke coverage for your enterprise.'
    }
  ];

  ngOnInit(): void {
    this.titleService.setTitle('Palmsure Insurance Brokers | Cape Town & Mthatha');
    // "handle your policy administration" removed per brief (Phase B, item 8).
    this.metaService.updateTag({ name: 'description', content: 'Palmsure provides reliable Personal, Business, and Vehicle insurance. We compare top underwriters to find cover that fits.' });
  }

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    gsap.registerPlugin(ScrollTrigger);
    const root = this.el.nativeElement as HTMLElement;

    this.cleanup = runMotion(root, (reduced) => {
      // Hero: the H1 is the LCP element, so it is never hidden. Only the
      // badge, subtitle and buttons slide in, and only transform + opacity.
      // (Selectors are scoped to this page by runMotion.)
      if (!reduced) {
        gsap.from('.hero-content > :not(h1)', {
          y: 16, opacity: 0, duration: 0.5, stagger: 0.06, ease: 'power2.out'
        });
      }
      parallax('.hero-animation', '.hero-section', reduced, 10);
      parallax('.hero-section .brand-wall-pattern', '.hero-section', reduced, 18);
      revealOnScroll('.pillar-card', '.how-section', reduced);
      revealOnScroll('.solution-image-card', '.solutions-section', reduced);
      parallax('.cta-section .brand-wall-pattern', '.cta-section', reduced, 14);
      parallax('.cta-section .brand-mark--left', '.cta-section', reduced, -18);
      parallax('.cta-section .brand-mark--right', '.cta-section', reduced, 22);
    });

    // Umbrella animation: pause it when the visitor switched animations off
    // (footer switch) or their phone/computer asks for less motion.
    const player = root.querySelector('dotlottie-player') as (HTMLElement & { play?: () => void; pause?: () => void }) | null;
    if (player) {
      const sync = () => {
        try { if (motionOff()) player.pause?.(); else player.play?.(); } catch { /* player not ready yet */ }
      };
      player.addEventListener('ready', sync);
      player.addEventListener('play', () => { if (motionOff()) sync(); });
      window.addEventListener(MOTION_EVENT, sync);
      this.stopLottieSync = () => window.removeEventListener(MOTION_EVENT, sync);
      sync();
    }
  }

  private stopLottieSync?: () => void;

  ngOnDestroy(): void {
    this.cleanup?.();
    this.stopLottieSync?.();
  }
}
