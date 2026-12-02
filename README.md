# Beer Chronicles

[Beer Chronicles](https://beer-chronicles.org) is a curated, source-based interactive timeline and connected knowledge graph of beer history. It combines permanent historical event pages with chronological exploration, thematic Storylines, tags, related entries, source references, and editorial context.

The live website is the canonical view of currently published content.

## Technology

- Next.js 16 with the App Router
- React 19 and TypeScript
- Tailwind CSS
- Supabase as the published-data source
- Static export hosted on GitHub Pages

## Repository structure

- `src/app/` — routes, metadata, sitemap, and static-export endpoints
- `src/components/` — timeline, filters, event cards, modals, and shared UI
- `src/lib/` — data access, types, URL helpers, and Storyline/domain utilities
- `tests/` — chronology and event-URL tests
- `scripts/` — build, validation, maintenance, and audit helpers
- `docs/` — development, source-audit, and technical-maintenance guides
- `social/` — social assets, campaign packages, and the Visibility Cockpit; see [folder guide](social/README.md)
- `social/campaigns/2026-q4/exports/` — Christmas calendar exports for Workflowy
- `sql/` — proposals without a local completion record; see [SQL folder guide](sql/README.md)
- `audits/editorial-research/` — retained local research and map provenance (ignored by Git)
- `.agents/skills/` — task-specific Codex workflows
- `AGENTS.md` — repository governance and editorial safeguards

Generated build output is written to `out/` and is not committed. Local
`out/`, `test-results/`, `output/`, and generated reports under `artifacts/` can
be removed when no longer needed; the relevant build, test, or reporting command
recreates its output. Retained reviews, local backups, and research belong under
the ignored `audits/` folder. Root ESLint checks the website; the separate
Visibility Cockpit uses its own `npm test` and `npm run check` commands.
Rebuilding with live data still requires the approval in `AGENTS.md`.

## Local development

Use Node.js 24 (`.nvmrc`) and npm, matching the deployment workflow.
`npm run dev` prepares a live Supabase snapshot and requires the explicit
conversational backend approval described in `AGENTS.md`.

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The application reads published timeline data from Supabase. A production build therefore requires network access and availability of the live data source. No private Supabase credentials are required for the current public read-only application setup.

## Checks

```bash
npm run lint
npm run typecheck
npm test
git diff --check
```

Browser, payload, build, and publication checks are documented in the
[development and deployment guide](docs/development-and-deployment.md).
`npm run check:source-links` audits the published site's links; see the
[source-link audit guide](docs/source-link-audits.md) for interpretation and
review-history rules.

## Deployment

Pushing to `main` triggers `.github/workflows/deploy.yml` and publishes the
static export to GitHub Pages. Do not push solely to test a change. The full
workflow and publication safeguards are in the
[development and deployment guide](docs/development-and-deployment.md).

## Editorial and contribution safeguards

Beer Chronicles is curated. Historical entries, dates, sources, tags, Storylines, and relationships require human editorial review. Automated tooling must not directly create, change, delete, or publish editorial records in Supabase.

For complete repository rules and task routing, read [`AGENTS.md`](./AGENTS.md). Relevant reusable workflows are maintained under [`.agents/skills/`](./.agents/skills/).

## Operations guides

- [Development, validation, deployment, and URL preservation](docs/development-and-deployment.md)
- [Source-link audits and manual-review rules](docs/source-link-audits.md)
- [Performance diagnostics, capacity, and monthly maintenance](docs/technical-maintenance.md)

For an independent read-only Storyline audit, use the existing helper:

```bash
./scripts/audit-storyline "Storyline Name"
```

It invokes the `beer-audit` profile and `storyline-audit` skill and saves reports
under ignored `audits/`. It resolves the repository root from its own location.
