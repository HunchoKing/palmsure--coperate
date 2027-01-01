// src/app/app.routes.server.ts

import { RenderMode, ServerRoute } from '@angular/ssr';
import { POSTS } from './features/blog/posts.generated';

export const serverRoutes: ServerRoute[] = [
  // Define the route with the parameter first
  {
    path: 'services/:id',
    renderMode: RenderMode.Prerender,
    // This function now returns the data in the exact format required by the build process.
    getPrerenderParams: async () => {
      const serviceIds = ['taxi', 'personal', 'business'];

      // Transform the array of strings into an array of objects, e.g., [{ id: 'property' }, { id: 'vehicle' }, ...]
      return serviceIds.map(id => ({ id: id }));
    },
  },
  // One static page per blog post (from content/blog, at build time).
  {
    path: 'blog/:slug',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => POSTS.map(p => ({ slug: p.slug })),
  },
  // The wildcard route handles all other static pages
  {
    path: '**',
    renderMode: RenderMode.Prerender
  }
];
