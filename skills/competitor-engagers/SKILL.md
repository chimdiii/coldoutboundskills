---
name: competitor-engagers
description: Find people actively engaging with competitor LinkedIn posts. Given a website URL, discovers competitors, fetches their company and employee posts, collects all commenters and reactors, and outputs a deduplicated CSV of engaged prospects. Use when someone wants to find leads from competitor engagement, build outreach lists from LinkedIn activity, or analyze who interacts with competitor content.
user_invocable: true
---

> Codex compatibility: resolve paths from this skill's installed directory or the
> repository checkout; historical `~/cold-email-ai-skills` paths are examples.
> Run TypeScript scripts with the checkout's local `tsx` (installed by `npm ci`).
> Claude's Task tool means host-native agent delegation; use sequential batches
> if delegation is unavailable. No MCP server is required. `/email-waterfall`
> and `/GEX:Full-TAM-Waterfall` are not included; use a separately configured
> email-verification provider or obtain the missing workflow before invoking them.


# Competitor Engagers

Finds people who are actively engaging with your competitors on LinkedIn — the highest-intent prospects for cold outreach.

## Required step: Qualify with /icp-prompt-builder (do not skip)

After collecting the engager CSV, sample ~50 rows and run `/icp-prompt-builder` before scaling further. LinkedIn engagement alone doesn't guarantee ICP fit — someone who reacted to a competitor's post might be a peer, a candidate, a student, or an actual buyer. Qualifying filters separates them.

**Why required:** unfiltered engager lists typically have 30-50% non-ICP rows (fans, peers, recruiters, students). Running `/icp-prompt-builder` on a 50-row sample, tuning the qualification prompt, then applying it to the full list cuts wasted enrichment + send costs. Takes 10-15 min.

## Implementation status

This repository contains the workflow guide, but does **not** include the
competitor-engagers CLI or an npm command for it. Do not run the previously
referenced `npm run competitor-engagers` command: there is no implementation.
No automated run, resume, or auth-check is available from this skill alone.

For a manual run, obtain competitor LinkedIn URLs from the user, use an available
LinkedIn data provider with its documented API and the user's RapidAPI subscription,
then deduplicate engagement records and qualify them with `/icp-prompt-builder`.
Do not invent provider endpoints. An automated scraper needs a separate implementation
and live provider validation before this workflow can run unattended.

Provider requirements: `RAPIDAPI_KEY` plus a Realtime LinkedIn Bulk Data subscription.
`OPENROUTER_API_KEY` is optional for an independently implemented AI discovery step.
Store credentials in the repository-root `.env` or environment settings.

## Notes

- Skips people employed at the target company OR any of the competitor companies
- Comments and reactions only (reposts not collected)
- 90-day lookback window for posts
- Fetches up to 200 employees per competitor
- One row per person in output (deduplicated, sorted by engagement count)
- Checkpoint saved at `~/output/competitor-engagers/{domain}-checkpoint.json`

---

## What to do next

**Run `/icp-prompt-builder`** on a 50-row sample of the engagers CSV (required step — LinkedIn engagement alone doesn't guarantee ICP fit). Then `/list-quality-scorecard` on the filtered list.

**Or wait:** if your sample shows heavy non-ICP noise (>50% fans/peers/recruiters), the competitors you chose may be too broad. Re-run this skill with tighter competitor selection.

## Related skills

- `/icp-prompt-builder` — required filter pass on this skill's output
- `/list-quality-scorecard` — grade the filtered list
- `/email-waterfall` — if LinkedIn engagement doesn't include emails
- `/campaign-copywriting` — write copy referencing their specific engagement pattern
