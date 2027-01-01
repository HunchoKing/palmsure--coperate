import { Component, AfterViewInit, OnDestroy, ElementRef, PLATFORM_ID, OnInit, CUSTOM_ELEMENTS_SCHEMA, inject } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Title, Meta } from '@angular/platform-browser';
import { runMotion, revealOnScroll, wallParallax } from '../../core/motion';
import { EmailService } from '../../core/services/email.service';
import { Icon } from '../../shared/icon/icon';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [Icon, CommonModule, ReactiveFormsModule],
  templateUrl: './contact.html',
  styleUrls: ['./contact.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class Contact implements OnInit, AfterViewInit, OnDestroy {
  private el = inject(ElementRef<HTMLElement>);
  private cleanup?: () => void;
  private platformId = inject(PLATFORM_ID);
  private titleService = inject(Title);
  private metaService = inject(Meta);
  private fb = inject(FormBuilder);
  private emailService = inject(EmailService);

  contactForm!: FormGroup;
  isSubmitting = false;
  activeMap: 'cape-town' | 'mthatha' = 'cape-town';

  ngOnInit(): void {
    this.titleService.setTitle('Contact Us | Palmsure Insurance Brokers');
    this.metaService.updateTag({ name: 'description', content: 'Get in touch with Palmsure Insurance Brokers in Athlone (Cape Town) or Mthatha. Call, WhatsApp or email one of our representatives.' });

    this.contactForm = this.fb.group({
      fullName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      contactNumber: ['', Validators.required],
      message: ['', Validators.required],
      website: [''] // hidden spam trap (honeypot)
    });
  }

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    // H1 is never hidden. Panels fade up once; nothing moves under reduced motion.
    this.cleanup = runMotion(this.el.nativeElement, (reduced) => {
      wallParallax('.hero-sunrise .brand-wall-pattern', '.hero-sunrise', reduced);
      revealOnScroll('.info-panel, .form-panel', '.main-content-section', reduced, 'top 90%');
      revealOnScroll('.map-section', '.map-section', reduced);
    });
  }

  ngOnDestroy(): void {
    this.cleanup?.();
  }

  selectMap(map: 'cape-town' | 'mthatha'): void {
    this.activeMap = map;
  }

  onSubmit(): void {
    if (this.contactForm.invalid) return;

    this.isSubmitting = true;
    this.emailService.sendContactForm(this.contactForm.value).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.contactForm.reset();
        alert('Thank you for reaching out! We will get back to you shortly.');
      },
      error: (err) => {
        console.error('Email failed:', err);
        this.isSubmitting = false;
        alert('Connection error. Please call 021 699 8370.');
      }
    });
  }
}
