# Installation, verification, and service requirements

Verified on 2026-11-12 from https://github.com/chimdiii/coldoutboundskills at
`3d037b3317eb914ad4ee2317c6a5f28c61303bb3` plus the local repairs in this bundle.

## Installed scope

28 skill folders are registered in `/home/agent/.codex/skills` as symbolic links
to `/workspace/work/outbound/skills`. Keep the checkout in place. This installs
into this managed environment; it does not install onto your personal computer
or activate a ChatGPT plugin. Restart the Codex session to refresh its skill list.
The current session's skill catalog did not hot-refresh after registration.
Repairs are saved on the review branch `codex/verify-outbound-installation` in
`chimdiii/coldoutboundskills`; the default branch has not been changed.

## Reproduce the installation

Use Node.js 22+ and npm. Extract the patched source bundle into a persistent directory.
From its root:

```bash
npm ci
npm run check
npm run validate:skills
npm test
npm run install:skills
```

The installer checks conflicts before writing, never replaces another skill, and
can be repeated. To preview a custom destination:
`npm run install:skills -- --dest=/absolute/path/to/skills`.

For local credentials, copy `.env.example` to `.env` and edit it privately.
In this managed cloud environment, use environment secret settings instead.
Never put secrets in chat or Git. Shell settings take precedence over root `.env`,
which takes precedence over the legacy starter-kit `.env`.
Run `npm run verify:credentials` after configuring the relevant services. This
legacy checker probes five services (Dynadot, Zapmail, Prospeo, Smartlead, Instantly)
and expects domain setup plus a lead source and sending platform; it is not a
universal test of all optional providers. It may make billable provider requests.

## MCP requirements

**No MCP server is required by the bundled scripts.** They use direct HTTP APIs.
The GitHub plugin was used to locate and verify the source repository; it is not
a campaign runtime dependency. Claude Code's Task tool in the upstream guides
means host-native agent delegation, not an MCP server. In Codex, use its available
agent tools or process batches sequentially. No extra Anthropic/OpenAI API key
is required for conversation-based strategy, copywriting, or classification.

## APIs and subscriptions

| Service | Secret or setting | Used for | When needed |
|---|---|---|---|
| Smartlead | `SMARTLEAD_API_KEY` | Campaign drafts, leads, inboxes, analytics, reply retrieval, audits | Sending and operational Smartlead skills |
| Prospeo | `PROSPEO_API_KEY` | People search and email enrichment | Prospeo exports and auto-research |
| Dynadot | `DYNADOT_API_KEY` | Domain availability and purchasing | New sending domains; API access/IP rules may also apply |
| Zapmail | `ZAPMAIL_API_KEY` | Domain/inbox provisioning | Zapmail setup; unnecessary if infrastructure already exists |
| MillionVerifier | `MILLIONVERIFIER_API_KEY` | Email validation | Auto-research enrichment/verification |
| Blitz | `BLITZ_API_KEY`, optional `BLITZ_BASE_URL` | Contact and company enrichment | Blitz list building and company-phone enrichment; upstream examples disagree on base URL, so confirm against your account's provider documentation |
| RapidAPI: Maps Data API | `RAPIDAPI_KEY` plus Maps Data subscription | Google Maps business discovery | Google Maps guide; source project must be assembled from its examples |
| RapidAPI: Realtime LinkedIn Bulk Data | `RAPIDAPI_KEY` plus LinkedIn provider subscription | LinkedIn profiles and engagement data | Profile enrichment; competitor guide needs an implementation |
| RapidAPI: OpenWeb Ninja / Google Search | `RAPIDAPI_KEY` plus matching subscription | Company news search | Bundled `company-news.ts` uses the RapidAPI gateway |
| Instantly | `INSTANTLY_API_KEY` | Campaign and lead management | Alternative sender for starter-kit scripts; Smartlead-specific skills still require Smartlead |
| OpenRouter | `OPENROUTER_API_KEY` | Model-based company analysis | Starter-kit AI enrichment; optional independently implemented competitor discovery |
| OpenWebNinja direct API | `OPENWEBNINJA_KEY` | Direct-provider enrichment described by upstream docs | Documented option; bundled company-news script actually uses RapidAPI instead |
| DiscoLike | `DISCOLIKE_API_KEY` | Lookalike-company discovery | `disco-like` |

