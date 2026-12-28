/**
 * The solutions, in two clear groups (Ronnie, 28 Dec 2026): short-term
 * PERSONAL lines and short-term COMMERCIAL lines. Taxi & e-hailing is
 * commercial (our core), so it sits first in the Commercial group.
 * Used by Home, Our Solutions and the mobile menu, so they always match.
 * Old addresses /services/vehicle and /services/property redirect (app.routes.ts).
 *
 * [DRAFT] the summaries and group intros: new wording, Ronnie to approve (FAIS advertising).
 */
export type Line = 'Personal' | 'Commercial';

/** The two kinds of short-term insurance, kept clearly apart on the site. */
export const LINES: { line: Line; heading: string; intro: string }[] = [
  { line: 'Personal', heading: 'Personal Lines', intro: 'Short-term insurance for you and your family.' },
  { line: 'Commercial', heading: 'Commercial Lines', intro: 'Short-term insurance for your taxi, e-hailing vehicle or business.' }
];

export interface Solution {
  id: 'taxi' | 'personal' | 'business';
  line: Line;
  title: string;
  icon: string;
  summary: string;
}

export const SOLUTIONS: Solution[] = [
  {
    id: 'taxi',
    line: 'Commercial',
    title: 'Taxi & E-Hailing',
    icon: 'van',
    summary: 'Minibus taxis, taxi fleets and associations, and e-hailing drivers on Uber, Bolt and InDrive.'
  },
  {
    id: 'personal',
    line: 'Personal',
    title: 'Personal',
    icon: 'house',
    summary: 'Your car or bakkie, your home and contents, and the things you carry, like phones and laptops.'
  },
  {
    id: 'business',
    line: 'Commercial',
    title: 'Business',
    icon: 'storefront',
    summary: 'Your premises and stock, liability, business interruption, goods in transit and commercial vehicles.'
  }
];

export const solutionsFor = (line: Line) => SOLUTIONS.filter(s => s.line === line);
