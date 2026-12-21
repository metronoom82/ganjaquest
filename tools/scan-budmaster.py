#!/usr/bin/env python3
"""Scan een Budmaster-build en zet hem naast Ganja Quest.

Gebruik:
    python3 tools/scan-budmaster.py /pad/naar/BUDMASTER_full_..._deel1_gamecode.zip
    python3 tools/scan-budmaster.py /pad/naar/uitgepakte-map
    python3 tools/scan-budmaster.py build.zip --json docs/budmaster-scan.json

Wat het doet, zonder externe bibliotheken:
  1. inventaris: bestanden per type, aantal en omvang;
  2. beeldformaten: breedte/hoogte uit de bestandsheader (PNG, JPEG, WebP, GIF);
  3. dubbelen: SHA-256 vergelijken met Spel/ zodat je ziet wat je al hebt;
  4. systemen: functie- en schermnamen uit HTML/JS, vergeleken met onze eigen namen;
  5. rapport in Markdown op stdout (en optioneel JSON ernaast).

Er wordt niets verplaatst of overschreven. Alleen lezen.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import struct
import sys
import zipfile
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ONS_SPEL = ROOT / "Spel"

BEELD = {".png", ".jpg", ".jpeg", ".webp", ".gif", ".bmp", ".avif"}
TEKST = {".html", ".htm", ".js", ".mjs", ".json", ".css", ".txt", ".md"}


# ---------------------------------------------------------------- inlezen
def iter_bronnen(pad: Path):
    """Levert (naam, bytes-lezer) per bestand, uit een map of uit een zip."""
    if pad.is_dir():
        for p in sorted(pad.rglob("*")):
            if p.is_file():
                yield str(p.relative_to(pad)), (lambda p=p: p.read_bytes())
        return
    if zipfile.is_zipfile(pad):
        with zipfile.ZipFile(pad) as z:
            for info in z.infolist():
                if info.is_dir():
                    continue
                yield info.filename, (lambda i=info: z.read(i))
        return
    raise SystemExit(f"Geen map en geen zip: {pad}")


def afmetingen(data: bytes):
    """(breedte, hoogte) uit de header, of None."""
    try:
        if data[:8] == b"\x89PNG\r\n\x1a\n":
            w, h = struct.unpack(">II", data[16:24])
            return w, h
        if data[:6] in (b"GIF87a", b"GIF89a"):
            w, h = struct.unpack("<HH", data[6:10])
            return w, h
        if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
            soort = data[12:16]
            if soort == b"VP8 ":
                w, h = struct.unpack("<HH", data[26:30])
                return w & 0x3FFF, h & 0x3FFF
            if soort == b"VP8L":
                b = data[21:25]
                w = 1 + (((b[1] & 0x3F) << 8) | b[0])
                h = 1 + (((b[3] & 0x0F) << 10) | (b[2] << 2) | ((b[1] & 0xC0) >> 6))
                return w, h
            if soort == b"VP8X":
                w = 1 + int.from_bytes(data[24:27], "little")
                h = 1 + int.from_bytes(data[27:30], "little")
                return w, h
        if data[:2] == b"\xff\xd8":
            i = 2
            while i < len(data) - 9:
                if data[i] != 0xFF:
                    i += 1
                    continue
                merk = data[i + 1]
                if merk in (0xC0, 0xC1, 0xC2, 0xC3, 0xC5, 0xC6, 0xC7, 0xC9, 0xCA, 0xCB, 0xCD, 0xCE, 0xCF):
                    h, w = struct.unpack(">HH", data[i + 5:i + 9])
                    return w, h
                lengte = struct.unpack(">H", data[i + 2:i + 4])[0]
                i += 2 + lengte
    except Exception:
        return None
    return None


# ---------------------------------------------------------------- analyse
def inventaris(bestanden):
    per_type = defaultdict(lambda: [0, 0])
    for naam, data in bestanden:
        ext = os.path.splitext(naam)[1].lower()
        per_type[ext or "(geen)"] [0] += 1
        per_type[ext or "(geen)"] [1] += len(data)
    return per_type


def systeemnamen(teksten):
    """Functies, schermen en id's uit HTML/JS — om systemen te vergelijken."""
    functies, schermen, ids = set(), set(), set()
    for naam, tekst in teksten:
        functies.update(re.findall(r"function\s+([A-Za-z_$][\w$]*)", tekst))
        for m in re.findall(r"(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:\([^)]*\)|[A-Za-z_$][\w$]*)\s*=>", tekst):
            functies.add(m)
        for m in re.findall(r"SCREENS\s*=\s*\[([^\]]*)\]", tekst):
            schermen.update(x.strip().strip("'\"") for x in m.split(",") if x.strip())
        ids.update(re.findall(r"getElementById\(\s*['\"]([^'\"]+)['\"]", tekst))
        ids.update(re.findall(r"id=\"([A-Za-z][\w-]*)\"", tekst))
    return functies, schermen, ids


def onze_kant():
    hashes, teksten, namen = {}, [], set()
    for p in sorted(ONS_SPEL.rglob("*")):
        if not p.is_file():
            continue
        namen.add(p.name.lower())
        try:
            data = p.read_bytes()
        except OSError:
            continue
        hashes.setdefault(hashlib.sha256(data).hexdigest(), p.relative_to(ROOT).as_posix())
        if p.suffix.lower() in TEKST and len(data) < 4_000_000:
            teksten.append((p.name, data.decode("utf-8", "replace")))
    functies, schermen, ids = systeemnamen(teksten)
    return hashes, namen, functies, schermen, ids


