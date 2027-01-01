# Blog: how it works

The blog is written in Notion and copied into this repo by a script that you
run on your own computer. The live site never talks to Notion and needs no
secret. It is built from the files in `content/blog/`.

```
Notion  --(npm run blog:sync, your computer)-->  content/blog/*.md  --(git push)-->  site build
```

## One-time setup (your computer)

1. Create a Notion integration at https://www.notion.so/my-integrations (Internal). Copy its token.
2. In Notion, open the "Palmsure — Blog" database, then ••• > Connections, and add the integration.
3. In the project folder, create a file called `.env.local` with two lines:
   ```
   NOTION_TOKEN=paste-the-token-here
   NOTION_BLOG_DATABASE_ID=448df14af359811397cde8e76f13d93c
   ```
   `.env.local` is in `.gitignore`, so it is never committed. Never paste the token anywhere else.

## Publishing a post

1. **Notion:**
   - set Status to **Published**;
   - tick **Compliance approved** (only after the Key Individual / compliance officer has checked it);
   - set **Date** to today or earlier;
   - fill in Description; Slug is optional.
2. **`npm run blog:sync`:** it prints added / updated / removed.
3. **Review:**
   - `npm start`, then open http://localhost:4200/blog;
   - `git status` shows which files changed.
4. **Commit:**
   ```
   git add content/blog public/sitemap.xml src/app/features/blog/posts.generated.ts
   git commit -m "Blog: publish <title>"
   ```
5. **Push:** `git push origin redesign/brand-refresh`. The preview rebuilds with the post.

To take a post down:
- untick Compliance approved (or change Status) in Notion;
- run `npm run blog:sync` (it removes the file);
- commit and push.

## Rules the script follows

- It exports only posts with Status = Published AND Compliance approved ticked AND Date on or before today (South African date). It asks Notion for exactly these, then checks all three again itself.
- Every other post's file in `content/blog/` is deleted.
- If Notion gives an error, nothing is changed or deleted.
- Supported in the Notion text: headings, paragraphs, bulleted and numbered lists, bold, italic, links, quotes, dividers. Other blocks (images, tables, toggles) are skipped, and the summary says so.
- The post page adds the "This is general information, not advice…" note once, under the post. If the post ends with the same note, it is not shown twice.
