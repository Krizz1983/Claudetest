# Setup: live Dataverse data

By default, `npm start` runs the PCF test harness against the seed data in `src/tests/helpers/harnessData.json`. That's enough for almost all UI work.

This page is the **opt-in** flow for adding the deployed control to a real form, view, or subgrid so it renders live Dataverse data inside a model-driven app.

Before you start, you need:

1. The control deployed to a target environment. See [`setup-deploy.md`](./setup-deploy.md) for `pac pcf push` or solution-zip import.
2. A model-driven app in that environment with at least one form or view that uses the `pum_initiative` table (or whichever table your control's dataset is meant to bind to).

If your environment doesn't have a `pum_initiative` table yet, see the sibling [`vibe-template/docs/setup-live-data.md`](https://github.com/context-and/vibe-template/blob/main/docs/setup-live-data.md) for the table setup walkthrough — it's identical regardless of whether you're hosting a web resource or a PCF control.

## Add the control to a form

1. Power Apps maker portal → open the target solution → open the model-driven app or table you want to customize.
2. **Forms** → open a form that uses `pum_initiative` (or your bound table) → **Edit**.
3. In the form designer, select the **section** or **subgrid** you want to replace.
4. Right pane → **Components** → **+ Component** → search for `InitiativeList`.
5. Pick `ContextAnd.InitiativeList` from the list. (Namespace is hardcoded to `ContextAnd` in the manifest; if you changed it during scaffolding, search for your namespace instead.)
6. Map the dataset columns to real columns on the bound table:
   - `pum_initiativeid` → the primary key column of `pum_initiative`
   - `pum_name` → the primary name column of `pum_initiative`
   - `pageSize` (input property) → leave at the default (25), or override per-form.
7. **Done** → **Save** → **Publish**.

## Add the control to a view

Same flow, but in the **Views** editor instead of the **Forms** editor. Note: the platform routes view dataset bindings through the view's column set automatically — you may not see explicit column-mapping fields. The control reads whatever columns are present on the view definition.

## Verify

Open the form/view in a runtime model-driven app. The control should render its rows from live data instead of the harness seed. If you see `Replace this with your control's UI`, you're looking at the `--no-example` empty starter — replace it with real UI.

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| `InitiativeList` doesn't appear in the component picker | Control isn't deployed to this environment. Run `pac pcf push` again, then refresh the form designer (browser refresh — the cache is aggressive). |
| Control renders but the list is empty | Dataset binding mismatch. Verify the bound table actually has rows, and that the column mappings in step 6 point at columns that exist on the bound table. |
| Console error `getValue is not a function` | Mismatched column names between manifest and form binding. Re-check the mapping. |
