#!/usr/bin/env python3
"""Verify preservation of the accepted originals before a V0.2b.1 release.

Reads the immutable accepted Git tree and the working files. The only output
written is the adjacent scope-check.json. No historical test suite is run.
"""
from __future__ import annotations

import hashlib
import io
import json
from pathlib import Path
import subprocess
import sys


ROOT = Path(__file__).resolve().parents[2]
BASELINE = "ad6dd8674f24c7e149007c267740018f8742dc8b"
ACCEPTED_APP = "versions/v0.2a.4/index.html"
CANDIDATE = "versions/v0.2b.1/index.html"
ALLOWED_REVIEW_EDITS = frozenset({"README.md", "CHANGELOG.md"})
OUTPUT = Path(__file__).with_suffix(".json")


def sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def git(*args: str, stdin: bytes | None = None) -> bytes:
    return subprocess.run(
        ["git", *args], cwd=ROOT, input=stdin, stdout=subprocess.PIPE,
        stderr=subprocess.PIPE, check=True,
    ).stdout


def accepted_files() -> tuple[list[dict], dict[str, bytes]]:
    if git("rev-parse", BASELINE + "^{commit}").decode().strip() != BASELINE:
        raise ValueError("The accepted baseline commit could not be resolved exactly.")
    entries = []
    for item in git("ls-tree", "-r", "-z", BASELINE).split(b"\0"):
        if not item:
            continue
        metadata, raw_path = item.split(b"\t", 1)
        mode, kind, object_id = metadata.decode("ascii").split()
        if kind != "blob":
            raise ValueError("An unsupported non-file entry exists in the accepted tree.")
        entries.append({"path": raw_path.decode("utf-8"), "mode": mode, "object": object_id})
    entries.sort(key=lambda entry: entry["path"])

    # Read each accepted blob once through a single read-only Git process.
    object_ids = sorted({entry["object"] for entry in entries})
    data = io.BytesIO(git("cat-file", "--batch", stdin=("\n".join(object_ids) + "\n").encode("ascii")))
    blobs = {}
    for expected in object_ids:
        object_id, kind, size = data.readline().decode("ascii").strip().split()
        if object_id != expected or kind != "blob":
            raise ValueError("The accepted Git blob response is inconsistent.")
        content = data.read(int(size))
        if len(content) != int(size) or data.read(1) != b"\n":
            raise ValueError("An accepted Git blob is incomplete.")
        blobs[object_id] = content
    return entries, blobs


def current_bytes(path: str, mode: str) -> bytes:
    target = ROOT / path
    if mode == "120000":
        if not target.is_symlink():
            raise ValueError("Accepted symlink is no longer a symlink.")
        return str(target.readlink()).encode("utf-8")
    if target.is_symlink():
        raise ValueError("An accepted regular file has been replaced by a symlink.")
    return target.read_bytes()


def bounded(data: bytes, start: bytes, end: bytes, *, include_end: bool) -> bytes:
    if data.count(start) != 1 or data.count(end) != 1:
        raise ValueError("A protected source boundary is missing or ambiguous: " + start.decode("ascii"))
    first = data.index(start)
    last = data.index(end, first + len(start))
    if include_end:
        last += len(end)
        if data[last:last + 2] == b"\r\n":
            last += 2
        elif data[last:last + 1] == b"\n":
            last += 1
    return data[first:last]


def protected_regions(data: bytes) -> dict[str, bytes]:
    return {
        "station5_function_html": bounded(
            data,
            b"    <!-- Station 5: reference viewer and controls stay together. -->",
            b"<script>", include_end=False,
        ),
        "azm_css": bounded(
            data, b"    /* V0.2a.4 AZM additions start:",
            b"    /* V0.2a.4 AZM additions end. */", include_end=True,
        ),
        "azm_javascript": bounded(
            data, b"/* V0.2a.4 AZM tools start:",
            b"/* V0.2a.4 AZM tools end. */", include_end=True,
        ),
        "assessStructure": bounded(
            data, b"function assessStructure(",
            b"function initialChain(", include_end=False,
        ),
    }


