import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import {
  detectExperimentPath,
  detectWorktreePath,
  extractBashPathCandidates,
  extractToolPathCandidates,
  normalizePathInput,
} from "../index.ts";

const cwd = "/repo";

test("normalizePathInput strips @ and expands separators", () => {
  assert.equal(normalizePathInput("@runs\\agents\\worktrees\\foo\\src/index.ts"), "runs/agents/worktrees/foo/src/index.ts");
});

test("detectWorktreePath finds relative issue workflow worktree", () => {
  const detected = detectWorktreePath("runs/agents/worktrees/my-task/packages/app/file.ts", cwd, "test");
  assert.deepEqual(detected, {
    root: path.join(cwd, "runs", "agents", "worktrees", "my-task"),
    slug: "my-task",
    source: "test",
  });
});

test("detectWorktreePath finds absolute issue workflow worktree", () => {
  const detected = detectWorktreePath("/home/me/repo/runs/agents/worktrees/feature-x/src/file.ts", cwd, "abs");
  assert.deepEqual(detected, {
    root: "/home/me/repo/runs/agents/worktrees/feature-x",
    slug: "feature-x",
    source: "abs",
  });
});

test("detectWorktreePath ignores normal repo paths", () => {
  assert.equal(detectWorktreePath("src/file.ts", cwd), null);
});

test("detectExperimentPath finds experiment mode run folders", () => {
  const detected = detectExperimentPath("runs/experiments/bistro-beacon/camera-spike/report.md", cwd, "test");
  assert.deepEqual(detected, {
    root: path.join(cwd, "runs", "experiments", "bistro-beacon", "camera-spike"),
    product: "bistro-beacon",
    slug: "camera-spike",
    source: "test",
  });
});

test("detectExperimentPath requires product and slug", () => {
  assert.equal(detectExperimentPath("runs/experiments/bistro-beacon", cwd), null);
});

test("extractBashPathCandidates extracts git -C paths", () => {
  assert.deepEqual(
    extractBashPathCandidates("git -C runs/agents/worktrees/my-task status --short"),
    ["runs/agents/worktrees/my-task"],
  );
});

test("extractBashPathCandidates extracts quoted git -C paths", () => {
  assert.deepEqual(
    extractBashPathCandidates("git -C 'runs/agents/worktrees/my task' status"),
    ["runs/agents/worktrees/my task"],
  );
});

test("extractBashPathCandidates extracts arbitrary worktree path tokens", () => {
  assert.deepEqual(
    extractBashPathCandidates("npm --prefix runs/agents/worktrees/my-task/app test"),
    ["runs/agents/worktrees/my-task/app"],
  );
});

test("extractBashPathCandidates extracts arbitrary experiment path tokens", () => {
  assert.deepEqual(
    extractBashPathCandidates("python runs/experiments/bistro-beacon/camera-spike/scripts/run.py"),
    ["runs/experiments/bistro-beacon/camera-spike/scripts/run.py"],
  );
});

test("extractToolPathCandidates reads path and bash command fields", () => {
  assert.deepEqual(
    extractToolPathCandidates({
      toolName: "bash",
      input: {
        path: "runs/agents/worktrees/path-task/file.ts",
        command: "git -C runs/agents/worktrees/cmd-task status",
      },
    }),
    ["runs/agents/worktrees/path-task/file.ts", "runs/agents/worktrees/cmd-task"],
  );
});