You do not need all providers. Planning and the synthetic test need no keys.
For existing infrastructure, a typical live path uses Smartlead + Prospeo +
MillionVerifier. Add Dynadot + Zapmail when creating domains and inboxes.
No configured credential values were found in this environment, so no live
provider authentication, credits, inbox health, or campaign sending was verified.

## Repairs included

- Added a root package manifest, pinned lockfile, TypeScript configuration,
  repeatable installer, skill validator, and eight integration/regression tests.
- Corrected README installation commands and inconsistent skill counts.
- Added the missing `name` metadata for the Zapmail skill.
- Unified environment loading across executable scripts without overriding shell secrets.
- Fixed shared CLI parsing for `--flag=value` and repeated flags.
- Replaced fragile CSV parsing in shared utilities and the list scorecard.
- Replaced the uploader's incomplete YAML parser with full YAML support for multiline copy.
- Added credential-free `--dry-run` validation to the draft uploader.
- Made partial uploads fail rather than report success; auto-research cannot activate
  after a failed lead batch. Failed inbox attachment also fails explicitly.
- Fixed two pre-existing TypeScript type errors and the inbox CSV selector's ESM import.
- Replaced shell-based DNS queries with Node's DNS API, removing the `dig`
  installation requirement and avoiding shell interpolation. DNS infrastructure
  errors now fail rather than being silently labeled missing DNS records.
- Added the missing DiscoLike key to the root environment template.
- Updated the CSV dependency after the security audit found an advisory.
- Removed advertised competitor and ICP batch commands whose implementations do not exist.

## Remaining upstream guide limitations

These are installed documents, not missing npm dependencies:

- `competitor-engagers`: no bundled automated CLI, resume implementation, or
  authentication checker. The guide now says so and describes the manual/provider route.
- `google-maps-list-builder`: provides a source-code tutorial, not a ready-made scraper.
  Assemble and validate its project against your subscribed API before using it.
  Its historical `data/us-zip-codes.csv` reference is inaccurate; upstream stores
  that asset under `Common Outbound Lists/us-zip-codes.csv`, excluded from this
  lightweight skill bundle.
- `icp-prompt-builder`: no bundled `score-batch.ts`; use the host-agent workflow.
- `/email-waterfall` and `/GEX:Full-TAM-Waterfall`: referenced upstream but absent.
  A separately configured enrichment/verification workflow is needed.
- Several APIs and cost estimates are historical upstream examples. Compilation
  and mocked tests do not establish that current paid-service schemas match them.

## Test case after installation

A synthetic company, a reserved example.com recipient, a quoted company name,
and a multiline YAML email body are included under `examples/synthetic-campaign/`.

```bash
npx tsx skills/smartlead-campaign-upload-public/scripts/upload.ts \
  --leads=examples/synthetic-campaign/leads.csv \
  --variants=examples/synthetic-campaign/variants.yaml \
  --dry-run
```

Expected result:

```json
{"dryRun":true,"campaign":"Synthetic installation test - do not send","leads":1,"sequences":1,"variants":1,"status":"DRAFT","networkRequests":0}
```

The same command was also executed via the installed path under
`/home/agent/.codex/skills/smartlead-campaign-upload-public/` and passed.
Do not remove `--dry-run` from the synthetic example for a real upload.

`npm test` additionally exercises the full draft upload against a strict mocked
Smartlead service: create campaign, save sequence, select and attach an inbox,
upload the lead, save settings, and set schedule. It asserts no activation request,
checks preserved CSV/YAML content, and verifies rejected batches exit with failure.
Other tests cover flags, CSV quoting/newlines, invalid schema rejection, a
100-lead scorecard with YAML ICP filters, and repeatable installation of 28 skills.

Live launch remains pending credentials and real business/campaign inputs.