def run() -> dict:
    result = {
        "status": "FAIL",
        "baseline_main_commit": BASELINE,
        "accepted_version": "V0.2a.4",
        "candidate": CANDIDATE,
        "allowed_review_edits": sorted(ALLOWED_REVIEW_EDITS),
        "errors": [],
    }
    try:
        entries, blobs = accepted_files()
        result["baseline_tree"] = git("rev-parse", BASELINE + "^{tree}").decode().strip()
        protected, allowed = [], []
        originals = {}
        for entry in entries:
            path = entry["path"]
            expected = blobs[entry["object"]]
            originals[path] = expected
            record = {"path": path, "bytes": len(expected), "baseline_sha256": sha256(expected)}
            try:
                actual = current_bytes(path, entry["mode"])
                record.update(sha256=sha256(actual), unchanged=actual == expected)
            except (OSError, ValueError) as error:
                record.update(sha256=None, unchanged=False, error=str(error))
            if path in ALLOWED_REVIEW_EDITS:
                allowed.append(record)
                if record.get("error"):
                    result["errors"].append("Review documentation must remain a readable file: " + path)
            else:
                protected.append(record)
                if not record["unchanged"]:
                    result["errors"].append("Accepted original changed or missing: " + path)

        archive_apps = [item for item in protected
                        if item["path"].startswith("versions/") and item["path"].endswith("/index.html")]
        result["counts"] = {
            "baseline_tracked_files": len(entries),
            "protected_original_files": len(protected),
            "unchanged_original_files": sum(item["unchanged"] for item in protected),
            "changed_or_missing_original_files": sum(not item["unchanged"] for item in protected),
            "allowed_review_files": len(allowed),
            "changed_allowed_review_files": sum(not item["unchanged"] for item in allowed),
            "archived_application_files": len(archive_apps),
            "historical_document_files": sum(item["path"].startswith("docs/") for item in protected),
            "historical_test_files": sum(item["path"].startswith("tests/") for item in protected),
        }
        result["protected_originals"] = protected
        result["review_files"] = allowed
        result["archived_applications"] = [{"path": item["path"], "sha256": item["sha256"], "unchanged": item["unchanged"]}
                                            for item in archive_apps]
        for key, path in [("released_entry", "index.html"), ("accepted_archive", ACCEPTED_APP)]:
            result[key] = next(item for item in protected if item["path"] == path)
        if len(archive_apps) != 11:
            result["errors"].append("The accepted baseline must contain all 11 archived application files.")

        # This digest makes the complete sorted path/hash inventory comparable
        # without replacing the individual evidence retained above.
        manifest = b"".join(
            item["path"].encode("utf-8") + b"\0" + item["baseline_sha256"].encode("ascii") + b"\n"
            for item in protected
        )
        result["original_inventory_sha256"] = sha256(manifest)
        result["original_inventory_encoding"] = "UTF-8; each sorted path, NUL, accepted SHA-256, LF"

        candidate = (ROOT / CANDIDATE).read_bytes()
        result["candidate_sha256"] = sha256(candidate)
        baseline_regions = protected_regions(originals[ACCEPTED_APP])
        candidate_regions = protected_regions(candidate)
        region_results = []
        for name, expected in baseline_regions.items():
            actual = candidate_regions[name]
            record = {"region": name, "bytes": len(expected), "baseline_sha256": sha256(expected),
                      "candidate_sha256": sha256(actual), "unchanged": actual == expected}
            region_results.append(record)
            if not record["unchanged"]:
                result["errors"].append("Accepted in-app region changed: " + name)
        result["preserved_regions_in_candidate"] = region_results
        result["counts"]["protected_in_app_regions"] = len(region_results)
        result["counts"]["unchanged_in_app_regions"] = sum(item["unchanged"] for item in region_results)
        result["new_version_files"] = "The separate V0.2b.1 app, new curated data, documentation and tests are additions outside the accepted-file inventory."
        result["scope"] = "Byte preservation only; no renderer, chemistry or historical test-suite execution."
        result["checker"] = {"path": str(Path(__file__).relative_to(ROOT)), "sha256": sha256(Path(__file__).read_bytes())}
        result["status"] = "PASS" if not result["errors"] else "FAIL"
    except Exception as error:
        result["errors"].append(type(error).__name__ + ": " + str(error))
    return result


def main() -> int:
    result = run()
    OUTPUT.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    summary = {key: result[key] for key in ["status", "baseline_main_commit", "candidate_sha256", "counts", "errors"] if key in result}
    print(json.dumps(summary, ensure_ascii=False, indent=2))
    return 0 if result["status"] == "PASS" else 1


if __name__ == "__main__":
    sys.exit(main())
