# Agent guidance — pcf-starter

Rules every contributor — human or AI — follows in this repo. New to the repo? Read [`docs/getting-started.md`](./docs/getting-started.md) once for orientation.

The starter ships a working example (`src/InitiativeList/dataverse/records.ts` + `src/InitiativeList/components/InitiativeList.tsx`) showing one shape end-to-end. Treat it as a starting point, not a template to copy line for line. Stay consistent with whatever pattern is already in the project.

## What this project is

A PowerApps Component Framework (PCF) **standard React dataset control**, namespaced `ContextAnd.InitiativeList`. The control renders a bound dataset (the example wires up `pum_initiative` records) and is deployed to a Dataverse environment as a code component inside a solution.

## Mental model

- **The platform owns the lifecycle.** `index.ts` exports a class with `init` / `updateView` / `getOutputs` / `destroy`. The platform calls these — never call them yourself.
- **Two run modes.**
  - Local: `npm start` boots the PCF test harness at `http://localhost:8181`. It reads `src/tests/helpers/harnessData.json` and re-renders on save.
  - Deployed: the host model-driven app passes a real `ComponentFramework.Context` with live `pum_initiative` rows.
- **One host-agnostic mapper.** All Dataverse → typed-domain translation happens in `src/InitiativeList/dataverse/records.ts`. Components consume typed `Initiative[]`, never raw `DataSet`. Swapping data sources means rewriting the mapper, nothing else.

## Code expectations (also enforced by ESLint)

- Max 300 lines/file, 80 lines/function, cyclomatic complexity 10.
- No `any` — use `unknown` and narrow, or write proper types.
- No `console.log` — `console.warn` / `console.error` only for user-facing problems.
- Every new component or hook ships a `*.test.tsx` next to it (under `src/tests/`).
- No new dependencies without a clear reason and user approval.

## Workflow

```bash
npm install
npm run refreshTypes   # generate ComponentFramework typings from the manifest
npm start              # PCF test harness on http://localhost:8181
npm run lint
npm run typecheck
npm run test
npm run build
```

Edit the manifest? Re-run `npm run refreshTypes`. Typechecks and `index.ts`'s `IInputs` depend on it.

## Files and budgets

```
src/
├── InitiativeList/
│   ├── ControlManifest.Input.xml   # platform contract: namespace, dataset, properties
│   ├── index.ts                   # PCF lifecycle class — keep thin
│   ├── components/                 # React UI
│   └── dataverse/records.ts        # host-agnostic mapper (DataSet → typed domain)
└── tests/
    ├── setup.ts                    # jest-dom matchers
    ├── helpers/
    │   ├── mockContext.ts          # synthetic ComponentFramework.Context for unit tests
    │   └── harnessData.json        # seed data for `npm start`
    ├── records.test.ts
    └── InitiativeList.test.tsx
```

Keep `index.ts` thin: lifecycle wiring only, no business logic. Push UI into `components/`, push data translation into `dataverse/records.ts`.

## Testing

- Unit-test the mapper against a synthetic dataset (see `src/tests/records.test.ts`).
- Component-test React UI with React Testing Library and the jest-dom matchers loaded in `src/tests/setup.ts`.
- Integration-test the control class by constructing it and calling `updateView` with a `makeMockContext()` (see `src/tests/helpers/mockContext.ts`).
- Visual smoke = `npm start` against `harnessData.json`. Cheap; do it before deploying.

## Deploy

Two paths, both supported:

- **Iterative dev push** — `pac auth create --url ...` then `pac pcf push --publisher-prefix pum`. The control lands in the org's Default Solution. Fast feedback loop.
- **Solution zip** — `npm run package` (= `dotnet build solution/ --configuration Release`). Produces `solution/bin/Release/PcfStarterSolution.zip`. Import that into any environment.

The publisher (`Projectum`, prefix `pum`) and solution unique name (`PcfStarterSolution`) were configured at scaffold time and are wired into `solution/src/Other/Solution.xml`. See [`docs/setup-deploy.md`](./docs/setup-deploy.md).

## Git hooks

