import { Component, AfterViewInit, OnDestroy, ElementRef, PLATFORM_ID, OnInit, CUSTOM_ELEMENTS_SCHEMA, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Title, Meta } from '@angular/platform-browser';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { Testimonials } from './components/testimonials/testimonials';
import { runMotion, revealOnScroll, parallax, wallParallax, motionOff, MOTION_EVENT } from '../../core/motion';
import { PHONE_DISPLAY, PHONE_TEL, WHATSAPP_URL, FSP_NUMBER, INSURER_LOGOS_APPROVED } from '../../core/site';
import { Icon } from '../../shared/icon/icon';
import { LINES, solutionsFor } from '../../core/solutions';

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

  readonly lines = LINES;
  readonly solutionsFor = solutionsFor;

  // [DRAFT] FAQ (28 Dec): based on what Ronnie told us; every answer needs his OK.
  readonly faqs: { q: string; a: string }[] = [
    { q: 'What is an insurance broker?',
      a: `A broker is not an insurance company. Palmsure is an authorised financial services provider (FSP ${FSP_NUMBER}) that works with several insurers. We find out what you need, get quotes from the insurers we work with and recommend the cover that suits you.` },
    { q: 'What do I need for a quote?',
      a: "Your ID and address. For a vehicle: the make, model and year, the VIN and registration number, how you use it (private, business, taxi or e-hailing), plus your driver's licence, or the taxi association for a taxi. For a business: what the business does, what you want to insure and what it's worth." },
    { q: 'How does the excess work?',
      a: 'The excess is the part of a claim you pay yourself. A higher excess usually means a lower premium; a lower excess usually means a higher premium. We help you choose what suits your budget.' },
    { q: 'I bought another car or taxi. Can you add it to my policy?',
      a: 'Yes. Send us the vehicle details and we ask your insurer to add it to your existing policy, or to quote on a new one.' },
    { q: 'What happens when I need to claim?',
      a: 'Call or WhatsApp us. We let your insurer know, help you fill in the claim form, send it in and keep you updated. Your insurer assesses and decides on the claim.' }
  ];

  ngOnInit(): void {
    this.titleService.setTitle('Palmsure Insurance Brokers | Cape Town & Mthatha');
    // "handle your policy administration" removed per brief (Phase B, item 8).
    this.metaService.updateTag({ name: 'description', content: 'Palmsure Insurance Brokers (FSP 47156): short-term insurance for taxis, e-hailing, cars, homes and businesses. We find out what you need and recommend cover from the insurers we work with.' });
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
      wallParallax('.hero-section .brand-wall-pattern', '.hero-section', reduced);
      revealOnScroll('.step-card', '.broker-section', reduced);
      revealOnScroll('.pillar-card', '.how-section', reduced);
      revealOnScroll('.solution-image-card', '.solutions-section', reduced);
      wallParallax('.cta-section .brand-wall-pattern', '.cta-section', reduced);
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
