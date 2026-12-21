#!/usr/bin/env python3
"""Bouwt het speelpakket: manifest opnieuw berekenen en een schone ZIP maken.

Gebruik:  python3 tools/build-pakket.py [--version v5.1]

Wat het doet:
  1. loopt START.html, LEESMIJ.txt en Spel/** na;
  2. slaat ontwikkelaarsbestanden over (zie EXCLUDE);
  3. schrijft Spel/PAKKET-MANIFEST.json met bytes + sha256 per bestand;
  4. schrijft release/Ganja-Quest-COMPLEET-<versie>.zip;
  5. controleert daarna elke hash en of de ZIP compleet is.
"""
import argparse
import hashlib
import json
import os
import sys
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# Niet mee in het speelpakket: ontwikkelaarsdocumentatie en het manifest zelf.
EXCLUDE = {
    "Spel/DESIGNCONTROLE-HELE-GAME.md",
    "Spel/PAKKET-MANIFEST.json",
}
# Nooit meenemen, ook niet als ze per ongeluk in de map staan.
SKIP_DIRS = {".git", "node_modules", "dist", "test", "google_drive", ".arena"}


def sha256(path):
    h = hashlib.sha256()
    with open(path, "rb") as handle:
        for block in iter(lambda: handle.read(1 << 20), b""):
            h.update(block)
    return h.hexdigest()


def collect():
    files = []
    for name in ("START.html", "LEESMIJ.txt"):
        path = os.path.join(ROOT, name)
        if os.path.isfile(path):
            files.append(name)
    spel = os.path.join(ROOT, "Spel")
    for base, dirs, names in os.walk(spel):
        dirs[:] = sorted(d for d in dirs if d not in SKIP_DIRS)
        for name in sorted(names):
            rel = os.path.relpath(os.path.join(base, name), ROOT).replace(os.sep, "/")
            if rel in EXCLUDE:
                continue
            files.append(rel)
    return sorted(files)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--version", default="complete-v5.1")
    parser.add_argument("--no-zip", action="store_true")
    args = parser.parse_args()

    files = collect()
    entries = []
    for rel in files:
        path = os.path.join(ROOT, rel)
        entries.append({
            "path": rel,
            "source": rel[len("Spel/"):] if rel.startswith("Spel/") else rel,
            "bytes": os.path.getsize(path),
            "sha256": sha256(path),
        })

    manifest = {"version": args.version, "files": entries}
    out = os.path.join(ROOT, "Spel", "PAKKET-MANIFEST.json")
    with open(out, "w", encoding="utf-8") as handle:
        json.dump(manifest, handle, ensure_ascii=False, indent=1)
        handle.write("\n")
    total = sum(e["bytes"] for e in entries)
    print(f"manifest: {len(entries)} bestanden, {total/1e6:.1f} MB -> {os.path.relpath(out, ROOT)}")

    if args.no_zip:
        return 0

    dist = os.path.join(ROOT, "release")
    os.makedirs(dist, exist_ok=True)
    zpath = os.path.join(dist, f"Ganja-Quest-COMPLEET-{args.version.replace('complete-','')}.zip")
    with zipfile.ZipFile(zpath, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
        for rel in files:
            zf.write(os.path.join(ROOT, rel), rel)
        zf.write(out, "Spel/PAKKET-MANIFEST.json")

    # Controle: elke hash opnieuw en elk bestand in de ZIP aanwezig.
    problems = []
    with zipfile.ZipFile(zpath) as zf:
        names = set(zf.namelist())
        for entry in entries:
            if entry["path"] not in names:
                problems.append("ontbreekt in zip: " + entry["path"])
            if sha256(os.path.join(ROOT, entry["path"])) != entry["sha256"]:
                problems.append("hash wijkt af: " + entry["path"])
        if "Spel/PAKKET-MANIFEST.json" not in names:
            problems.append("manifest ontbreekt in zip")
        if zf.testzip() is not None:
            problems.append("zip is beschadigd")

    size = os.path.getsize(zpath)
    print(f"zip: {os.path.relpath(zpath, ROOT)} ({size/1e6:.1f} MB, {len(files)+1} bestanden)")
    if problems:
        print("\nCONTROLE MISLUKT:")
        for p in problems:
            print("  -", p)
        return 1
    print("controle: alle hashes en bestanden kloppen")
    return 0


if __name__ == "__main__":
    sys.exit(main())
