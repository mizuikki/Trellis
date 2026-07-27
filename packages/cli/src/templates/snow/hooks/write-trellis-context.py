#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Snow CLI Trellis context writer + additionalContext emitter.

Used by onSessionStart / onUserMessage / beforeSubAgentStart hooks.

1. Writes a breadcrumb file agents/skills can Read:
     .snow/log/trellis-context.txt
2. Prints stdout JSON for the Snow inject protocol:
     { "additionalContext": "...", "display": "..." }

Modes (compact vs full):
- argv: session | user | subagent  (preferred)
- env:  TRELLIS_SNOW_HOOK_MODE
- stdin JSON from Snow may include agentId/agentName/prompt/cwd/sessionId

Non-JSON hosts ignore stdout; Snow injects it into model context.
Fail-open: never raise out of main().
"""

from __future__ import annotations

from collections.abc import Mapping
import json
import os
import re
import subprocess
import sys
from pathlib import Path
from typing import Any

# Force UTF-8 on Windows consoles (cp936/cp1252 otherwise corrupt Chinese paths).
if sys.platform.startswith("win"):
    import io as _io

    for _stream_name in ("stdin", "stdout", "stderr"):
        _stream = getattr(sys, _stream_name, None)
        if _stream is None:
            continue
        if hasattr(_stream, "reconfigure"):
            try:
                _stream.reconfigure(encoding="utf-8", errors="replace")  # type: ignore[union-attr]
            except Exception:
                pass
        elif hasattr(_stream, "detach"):
            try:
                setattr(
                    sys,
                    _stream_name,
                    _io.TextIOWrapper(_stream.detach(), encoding="utf-8", errors="replace"),
                )
            except Exception:
                pass


DEFAULT_MAX_BYTES = 7500
COMPACT_MAX_BYTES = 2800
# Fork UTF-8-byte bounds for task artifacts (prd/design/implement).
# Match shared-hook inject-subagent-context so Snow cannot silently exceed
# the metadata-only / on-demand contract.
MAX_TASK_ARTIFACT_BYTES = 64 * 1024
# Soft excerpt budget for full-mode inject (still capped by MAX_TASK_ARTIFACT_BYTES).
PRD_EXCERPT_BYTES = 1800
DESIGN_EXCERPT_BYTES = 900
IMPLEMENT_EXCERPT_BYTES = 900
# Fork metadata-only bounds for implement/check.jsonl candidate indexes.
MAX_MANIFEST_INDEX_BYTES = 32 * 1024
MAX_MANIFEST_SOURCE_BYTES = 256 * 1024
MAX_MANIFEST_ENTRIES = 256
MAX_REASON_CHARS = 240


def _find_repo_root(start: Path) -> Path:
    cur = start.resolve()
    for candidate in [cur, *cur.parents]:
        if (candidate / ".trellis").is_dir():
            return candidate
    return cur


def _run(cmd: list[str], cwd: Path) -> str:
    try:
        completed = subprocess.run(
            cmd,
            cwd=str(cwd),
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            # Keep below Snow user/subagent hook timeout (15s) so fail-open JSON
            # can still emit if task.py stalls.
            timeout=5,
            check=False,
        )
    except Exception as exc:  # noqa: BLE001 — hooks must never crash the host
        return f"(command failed: {exc})"
    out = (completed.stdout or "").strip()
    if out:
        return out
    err = (completed.stderr or "").strip()
    return err or "(no output)"


def _read_text(path: Path, limit: int = 4000) -> str:
    """Char-budget helper for non-task breadcrumb files (workflow/identity)."""
    try:
        data = path.read_text(encoding="utf-8", errors="replace")
    except Exception:
        return ""
    data = data.strip()
    if len(data) > limit:
        return data[: limit - 20] + "\n... (truncated)"
    return data


def _repo_relative(repo: Path, path: Path) -> str:
    try:
        return path.resolve().relative_to(repo.resolve()).as_posix()
    except Exception:
        return path.as_posix()


def _read_bounded_artifact(
    repo: Path,
    path: Path,
    *,
    limit: int = MAX_TASK_ARTIFACT_BYTES,
) -> str:
    """UTF-8-byte-bounded task artifact read with path-bearing truncation notice.

    Never returns more than ``limit`` UTF-8 bytes. When truncated, the notice
    names the on-disk relative path so the agent can Read the remainder.
    """
    try:
        with path.open("rb") as stream:
            raw = stream.read(limit + 1)
    except OSError:
        return ""
    text = raw.decode("utf-8", errors="replace").strip()
    raw_over = len(raw) > limit
    rendered_over = len(text.encode("utf-8")) > limit
    if not raw_over and not rendered_over:
        return text
    rel = _repo_relative(repo, path)
    notice = (
        f"[Truncated {rel} at {limit} UTF-8 bytes; "
        "load the remainder on demand.]"
    )
    return _truncate_utf8(text, limit, notice)


def _count_jsonl_lines(path: Path) -> int | None:
    if not path.is_file():
        return None
    try:
        count = 0
        with path.open("r", encoding="utf-8", errors="replace") as fh:
            for line in fh:
                if line.strip():
                    count += 1
        return count
    except Exception:
        return None


def _normalize_reason(value: object) -> str:
    if not isinstance(value, str):
        return "(no reason provided)"
    reason = " ".join(value.split())
    if not reason:
        return "(no reason provided)"
    if len(reason) <= MAX_REASON_CHARS:
        return reason
    return reason[: MAX_REASON_CHARS - 3] + "..."


def _resolve_manifest_entry(
    repo_root: Path, raw_path: str, entry_type: str, reason: str
) -> tuple[str, str, str, int | None, int | None, str | None] | None:
    normalized = raw_path.strip().replace("\\", "/")
    if not normalized or normalized.startswith("/") or re.match(r"^[A-Za-z]:/", normalized):
        return None
    try:
        root = repo_root.resolve()
        candidate = (root / normalized).resolve()
        display_path = candidate.relative_to(root).as_posix()
    except (OSError, RuntimeError, ValueError):
        return None

    size: int | None = None
    revision: int | None = None
    status: str | None = None
    try:
        metadata = candidate.stat()
        revision = metadata.st_mtime_ns
        if entry_type == "file":
            size = metadata.st_size
    except FileNotFoundError:
        status = "missing"
    except (OSError, ValueError):
        status = "unreadable"

    return display_path, entry_type, reason, size, revision, status


def _render_manifest_entry(
    entry: tuple[str, str, str, int | None, int | None, str | None],
) -> str:
    path, entry_type, reason, size, revision, status = entry
    fields = [f"path: {path}", f"type: {entry_type}"]
    if size is not None:
        fields.append(f"bytes: {size}")
    if revision is not None:
        fields.append(f"revision: {revision}")
    if status:
        fields.append(f"status: {status}")
    fields.append(f"reason: {reason}")
    return "- " + " | ".join(fields)


def _truncate_utf8(text: str, limit: int, notice: str) -> str:
    encoded = text.encode("utf-8")
    if len(encoded) <= limit:
        return text
    suffix = f"\n\n{notice}".encode("utf-8")
    if len(suffix) >= limit:
        return suffix[:limit].decode("utf-8", errors="ignore")
    prefix = encoded[: limit - len(suffix)].decode("utf-8", errors="ignore")
    return prefix + suffix.decode("utf-8")


def _jsonl_metadata_index(repo: Path, jsonl_path: Path) -> list[str]:
    """Build a metadata-only candidate index; never inline referenced bodies."""
    if not jsonl_path.is_file():
        return []
    try:
        with jsonl_path.open("rb") as stream:
            raw = stream.read(MAX_MANIFEST_SOURCE_BYTES + 1)
    except OSError:
        return []

    source_truncated = len(raw) > MAX_MANIFEST_SOURCE_BYTES
    source = raw[:MAX_MANIFEST_SOURCE_BYTES].decode("utf-8", errors="ignore")
    if source_truncated:
        last_newline = source.rfind("\n")
        source = source[:last_newline] if last_newline >= 0 else ""

    try:
        rel = jsonl_path.resolve().relative_to(repo.resolve()).as_posix()
    except Exception:
        rel = jsonl_path.as_posix()

    entries: list[tuple[str, str, str, int | None, int | None, str | None]] = []
    seen: set[str] = set()
    entry_limit_reached = False
    saw_real_entry = False
    for line in source.splitlines():
        stripped = line.strip()
        if not stripped:
            continue
        try:
            item = json.loads(stripped)
        except (json.JSONDecodeError, TypeError):
            continue
        if not isinstance(item, dict):
            continue
        file_path = item.get("file") or item.get("path")
        if not isinstance(file_path, str) or not file_path.strip():
            continue
        saw_real_entry = True
        entry_type = "directory" if item.get("type") == "directory" else "file"
        entry = _resolve_manifest_entry(
            repo, file_path, entry_type, _normalize_reason(item.get("reason"))
        )
        if entry is None:
            continue
        key = entry[0]
        if key in seen:
            continue
        if len(entries) >= MAX_MANIFEST_ENTRIES:
            entry_limit_reached = True
            break
        seen.add(key)
        entries.append(entry)

    if not saw_real_entry and not source_truncated:
        return []
    if not entries and not source_truncated:
        return []

    lines = [
        f"## {rel} (candidate context index; load sources on demand)",
        *(_render_manifest_entry(entry) for entry in entries),
    ]
    if entry_limit_reached:
        lines.append(
            f"[Omitted additional entries from {rel} after "
            f"{MAX_MANIFEST_ENTRIES}; load the manifest on demand.]"
        )
    if source_truncated:
        lines.append(
            f"[Stopped reading {rel} after {MAX_MANIFEST_SOURCE_BYTES} bytes; "
            "load the remainder on demand.]"
        )
    combined = "\n".join(lines)
    if len(combined.encode("utf-8")) <= MAX_MANIFEST_INDEX_BYTES:
        return [combined, ""]
    truncated = _truncate_utf8(
        combined,
        MAX_MANIFEST_INDEX_BYTES,
        f"[Truncated rendered index for {rel}; load the manifest on demand.]",
    )
    return [truncated, ""]


def _parse_active_task_path(current_out: str, repo: Path) -> Path | None:
    # Prefer "Current task: .trellis/tasks/..." line from task.py --source.
    for line in current_out.splitlines():
        m = re.search(r"Current task:\s*(.+)\s*$", line.strip(), re.I)
        if not m:
            continue
        raw = m.group(1).strip().strip('"').strip("'")
        if not raw or raw.lower() in {"none", "(none)", "n/a"}:
            return None
        p = Path(raw)
        if not p.is_absolute():
            p = repo / p
        return p
    # Fallback: first path-like token containing tasks/
    m = re.search(r"(\.trellis[/\\]tasks[/\\][^\s]+)", current_out)
    if m:
        return repo / m.group(1).replace("\\", "/")
    return None


def _drain_stdin(timeout_sec: float = 0.5) -> str:
    """Best-effort drain of host-piped hook context without hanging on TTY."""
    chunks: list[str] = []
    try:
        if sys.stdin is None or sys.stdin.closed:
            return ""
        # Interactive terminal: do not block waiting for EOF.
        if hasattr(sys.stdin, "isatty") and sys.stdin.isatty():
            return ""

        # Hosts (Snow) pipe JSON then close stdin. Manual CLI runs must not hang.
        if sys.platform.startswith("win"):
            import threading

            box: list[str] = []

            def _read() -> None:
                try:
                    box.append(sys.stdin.read())
                except Exception:
                    pass

            t = threading.Thread(target=_read, daemon=True)
            t.start()
            t.join(timeout_sec)
            return box[0] if box else ""

        import select

        while True:
            ready, _, _ = select.select([sys.stdin], [], [], timeout_sec)
            if not ready:
                break
            chunk = sys.stdin.read(4096)
            if not chunk:
                break
            chunks.append(chunk)
    except Exception:
        pass
    return "".join(chunks)


def _parse_stdin_json(raw: str) -> dict[str, Any]:
    text = (raw or "").strip()
    if not text:
        return {}
    try:
        data = json.loads(text)
        return data if isinstance(data, dict) else {}
    except Exception:
        # Some hosts may wrap payload; try first JSON object substring.
        start = text.find("{")
        end = text.rfind("}")
        if start >= 0 and end > start:
            try:
                data = json.loads(text[start : end + 1])
                return data if isinstance(data, dict) else {}
            except Exception:
                return {}
        return {}


def _resolve_mode(
    argv: list[str], env: Mapping[str, str], stdin_ctx: dict[str, Any]
) -> str:
    for arg in argv[1:]:
        a = arg.strip().lower()
        if a in {"session", "user", "subagent", "full", "compact"}:
            if a == "full":
                return "session"
            if a == "compact":
                return "user"
            return a
    env_mode = (env.get("TRELLIS_SNOW_HOOK_MODE") or "").strip().lower()
    if env_mode in {"session", "user", "subagent"}:
        return env_mode
    # Infer from Snow stdin context shape.
    if stdin_ctx.get("agentId") or stdin_ctx.get("agentName") or stdin_ctx.get("prompt"):
        return "subagent"
    if stdin_ctx.get("message") is not None or stdin_ctx.get("source") in {"normal", "pending"}:
        return "user"
    if stdin_ctx.get("isResume") is not None or stdin_ctx.get("messages") is not None:
        return "session"
    return "session"


def _agent_kind(stdin_ctx: dict[str, Any]) -> str:
    blob = " ".join(
        str(stdin_ctx.get(k) or "")
        for k in ("agentId", "agentName", "prompt")
    ).lower()
    if "implement" in blob:
        return "implement"
    if "check" in blob:
        return "check"
    if "research" in blob:
        return "research"
    return "generic"


def _task_artifact_summary(repo: Path, task_dir: Path, *, detailed: bool, kind: str) -> list[str]:
    lines: list[str] = [f"## Active task artifacts ({task_dir.as_posix()})"]
    for name in ("prd.md", "design.md", "implement.md", "task.json"):
        p = task_dir / name
        if p.is_file():
            try:
                size = p.stat().st_size
            except Exception:
                size = -1
            lines.append(f"- {name}: present ({size} bytes)")
        else:
            lines.append(f"- {name}: missing")

    for jl in ("implement.jsonl", "check.jsonl"):
        n = _count_jsonl_lines(task_dir / jl)
        if n is None:
            lines.append(f"- {jl}: missing")
        else:
            lines.append(f"- {jl}: {n} entries")

    research_dir = task_dir / "research"
    if research_dir.is_dir():
        try:
            research_files = [p.name for p in research_dir.iterdir() if p.is_file()]
        except Exception:
            research_files = []
        lines.append(f"- research/: {len(research_files)} file(s)")
    else:
        lines.append("- research/: missing")

    lines.append("")

    if not detailed:
        return lines

    prd = task_dir / "prd.md"
    if prd.is_file():
        # Soft excerpt budget, still hard-capped by MAX_TASK_ARTIFACT_BYTES with
        # a path-bearing truncation notice when the on-disk file is larger.
        body = _read_bounded_artifact(repo, prd, limit=PRD_EXCERPT_BYTES)
        if body:
            lines.extend(["## prd.md summary", body, ""])

    if kind in {"implement", "generic"}:
        # implement.jsonl stays metadata-only (never inlines referenced bodies).
        impl = task_dir / "implement.jsonl"
        items = _jsonl_metadata_index(repo, impl)
        if items:
            lines.extend(items)
        design = task_dir / "design.md"
        if design.is_file():
            dbody = _read_bounded_artifact(
                repo, design, limit=DESIGN_EXCERPT_BYTES
            )
            if dbody:
                lines.extend(["## design.md excerpt", dbody, ""])
        implement_md = task_dir / "implement.md"
        if implement_md.is_file():
            ibody = _read_bounded_artifact(
                repo, implement_md, limit=IMPLEMENT_EXCERPT_BYTES
            )
            if ibody:
                lines.extend(["## implement.md excerpt", ibody, ""])

    if kind in {"check", "generic"}:
        lines.extend(
            [
                "## Check focus",
                "- Run `git diff` / diagnostics for uncommitted changes.",
                "- Compare against prd/design/implement and project specs.",
                "- Self-fix issues; do not only report.",
                "",
            ]
        )
        check_items = _jsonl_metadata_index(repo, task_dir / "check.jsonl")
        if check_items:
            lines.extend(check_items)

    if kind == "research":
        lines.extend(
            [
                "## Research focus",
                f"- Persist findings ONLY under `{task_dir.as_posix()}/research/`.",
                "- Chat reply should list file paths + one-line summaries, not full dumps.",
                "- Do not modify code outside the research directory.",
                "",
            ]
        )

    return lines


def _sanitize_session_key(value: str) -> str:
    cleaned = re.sub(r"[^A-Za-z0-9._-]+", "_", (value or "").strip())
    return cleaned.strip("._-")


def _current_session_ids(stdin_ctx: dict[str, Any] | None = None) -> list[str]:
    # Prefer explicit Trellis context, then Snow session identity.
    ids: list[str] = []
    candidates = [
        os.environ.get("TRELLIS_CONTEXT_ID"),
        os.environ.get("SNOW_SESSION_ID"),
    ]
    if stdin_ctx:
        candidates.extend(
            [
                stdin_ctx.get("sessionId"),
                stdin_ctx.get("session_id"),
            ]
        )
    for raw in candidates:
        if not isinstance(raw, str):
            continue
        key = _sanitize_session_key(raw)
        if key and key not in ids:
            ids.append(key)
        # Snow injects TRELLIS_CONTEXT_ID=snow-<sessionId>
        if key.startswith("snow_"):
            bare = key[5:]
            if bare and bare not in ids:
                ids.append(bare)
        if key.startswith("snow-"):
            bare = key[5:]
            if bare and bare not in ids:
                ids.append(bare)
    return ids


def _resolve_runtime_session_file(
    repo: Path,
    stdin_ctx: dict[str, Any] | None = None,
) -> Path | None:
    # Resolve only the current session runtime file; never pick by mtime.
    sessions_dir = repo / ".trellis" / ".runtime" / "sessions"
    if not sessions_dir.is_dir():
        return None
    for sid in _current_session_ids(stdin_ctx):
        for name in (f"{sid}.json", sid):
            candidate = sessions_dir / name
            if candidate.is_file():
                return candidate
    return None


def _workflow_phase_summary(
    repo: Path,
    stdin_ctx: dict[str, Any] | None = None,
) -> list[str]:
    lines: list[str] = []
    workflow = repo / ".trellis" / "workflow.md"
    if workflow.is_file():
        body = _read_text(workflow, 900)
        if body:
            lines.extend(["## workflow.md excerpt", body, ""])

    # Prefer classic path; fall back only to the *current* runtime session file.
    session_md = repo / ".trellis" / "session" / "current.md"
    if session_md.is_file():
        body = _read_text(session_md, 1200)
        if body:
            lines.extend(["## .trellis/session/current.md", body, ""])
    else:
        current_session = _resolve_runtime_session_file(repo, stdin_ctx)
        if current_session is not None:
            body = _read_text(current_session, 900)
            if body:
                lines.extend(
                    [
                        f"## runtime session ({current_session.name})",
                        body,
                        "",
                    ]
                )
    return lines


def build_context(
    repo: Path,
    *,
    mode: str,
    stdin_ctx: dict[str, Any],
) -> str:
    compact = mode == "user"
    kind = _agent_kind(stdin_ctx) if mode == "subagent" else "generic"

    lines: list[str] = [
        "# Trellis context (Snow CLI)",
        "",
        f"Mode: {mode}" + (f" | agentKind: {kind}" if mode == "subagent" else ""),
        f"Repo: {repo}",
        "",
    ]

    if stdin_ctx.get("sessionId"):
        lines.append(f"Snow sessionId: {stdin_ctx.get('sessionId')}")
    if stdin_ctx.get("cwd"):
        lines.append(f"Hook cwd: {stdin_ctx.get('cwd')}")
    if mode == "subagent":
        if stdin_ctx.get("agentId") or stdin_ctx.get("agentName"):
            lines.append(
                f"Sub-agent: {stdin_ctx.get('agentId') or stdin_ctx.get('agentName')}"
            )
        prompt = stdin_ctx.get("prompt")
        if isinstance(prompt, str) and prompt.strip():
            p = prompt.strip()
            if len(p) > 240:
                p = p[:237] + "..."
            lines.append(f"Dispatch prompt (truncated): {p}")
        lines.append("")

    task_py = repo / ".trellis" / "scripts" / "task.py"
    current = ""
    task_dir: Path | None = None
    if task_py.is_file():
        py = sys.executable or "python3"
        current = _run([py, "-X", "utf8", str(task_py), "current", "--source"], repo)
        lines.extend(["## task.py current --source", "```", current, "```", ""])
        task_dir = _parse_active_task_path(current, repo)
    else:
        lines.append("(no .trellis/scripts/task.py — run trellis init first)")
        lines.append("")

    if task_dir and task_dir.exists():
        lines.extend(
            _task_artifact_summary(
                repo,
                task_dir,
                detailed=not compact,
                kind=kind if mode == "subagent" else "generic",
            )
        )
    elif current:
        lines.append("(could not resolve active task directory from task.py output)")
        lines.append("")

    if not compact:
        lines.extend(_workflow_phase_summary(repo, stdin_ctx))

        identity = repo / ".trellis" / "identity.md"
        if identity.is_file():
            body = _read_text(identity, 900 if mode == "subagent" else 1200)
            if body:
                lines.extend(["## .trellis/identity.md", body, ""])
    else:
        # Compact: short identity one-liner if file exists.
        identity = repo / ".trellis" / "identity.md"
        if identity.is_file():
            body = _read_text(identity, 280)
            if body:
                first = body.splitlines()[0].strip()
                lines.append(f"Identity: {first}")
                lines.append("")

    # Mode-specific checklist (keep short).
    if mode == "subagent" and kind == "research":
        task_hint = (
            task_dir.as_posix()
            if task_dir
            else "<path from task.py current>"
        )
        lines.extend(
            [
                "## Sub-agent checklist (research)",
                f"1. Active task: {task_hint}",
                f"2. Write ONLY under `{task_hint}/research/`.",
                "3. Return paths + one-line summaries to main session.",
                "",
            ]
        )
    elif mode == "subagent" and kind == "check":
        lines.extend(
            [
                "## Sub-agent checklist (check)",
                "1. `git diff` + diagnostics first.",
                "2. Compare against prd/design/implement + specs.",
                "3. Self-fix; no git commit/push/merge.",
                "",
            ]
        )
    elif mode == "subagent" and kind == "implement":
        lines.extend(
            [
                "## Sub-agent checklist (implement)",
                "1. Read prd + design/implement artifacts before coding.",
                "2. Prefer Active task path from task.py / inject above.",
                "3. No git commit/push/merge from implement agent.",
                "",
            ]
        )
    else:
        lines.extend(
            [
                "## Main-session checklist",
                "1. Session/user hooks auto-inject Trellis context; `/trellis-start` is optional."
                if not compact
                else "1. Compact inject — full context also at `.snow/log/trellis-context.txt`.",
                "2. When dispatching implement/check/research, start the prompt with:",
                "   `Active task: <path from task.py current>`",
                "3. Do not git commit/push/merge from Trellis implement/check agents.",
                "",
            ]
        )

    return "\n".join(lines).strip() + "\n"


def _truncate(text: str, max_bytes: int) -> str:
    encoded = text.encode("utf-8")
    if len(encoded) <= max_bytes:
        return text
    suffix = "\n... (truncated)\n"
    budget = max(0, max_bytes - len(suffix.encode("utf-8")))
    return encoded[:budget].decode("utf-8", errors="ignore") + suffix


def main() -> int:
    try:
        raw_stdin = _drain_stdin()
        stdin_ctx = _parse_stdin_json(raw_stdin)
        mode = _resolve_mode(sys.argv, os.environ, stdin_ctx)

        cwd_hint = stdin_ctx.get("cwd") if isinstance(stdin_ctx.get("cwd"), str) else None
        cwd = Path(cwd_hint or os.environ.get("SNOW_CWD") or os.getcwd())
        repo = _find_repo_root(cwd)
        context = build_context(repo, mode=mode, stdin_ctx=stdin_ctx)

        log_dir = repo / ".snow" / "log"
        try:
            log_dir.mkdir(parents=True, exist_ok=True)
            # Keep trellis-context.txt as the richest practical breadcrumb for
            # pull-based reads. User-mode inject stays compact, but must not
            # clobber a prior full snapshot.
            log_path = log_dir / "trellis-context.txt"
            if mode == "user":
                full_context = build_context(repo, mode="session", stdin_ctx=stdin_ctx)
                log_path.write_text(full_context, encoding="utf-8")
            else:
                log_path.write_text(context, encoding="utf-8")
        except Exception as exc:  # noqa: BLE001
            sys.stderr.write(f"trellis-context write failed: {exc}\n")

        max_bytes = COMPACT_MAX_BYTES if mode == "user" else DEFAULT_MAX_BYTES
        inject = _truncate(context, max_bytes)
        display = {
            "session": "Trellis session context injected",
            "user": "Trellis compact breadcrumb",
            "subagent": f"Trellis sub-agent context ({_agent_kind(stdin_ctx)})",
        }.get(mode, "Trellis context refreshed")
        display = f"{display} (.snow/log/trellis-context.txt)"

        payload = {
            "additionalContext": inject,
            "display": display,
        }
        sys.stdout.write(json.dumps(payload, ensure_ascii=False))
        sys.stdout.write("\n")
        return 0
    except Exception as exc:  # noqa: BLE001 — absolute fail-open
        try:
            sys.stderr.write(f"write-trellis-context failed: {exc}\n")
            # Still emit empty-safe JSON so host can continue.
            sys.stdout.write(
                json.dumps(
                    {
                        "additionalContext": "# Trellis context unavailable (hook error)\n",
                        "display": "Trellis context hook error (fail-open)",
                    },
                    ensure_ascii=False,
                )
            )
            sys.stdout.write("\n")
        except Exception:
            pass
        return 0


if __name__ == "__main__":
    raise SystemExit(main())
