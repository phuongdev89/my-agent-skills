#!/usr/bin/env bash
# Đồng bộ bản Claude của skill math-reviewer từ nguồn chuẩn .agents/skills/.
# Nguồn chuẩn: .agents/skills/math-reviewer/  ->  bản Claude: .claude/skills/math-reviewer/
# Cũng kiểm tra hai bản agent TOML (Codex) còn giống nhau.
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
src="$root/.agents/skills/math-reviewer"
dst="$root/.claude/skills/math-reviewer"

if [ ! -f "$src/SKILL.md" ]; then
  echo "ERROR: missing source $src/SKILL.md" >&2
  exit 1
fi

mkdir -p "$dst/references"
cp "$src/SKILL.md" "$dst/SKILL.md"
cp "$src"/references/*.md "$dst/references/"

fail=0
if ! diff -r "$src" "$dst" >/dev/null; then
  echo "ERROR: .claude copy out of sync after sync" >&2
  fail=1
fi
if ! diff "$root/.agents/agents/math-reviewer.toml" "$root/.codex/agents/math-reviewer.toml" >/dev/null; then
  echo "ERROR: .codex/agents/math-reviewer.toml differs from .agents/agents/math-reviewer.toml" >&2
  echo "       re-copy: cp .agents/agents/math-reviewer.toml .codex/agents/math-reviewer.toml" >&2
  fail=1
fi
if [ "$fail" -eq 0 ]; then
  echo "OK: math-reviewer skill and agent copies in sync"
fi
exit "$fail"
