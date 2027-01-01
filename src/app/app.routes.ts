import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Home | Palmsure',
    loadComponent: () => import('./features/home/home').then(c => c.Home)
  },
  {
    path: 'about',
    title: 'About Us | Palmsure',
    loadComponent: () => import('./features/about/about').then(c => c.About)
  },
  {
    path: 'services',
    title: 'Our Services | Palmsure',
    loadComponent: () => import('./features/services/services').then(c => c.Services)
  },
  // Old addresses (before the 3 solution blocks, 28 Dec 2026) keep working.
  { path: 'services/vehicle', redirectTo: '/services/taxi', pathMatch: 'full' },
  { path: 'services/property', redirectTo: '/services/personal', pathMatch: 'full' },
  {
    path: 'services/:id',
    title: 'Service Details | Palmsure',
    loadComponent: () => import('./features/service-detail/service-detail').then(c => c.ServiceDetail)
  },
  {
    path: 'quote',
    title: 'Get a Quote | Palmsure',
    loadComponent: () => import('./features/quote/quote').then(c => c.Quote)
  },
  {
    path: 'contact',
    title: 'Contact Us | Palmsure',
    loadComponent: () => import('./features/contact/contact').then(c => c.Contact)
  },
  // Blog (1 Jan 2027): built from content/blog at build time. The live site never calls Notion.
  {
    path: 'blog',
    loadComponent: () => import('./features/blog/blog-list').then(c => c.BlogList)
  },
  {
    path: 'blog/:slug',
    loadComponent: () => import('./features/blog/blog-post').then(c => c.BlogPostPage)
  },
  // Resources is hidden (28 Dec 2026): the articles were American, not ours.
  // The component stays in features/resources-hub for our own SA articles later.
  { path: 'resources', redirectTo: '', pathMatch: 'full' },
  {
    path: 'terms-of-service',
    title: 'Terms of Service | Palmsure',
    loadComponent: () => import('./features/terms-of-service/terms-of-service').then(c => c.TermsOfService)
  },
  {
    path: 'privacy-policy',
    title: 'Privacy Policy | Palmsure',
    loadComponent: () => import('./features/privacy-policy/privacy-policy').then(c => c.PrivacyPolicy)
  },
  // --- NEW COMPLIANCE ROUTES ---
  {
    path: 'statutory-disclosures',
    title: 'Statutory Disclosures | Palmsure',
    loadComponent: () => import('./features/statutory-disclosures/statutory-disclosures').then(c => c.StatutoryDisclosuresComponent)
  },
  {
    path: 'complaints-procedure',
    title: 'Complaints Procedure | Palmsure',
    loadComponent: () => import('./features/complaints-procedure/complaints-procedure').then(c => c.ComplaintsProcedureComponent)
  },
  {
    path: 'conflict-of-interest',
    title: 'Conflict of Interest | Palmsure',
    loadComponent: () => import('./features/conflict-of-interest/conflict-of-interest').then(c => c.ConflictOfInterestComponent)
  },
  {
    path: 'paia-manual',
    title: 'PAIA Manual | Palmsure',
    loadComponent: () => import('./features/paia-manual/paia-manual').then(c => c.PaiaManualComponent)
  }
];
