#!/usr/bin/env bash
set -euo pipefail

repo_root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../.." && pwd -P)"

node -e '
const fs = require("node:fs");
const path = require("node:path");

const root = process.argv[1];
const workflows = path.join(root, ".github", "workflows");
const log = path.join(root, ".github", "hooks", "policy.log");

function isWorkflowPath(value, cwd) {
  if (typeof value !== "string" || !value) return false;
  const resolved = path.resolve(cwd, value);
  return resolved === workflows || resolved.startsWith(workflows + path.sep);
}

function canonicalPath(value) {
  let current = path.resolve(value);
  const suffix = [];
  while (!fs.existsSync(current)) {
    const parent = path.dirname(current);
    if (parent === current) return current;
    suffix.unshift(path.basename(current));
    current = parent;
  }
  try {
    return path.join(fs.realpathSync.native(current), ...suffix);
  } catch {
    return path.join(current, ...suffix);
  }
}

function pathsInEdit(value, cwd) {
  if (!value || typeof value !== "object") return false;
  if (Array.isArray(value)) return value.some(item => pathsInEdit(item, cwd));
  return Object.entries(value).some(([key, item]) => {
    if (/^(path|file_path|filepath|target_file|targetfile|old_path|new_path)$/i.test(key)) {
      return isWorkflowPath(item, cwd);
    }
    if (typeof item === "string" && /^(patch|input|command)$/i.test(key)) {
      return [...item.matchAll(/^\*\*\* (?:Add|Update|Delete|Move to)(?: File)?: (.+)$/gm)]
        .some(match => isWorkflowPath(match[1].trim(), cwd));
    }
    return pathsInEdit(item, cwd);
  });
}

function checkCommand(command, cwd) {
  if (typeof command !== "string") return "";
  if (/(?:^|\s)apply_patch(?:\s|$)/.test(command) &&
      pathsInEdit({ patch: command }, cwd)) {
    return "Modifying files in .github/workflows/ is prohibited.";
  }
  const segments = command.split(/(?:&&|\|\||[;|\n])/);
  for (const segment of segments) {
    const words = segment.match(/(?:[^\s"'\'']+|"[^"]*"|'\''[^'\'']*'\'')+/g)?.map(
      word => word.replace(/["'\'']/g, "")
    ) || [];
    for (let i = 0; i < words.length; i++) {
      if (i > 0 && !words.slice(0, i).every(word =>
        /^(?:sudo|env|[A-Za-z_][A-Za-z0-9_]*=.*)$/.test(word)
      )) break;
      const executable = path.basename(words[i]);
      if (executable === "rm") {
        const flags = words.slice(i + 1).filter(word => word.startsWith("-") && word !== "--");
        const recursive = flags.some(flag => flag === "--recursive" || /^-[^-]*[rR]/.test(flag));
        const force = flags.some(flag => flag === "--force" || /^-[^-]*f/.test(flag));
        if (recursive && force) return "Recursive forced removal is prohibited.";
      }
      if (executable === "git") {
        const rest = words.slice(i + 1);
        const push = rest.indexOf("push");
        if (push !== -1 && rest.slice(push + 1).some(flag =>
          flag === "--force" || flag === "-f"
        )) return "Force pushing is prohibited.";
      }
    }

    const workflowPaths = words.filter(word => isWorkflowPath(word.replace(/^[<>]+/, ""), cwd));
    if (!workflowPaths.length) continue;
    const writes = /(?:^|\s)(?:rm|mv|touch|mkdir|rmdir|install|truncate|tee|chmod|chown|apply_patch)(?:\s|$)/.test(segment)
      || /(?:^|\s)(?:sed|perl)\s+[^\n]*(?:-i|--in-place)/.test(segment)
      || /(?:^|\s)(?:cp|ln)\s+[^\n]*$/.test(segment) && isWorkflowPath(words.at(-1), cwd)
      || /(?:^|[^<])>{1,2}\s*/.test(segment);
    if (writes) return "Modifying files in .github/workflows/ is prohibited.";
  }
  return "";
}

let reason = "";
try {
  const input = JSON.parse(fs.readFileSync(0, "utf8"));
  const cwd = typeof input.cwd === "string" ? canonicalPath(path.resolve(root, input.cwd)) : root;
  let args = input.toolArgs;
  if (typeof args === "string") {
    args = args.trimStart().startsWith("*** Begin Patch") ? { patch: args } : JSON.parse(args);
  }
  const name = String(input.toolName || "").toLowerCase();
  if (/^(bash|shell|powershell)$/.test(name)) {
    reason = checkCommand(args?.command, cwd);
  } else if (/^(edit|create|write|str_replace_editor|apply_patch|multiedit)$/.test(name)) {
    if (pathsInEdit(args, cwd)) {
      reason = "Modifying files in .github/workflows/ is prohibited.";
    }
  }
} catch {
  reason = "Unable to evaluate the policy input: invalid JSON or arguments.";
}

const decision = reason ? "deny" : "allow";
fs.appendFileSync(log, JSON.stringify({
  timestamp: new Date().toISOString(),
  decision,
  ...(reason && { reason })
}) + "\n");
console.log(JSON.stringify({
  permissionDecision: decision,
  ...(reason && { permissionDecisionReason: reason })
}));
' "$repo_root"
