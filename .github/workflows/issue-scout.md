---
on:
  workflow_dispatch:
permissions:
  contents: read
  issues: read
engine: copilot
network: defaults
tools:
  github:
    toolsets: [issues]
  cache-memory: true
  repo-memory: true
safe-outputs:
  create-issue:
    max: 1
---
# Issue scout

You track open issues in this repository between runs.

1. Read `/tmp/gh-aw/cache-memory/state.json` and `/tmp/gh-aw/repo-memory-default/state.json` if they exist. Each has `run` (number) and `issues` (open issue numbers).
2. List open issues now.
3. Create ONE issue titled "Scout report": for EACH memory say if it was found and its run number (+1, or 1 if missing); list new and closed issues since the previous run.
4. Save the new state to BOTH files.