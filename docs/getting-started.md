# Getting started — pcf-starter

One-time orientation for anyone — human or AI — picking up this repo. Read once. `AGENTS.md` holds the rules that apply on every change; this file holds the explanatory background.

## What this template builds

A **PowerApps Component Framework (PCF) standard React dataset control**. The output is a code component you import into a Dataverse solution and add to a model-driven app form, view, or subgrid in place of the stock control. The control receives a bound dataset and renders it with React — `index.ts` creates the React root in `init` and renders into it on every `updateView`.

If you need a standalone HTML page or dashboard inside Dataverse rather than a column/dataset-bound control, you want the sibling [`vibe-template`](https://github.com/context-and/vibe-template) web-resource starter — same Initiatives example, different host.

## PCF mental model in 3 sentences

1. The host (a model-driven app) loads your control and calls `init` once with a `ComponentFramework.Context` containing the bound dataset and any input properties — `init` creates the React root with `createRoot(container)`.
2. The host calls `updateView` whenever data or properties change; the control re-renders the React tree into its root for that snapshot.
3. The host calls `destroy` on unmount; the control unmounts the React root. The platform owns everything else (data fetching, paging, save state). You never call these methods yourself.

The class lives in `src/InitiativeList/index.ts`. Keep it thin — it should do almost nothing except forward typed data into a `<App>` component.

## Data: test harness by default, deployed control optionally

Out of the box `npm start` runs the **PCF test harness** at `http://localhost:8181` against the seed data in `src/tests/helpers/harnessData.json` — no `.env`, no tenant access, no setup. That's enough for almost all UI iteration.

When you want the control running against a real Dataverse environment, deploy it: see [`setup-deploy.md`](./setup-deploy.md). The same code path runs in both modes; the only difference is who provides the `ComponentFramework.Context`.

The starter ships an example mapper (`mapDataset` against `pum_initiative`) to show the shape end-to-end. Replace it with whatever your project needs — the example is a starting point, not a template to follow line for line.

## First thing to try

```bash
npm install
npm run refreshTypes
npm start
```

Opens the harness with five seeded initiatives. Edit `src/InitiativeList/components/InitiativeList.tsx` and save — the harness re-renders.

## Where to go next

- Deploy your first control: [`setup-deploy.md`](./setup-deploy.md)
- Wire the control to a real form/view: [`setup-live-data.md`](./setup-live-data.md)
