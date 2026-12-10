#!/usr/bin/env python3
"""Safely extract Ownr update ZIPs uploaded under uploads/.

The GitHub workflow contains a bootstrap-safe equivalent so it can be installed
before this script exists in the empty repository. This script supports local
validation and future workflow consolidation.
"""
from __future__ import annotations

import argparse
import shutil
import zipfile
from pathlib import Path, PurePosixPath

ROOT = Path(__file__).resolve().parents[1]
UPLOADS = ROOT / "uploads"
BLOCKED_PARTS = {".git", "node_modules", ".next"}
BLOCKED_PREFIXES = {".github/workflows"}
DELETE_MANIFEST = ROOT / "OWNR_DELETE.txt"


def validate_member(name: str) -> PurePosixPath | None:
    path = PurePosixPath(name)
    if path.is_absolute() or ".." in path.parts or not path.parts:
        raise ValueError(f"Unsafe archive path: {name}")
    if any(part in BLOCKED_PARTS for part in path.parts):
        return None
    if path.parts[0] == "uploads" and path.as_posix() != "uploads/.gitkeep":
        return None
    if any(str(path).startswith(prefix + "/") or str(path) == prefix for prefix in BLOCKED_PREFIXES):
        return None
    if name.startswith("__MACOSX/") or name.endswith(".DS_Store"):
        return None
    return path


def extract_archives(dry_run: bool = False) -> list[str]:
    extracted: list[str] = []
    archives = sorted(ROOT.glob("*.zip")) + sorted(UPLOADS.glob("*.zip"))
    if not archives:
        return extracted

    for archive in archives:
        with zipfile.ZipFile(archive) as bundle:
            for member in bundle.infolist():
                relative = validate_member(member.filename)
                if relative is None or member.is_dir():
                    continue
                # Reject Unix symlinks to prevent writes outside the repository.
                mode = (member.external_attr >> 16) & 0o170000
                if mode == 0o120000:
                    raise ValueError(f"Symlinks are not permitted in update ZIPs: {member.filename}")
                target = (ROOT / Path(*relative.parts)).resolve()
                if ROOT not in target.parents:
                    raise ValueError(f"Archive path escapes repository: {member.filename}")
                extracted.append(relative.as_posix())
                if not dry_run:
                    target.parent.mkdir(parents=True, exist_ok=True)
                    with bundle.open(member) as source, target.open("wb") as destination:
                        shutil.copyfileobj(source, destination)
        if not dry_run:
            archive.unlink()

    if not dry_run and DELETE_MANIFEST.exists():
        for raw in DELETE_MANIFEST.read_text(encoding="utf-8").splitlines():
            line = raw.strip()
            if not line or line.startswith("#"):
                continue
            relative = validate_member(line)
            if relative is None:
                continue
            if relative.parts[0] == ".github":
                raise ValueError(f"GitHub configuration is protected from deletion: {line}")
            if relative.parts[0] == "uploads":
                raise ValueError(f"Upload inbox paths cannot be deleted through the manifest: {line}")
            target = (ROOT / Path(*relative.parts)).resolve()
            if ROOT not in target.parents:
                raise ValueError(f"Deletion path escapes repository: {line}")
            if target.is_file() or target.is_symlink():
                target.unlink()
            elif target.is_dir():
                shutil.rmtree(target)
        DELETE_MANIFEST.unlink(missing_ok=True)

    return extracted


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()
    paths = extract_archives(dry_run=args.dry_run)
    print(f"Validated/imported {len(paths)} file(s).")
    for path in paths:
        print(path)


if __name__ == "__main__":
    main()
