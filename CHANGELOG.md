# Changelog

## 0.1.1

- Add GitHub Actions workflow for npm Trusted Publishing on GitHub Releases.

## 0.1.0

- Initial release.
- Detect `runs/agents/worktrees/<slug>` paths from Pi tool calls.
- Detect `git -C runs/agents/worktrees/<slug>` and other shell command path tokens.
- Display a TUI-only status segment with worktree slug, git branch, and dirty count.
- No worktree management, path redirection, or git mutation.