`lefthook` installs a pre-push hook on `npm install` that runs lint + typecheck + gitleaks in parallel. Bypass with `git push --no-verify`; CI still gates the same checks.

## Never

- Edit the generated `ComponentFramework` typings under `InitiativeList/generated/`. Run `npm run refreshTypes`.
- Bypass the mapper. Components consume typed `Initiative[]`, not raw `ComponentFramework.PropertyTypes.DataSet`.
- Disable ESLint rules with `// eslint-disable-next-line` to ship faster. Fix the underlying issue.
- Add UI libraries, state libraries, charts, or grids without explicit user approval. The scaffold is intentionally minimal.

---

## Context& / Projectum overlay

Context& is the trading name for Projectum xpm. These rules apply to every project spawned from this template and win on conflict.

### Naming

- Publisher prefix: `pum` (set at scaffold time).
- Publisher unique + display name: `Projectum`.
- Solution unique name: `PcfStarterSolution` (set at scaffold time in `solution/src/Other/Solution.xml`).
- Control namespace: `ContextAnd` (set in `ControlManifest.Input.xml`).
- Control name: `InitiativeList`.

### Common Dataverse tables

**Field names live in [`docs/schema/`](./docs/schema/index.md) — read `docs/schema/<table>.md` before you write any `pum_*` column.** This scaffold ships a committed schema reference for 90+ xPM tables (logical names, types, required flags, lookup `@odata.bind` syntax, picklist option values). When a consultant names an entity ("initiatives", "risks", "gantt tasks", "portfolios"), map it to the logical name from the index (`pum_initiative`, `pum_risk`, `pum_gantttask`, `pum_portfolio`, …) and open that table's `.md` for the fields. Do **not** guess or invent field names. If a term matches nothing in the index, ask which entity they mean; if a field is genuinely missing (custom column, different environment), regenerate via xpm-admin (see below) rather than guessing.

### xpm-admin — the data-layer helper (internal)

This scaffold solves the frontend half. [`context-and/xpm-admin`](https://github.com/context-and/xpm-admin) (private, internal — the org fork of Kristoffer88/xpm-admin, synced deliberately so upstream vibing can't break scaffolded projects) solves the data half: live schema truth, safe demo-data seeding, and environment context for agents. If you have access, set it up once next to this project:

```bash
git clone https://github.com/context-and/xpm-admin.git ../xpm-admin
cd ../xpm-admin && uv sync
```

Run its verbs from the xpm-admin directory, targeting your environment (`--env <FriendlyName>` or `--url https://<org>.crm*.dynamics.com`):

- **Refresh the schema reference** — the scaffold already ships a baseline `docs/schema/`; to refresh it for your environment (or pick up custom columns), `uv run python cli.py --url <org-url> gen-schema --all -o <this-project>/docs/schema` rewrites the live-verified Markdown + JSON per `pum_` table. Columns for one table: `uv run python cli.py --url <org-url> columns pum_initiative`.
- **Demo data that lights the control up** — `uv run python cli.py seed --profile contract` seeds a canonical record hierarchy. Dry-run by default; `--commit` only after showing the user the dry-run and getting an explicit go. Seeded records are tagged so `seed --wipe` removes them again.
- **Agent context** — `uv run python cli.py context -o out/ctx.xml` serializes the whole environment to XML you can reason over.

The safety contract is xpm-admin's, not ours — read its own AGENTS.md/SKILL.md before any mutating verb. The short version: everything that writes is dry-run by default, mutations snapshot first and can be undone with `restore`, and solution import is the one thing with no undo. xpm-admin runs as the signed-in user (`--auth device`), independent of `pac` auth profiles.

### Compliance

- Never paste client data into AI prompts.
- Customer-tenant access: only via per-project credentials. Never bridge between clients.

### Branding

No design tokens in v1; PCF controls inherit Dataverse host styling. If a project needs Context&-branded UI, ask the user — the scaffold deliberately ships no UI library.

---

`AGENTS.md` is canonical. `CLAUDE.md` just imports it (`@AGENTS.md`). When the rules change, change this file; the import keeps Claude Code in sync.
