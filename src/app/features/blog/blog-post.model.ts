/** One blog post, built from content/blog/<slug>.md by scripts/blog-build.mjs. */
export interface BlogPost {
  slug: string;
  title: string;
  /** YYYY-MM-DD */
  date: string;
  description: string;
  author: string;
  stage: string;
  tags: string[];
  /** the post body as HTML (from our own Markdown, links checked) */
  html: string;
}
