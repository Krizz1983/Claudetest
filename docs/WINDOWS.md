# Windows specifics

Read this when something fails on Windows in a way that suggests shell or PATH issues. Otherwise the project works the same as on macOS/Linux.

## Bash on Windows

On native Windows, most tools shell out via Git Bash (`bash.exe`); PowerShell is the fallback. If WSL is installed alongside Git Bash, `bash` can resolve to WSL — which can't see `pac.exe`, `dotnet.exe`, or `C:\` paths.

**Symptom:** `command not found: pac` in scripts, even though `pac help` works in a fresh terminal.
**Fix:** ensure Git Bash is first on PATH for the user account, and that the shell launching the script is Git Bash (not WSL).

## Path style

Prefer forward-slash paths for project and target directories (e.g. `C:/Users/me/projects/pcf-starter`) — Node, npm, `pac`, and `dotnet` all accept them, and bash variable expansion is safer than with backslashes.

## Quoting in `node -e` one-liners

Inside `node -e "..."`, keep all JS string literals **single-quoted** (`'fs'`, not `"fs"`) so the outer double quotes don't need escaping in `cmd`.

For `npm pkg set`, wrap the whole `"key=value"` argument in **double quotes**. Single quotes don't work in `cmd` — it treats `'...'` as part of the argument.

## Line continuation

The `\` continuation in `npm install --save-dev \ vitest \ ...` works in Git Bash but **not** in `cmd` or PowerShell. If a copy-pasted command behaves oddly, join it into one line.

## Commands to avoid

These don't work in Windows `cmd` or PowerShell — never put them in scripts that must run on every platform:

`sed`, `mkdir -p`, `rm -f`, `realpath`, `command -v`, `>/dev/null`, `$(...)` command substitution.

Use Node one-liners (`node -e "..."`) for filesystem ops and path computation instead.

## `pac auth` cache location

On Windows, `pac` stores its auth cache under `%USERPROFILE%\.config\Microsoft.PowerPlatform`. If `pac auth list` doesn't show the profile you expect, check that directory.
