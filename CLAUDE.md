# Palmsure website: instructions for Claude

## Project tracking (Notion)
Tracker page (Ops Board row "Palmsure website refresh"):
https://app.notion.com/p/42fdf14af35981b58cbfc774eb194496
Full brief (4 phases): https://app.notion.com/p/42bdf14af35981fabbc1f4e31289bb70
Evidence Log (before/after numbers): collection://424df14a-f359-81bb-bab3-000ba5d0bf94

START of every session:
1. Fetch the tracker page. Read the phase table and the "Decisions &
   feedback log". That tells you which phase we're on and what Ronnie
   asked for. If the chat and Notion disagree, Notion wins; ask me.
2. Tell me in 2-3 lines: current phase, what's done, what you'll do next.

WHILE working: follow the brief. Never push or merge to main. Never put
keys or secrets in the repo, in Notion or in chat.

END of every phase (before you STOP and wait for "go"):
1. Phase table on the tracker page: set this phase's Status to
   "Ready for review", paste the Vercel preview URL, and set the next
   phase to "Next".
2. Under "Decisions & feedback log" add one dated line: what you
   changed, anything you couldn't do, and every [DRAFT] block added.
3. Ops Board properties on the same page: update "Next step" to what
   Ronnie must review/do next. Leave Status as "In progress" (only
   Ronnie sets Done).
4. Lighthouse / Core Web Vitals numbers (Phase A = BEFORE, Phase D =
   AFTER): add a row to the Evidence Log with date, page, and scores.
5. Then give me the short report in chat as the brief says.

WHEN I give feedback in chat: add it to the decisions log first (one
dated line), then do it.

RULES for Notion: only edit the tracker page and add Evidence Log rows.
Never delete anything, never edit other Notion pages, never mark a
phase "Done" (I do that after I've verified the preview).