def fmt_mb(n):
    return f"{n / 1048576:.1f} MB"


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("pad", help="zip of uitgepakte map van de Budmaster-build")
    ap.add_argument("--json", help="schrijf de ruwe scan hierheen")
    ap.add_argument("--still", action="store_true", help="alleen inventaris, geen beeldanalyse")
    args = ap.parse_args()

    pad = Path(args.pad).expanduser()
    if not pad.exists():
        raise SystemExit(f"Bestaat niet: {pad}")

    onz_hash, onz_namen, onz_func, onz_scr, onz_ids = onze_kant()

    alle, beelden, teksten, dubbel, hernoemd = [], [], [], [], []
    tot_bytes = 0
    for naam, lezer in iter_bronnen(pad):
        ext = os.path.splitext(naam)[1].lower()
        try:
            data = lezer()
        except Exception as fout:  # beschadigd bestand mag de scan niet stoppen
            print(f"  ! kon {naam} niet lezen: {fout}", file=sys.stderr)
            continue
        tot_bytes += len(data)
        alle.append((naam, ext, len(data)))
        h = hashlib.sha256(data).hexdigest()
        if h in onz_hash:
            dubbel.append((naam, onz_hash[h]))
        elif os.path.basename(naam).lower() in onz_namen:
            hernoemd.append(naam)
        if ext in BEELD and not args.still:
            dim = afmetingen(data)
            beelden.append((naam, len(data), dim))
        if ext in TEKST and len(data) < 4_000_000:
            teksten.append((naam, data.decode("utf-8", "replace")))

    func, scr, ids = systeemnamen(teksten)
    nieuw_func = sorted(func - onz_func)
    nieuw_scr = sorted(scr - onz_scr)

    per_type = Counter()
    omvang = Counter()
    for _, ext, n in alle:
        per_type[ext or "(geen)"] += 1
        omvang[ext or "(geen)"] += n

    print(f"# Budmaster-scan: {pad.name}\n")
    print(f"{len(alle)} bestanden, {fmt_mb(tot_bytes)}\n")
    print("## Samenstelling\n")
    print("| type | bestanden | omvang |")
    print("|---|---|---|")
    for ext, n in per_type.most_common(12):
        print(f"| {ext} | {n} | {fmt_mb(omvang[ext])} |")

    if beelden:
        grootste = sorted(beelden, key=lambda x: -x[1])[:12]
        print(f"\n## Beeld: {len(beelden)} bestanden\n")
        print("| bestand | omvang | afmeting |")
        print("|---|---|---|")
        for naam, n, dim in grootste:
            print(f"| {naam} | {fmt_mb(n)} | {f'{dim[0]}×{dim[1]}' if dim else '?'} |")

    print("\n## Al in Ganja Quest\n")
    print(f"- identiek bestand (zelfde inhoud): **{len(dubbel)}**")
    for naam, waar in dubbel[:10]:
        print(f"  - {naam} = {waar}")
    print(f"- zelfde bestandsnaam, andere inhoud: **{len(hernoemd)}**")
    for naam in hernoemd[:10]:
        print(f"  - {naam}")

    print("\n## Systemen\n")
    print(f"- functies in Budmaster: {len(func)} (waarvan {len(nieuw_func)} niet in Ganja Quest)")
    print(f"- schermen: {', '.join(neuwer for neuwer in nieuw_scr) if nieuw_scr else 'geen nieuwe schermnamen'}")
    if nieuw_func:
        print("- voorbeelden nieuwe functies: " + ", ".join(nieuw_func[:20]))
    raakvlak = sorted(set(re.findall(r"[a-z]+-[a-z]+", " ".join(ids))) & {"metal-ritueel", "cafe-ritueel", "home-ritueel"})
    if raakvlak:
        print("- gedeelde module-ids: " + ", ".join(raakvlak))

    print("\n## Oordeel per categorie\n")
    print("| categorie | wat je ermee doet |")
    print("|---|---|")
    print("| code die niet in Ganja Quest zit | lezen, systeem overnemen als het past |")
    print("| code die wij al hebben | laten liggen; onze versie is verder (i18n, save, audio) |")
    print("| beelden die wij niet hebben | kandidaat voor achtergronden of sprites |")
    print("| beelden met dezelfde naam | eerst naast elkaar leggen, dan pas kiezen |")
    print("| dubbele bestanden (zelfde hash) | weggooien |")

    if args.json:
        uit = {
            "bron": str(pad),
            "bestanden": [{"naam": n, "type": e, "bytes": b} for n, e, b in alle],
            "beelden": [{"naam": n, "bytes": b, "breedte": d[0] if d else None, "hoogte": d[1] if d else None} for n, b, d in beelden],
            "dubbel": [{"budmaster": a, "ganjaquest": b} for a, b in dubbel],
            "zelfde_naam_andere_inhoud": hernoemd,
            "functies_nieuw": nieuw_func,
            "schermen_nieuw": nieuw_scr,
        }
        Path(args.json).write_text(json.dumps(uit, ensure_ascii=False, indent=1), encoding="utf-8")
        print(f"\nJSON: {args.json}")


if __name__ == "__main__":
    main()
