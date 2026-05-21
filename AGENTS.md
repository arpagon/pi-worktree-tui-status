# pi-worktree-tui-status

This package is intentionally tiny and **TUI-only**.

## Handoff context

This project was created because the user's issue workflow creates git worktrees under:

```text
runs/agents/worktrees/<slug>
```

The user **does not change Pi's cwd** into that worktree. Instead, the agent works autonomously by editing long paths inside the worktree and by running commands like:

```bash
git -C runs/agents/worktrees/<slug> status --short
```

Therefore, normal statusline extensions that inspect only `ctx.cwd` are not enough. This extension detects the active worktree from the **paths used in tool calls and shell commands**, then shows a small TUI status segment.

Expected display:

```text
𖠰 <slug> | ⎇ <branch> | clean
𖠰 <slug> | ⎇ <branch> | dirty +3
```

## Hard non-goals

Do **not** expand this into a worktree manager.

- Do not create worktrees.
- Do not switch/check out branches.
- Do not remove/prune worktrees.
- Do not redirect Pi tools.
- Do not sandbox bash.
- Do not write files.
- Do not mutate git state.
- Do not add PR/merge automation.

This is only a visual status indicator.

## Architecture

- `index.ts` — single-file Pi extension.
- `test/index.test.ts` — pure function tests for path and bash parsing.
- `README.md` — user-facing docs and npm package description.
- `package.json#files` intentionally publishes only the minimal extension/docs.

## Detection behavior

Primary detection is path-convention based:

```text
runs/agents/worktrees/<slug>/...
```

It inspects:

- Tool call fields: `path`, `cwd`, `file`, `directory`, `target`.
- Bash command strings from tool calls.
- User shell commands from `user_bash`.
- `git -C <path>` patterns.
- Other shell tokens containing `runs/agents/worktrees/<slug>`.

There is also a fallback that detects existing linked worktrees outside the convention by comparing:

```bash
git rev-parse --path-format=absolute --git-dir
git rev-parse --path-format=absolute --git-common-dir
```

If they differ, the path is inside a linked worktree.

## Pi APIs used

- `pi.on("tool_call", ...)` to inspect tool arguments.
- `pi.on("user_bash", ...)` to inspect user shell commands.
- `pi.on("session_start" | "agent_end" | "session_shutdown", ...)` for lifecycle cleanup/refresh.
- `ctx.ui.setStatus()` for the TUI status segment.
- `pi.exec("git", ["-C", root, ...])` for read-only branch/dirty state.

## Read-only git commands allowed

The extension may run only read-only git commands, currently:

```bash
git -C <worktree> branch --show-current
git -C <worktree> status --porcelain --untracked-files=normal
git -C <path> rev-parse ...
```

Do not add commands that mutate git state.

## Development commands

Use Node 22+.

```bash
npm test
npm run typecheck
npm run pack:dry
npm run validate
```

Current validation status at handoff: `npm run validate` passes.

## Local testing in Pi

From this directory:

```bash
pi -e ./index.ts
```

Then cause the agent or shell to touch a worktree path, for example:

```bash
git -C runs/agents/worktrees/example status --short
```

The status segment should update if that path exists as a git worktree, or at least show `checking…` immediately for convention-matching paths.

## Release checklist

```bash
npm run validate
npm publish --access public
```

Before publishing, confirm `npm pack --dry-run` includes only expected files:

```text
AGENTS.md
CHANGELOG.md
LICENSE
README.md
index.ts
package.json
```

## Naming rationale

The name is deliberately explicit:

```text
pi-worktree-tui-status
```

It must stay clear that this package is for **TUI status only**, not worktree administration.
