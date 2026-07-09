# Setup: deploy to Dataverse

Two ways to get this control into a Dataverse environment. Pick the one that matches the moment:

- **Iterative dev push** (`pac pcf push`): fastest feedback loop. The control lands in the org's Default Solution. Use during development.
- **Solution zip build** (`dotnet build solution/`): produces a portable `.zip` you import into any environment. Use for releases and for sharing with other environments.

Both paths assume you've authenticated `pac` against the target environment once.

## Prerequisites

- `pac` CLI on PATH (`dotnet tool install --global Microsoft.PowerApps.CLI.Tool`)
- .NET 8 SDK on PATH
- A Dataverse environment where you have permission to create solutions and components
- Authenticated `pac` profile:
  ```bash
  pac auth create --url https://your-org.crm.dynamics.com
  ```
  (Interactive login; `pac` caches the token.)

## 1. Iterative dev push

```bash
pac pcf push --publisher-prefix pum
```

This packages the current control, creates an unmanaged solution under the Default Solution, imports it, and publishes. Re-running the command after edits incrementally updates the same component — fast cycle for tweaking UI against real data.

Caveats:

- The control lives in the org's **Default Solution**. Don't ship from there to another environment; use the solution zip for that.
- `--publisher-prefix` (`pum`) must be a registered publisher prefix in the target env. If the first push fails with "Publisher prefix not registered," create the publisher in the maker portal or run `pac solution publisher create`.

## 2. Solution zip build

```bash
npm run package
# === dotnet build solution/ --configuration Release
```

Produces `solution/bin/Release/PcfStarterSolution.zip`. Import the zip into the target environment via:

- **Power Apps maker portal** → Solutions → Import → pick the zip, or
- `pac solution import --path solution/bin/Release/PcfStarterSolution.zip`.

The solution is **unmanaged** by default — fine for dev and test environments. For production, build with `--p Configuration=Release /p:SolutionPackageType=Managed` to produce a managed zip. Managed solutions can't be edited in the target environment; that's usually what you want for prod releases.

## 3. Configuring the solution

`pac solution init` was run with `--publisher-name Projectum` and `--publisher-prefix pum`, then the scaffold rewrote the solution unique name to `PcfStarterSolution` in `solution/src/Other/Solution.xml`. All three are in place — no manual edits required.

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| `pac: command not found` | `dotnet tool install --global Microsoft.PowerApps.CLI.Tool`, then add `~/.dotnet/tools` to PATH. |
| `Publisher prefix 'pum' is not registered` | First push to a new env. Create the publisher in the maker portal, or use `pac solution publisher create`. |
| `Solution import failed: Publisher does not exist` | First import in a new env. Same fix as above. |
| `pac pcf push` says success but the control doesn't appear in the form designer | Refresh the form designer (browser refresh). PCF cache is aggressive. |

For more failure modes, see [TROUBLESHOOTING.md](./TROUBLESHOOTING.md).
