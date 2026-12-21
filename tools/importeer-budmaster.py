#!/usr/bin/env python3
"""BUDMASTER deel voor deel binnenhalen: uitpakken, scannen, vastleggen in git.

    python3 tools/importeer-budmaster.py budmaster/deel1.zip --commit
    python3 tools/importeer-budmaster.py budmaster/ --commit        # alle zips in de map
    python3 tools/importeer-budmaster.py budmaster/deel2.zip --commit --met-bestanden

Wat het doet, per zip:
  1. het deelnummer uit de bestandsnaam halen (deel1 ... deel6);
  2. veilig uitpakken naar budmaster/deel<N>_<naam>/  (weigert ../ en absolute paden,
     en weigert te overschrijven wat er al staat zonder --force);
  3. tools/scan-budmaster.py erop loslaten, ruwe uitslag in budmaster/scan-deel<N>.json;
  4. een leesbaar verslag schrijven naar docs/budmaster-deel<N>.md;
  5. met --commit: precies dat ene deel als eigen commit vastleggen.

De zip zelf gaat niet mee in git (zie .gitignore). De uitgepakte bestanden ook niet,
tenzij je --met-bestanden meegeeft; standaard staat alleen het verslag in de commit,
zodat de geschiedenis leesbaar blijft en de repo niet met 110 MB tegelijk groeit.
"""

import argparse
import re
import subprocess
import sys
import zipfile
from pathlib import Path

HIER = Path(__file__).resolve().parent
REPO = HIER.parent
SCANNER = HIER / "scan-budmaster.py"
MAX_BYTES = 400 * 1024 * 1024  # populaire zip-bom, ruime grens


def deelnummer(zip_pad: Path) -> int:
    m = re.search(r"deel[ _-]?(\d+)", zip_pad.name, re.I)
    if m:
        return int(m.group(1))
    m = re.search(r"(\d+)", zip_pad.name)
    return int(m.group(1)) if m else 1


def slug(zip_pad: Path) -> str:
    """deel2_sprites.zip -> deel2-sprites"""
    naam = re.sub(r"^BUDMASTER[_a-z]*_\d{8}[_-]?", "", zip_pad.stem, flags=re.I)
    naam = re.sub(r"^deel[ _-]?\d+[ _-]?", "", naam, flags=re.I)  # deelnummer staat al vooraan
    naam = re.sub(r"[^A-Za-z0-9]+", "-", naam).strip("-").lower()
    return naam or zip_pad.stem.lower()


def veilig_uitpakken(zip_pad: Path, doel: Path, force: bool) -> list[Path]:
    with zipfile.ZipFile(zip_pad) as z:
        inhoud = z.infolist()
        totaal = sum(i.file_size for i in inhoud)
        if totaal > MAX_BYTES:
            raise SystemExit(f"Geweigerd: {zip_pad.name} pakt uit naar {totaal/1048576:.0f} MB.")
        for i in inhoud:
            naam = i.filename
            if naam.startswith("/") or ".." in Path(naam).parts or re.match(r"^[A-Za-z]:", naam):
                raise SystemExit(f"Geweigerd: onveilig pad in {zip_pad.name}: {naam}")
        if doel.exists() and any(doel.iterdir()) and not force:
            raise SystemExit(f"{doel} bestaat al met inhoud. Gebruik --force om te overschrijven.")
        doel.mkdir(parents=True, exist_ok=True)
        z.extractall(doel)
        return [doel / i.filename for i in inhoud if not i.is_dir()]


def git(*args: str, check: bool = True) -> subprocess.CompletedProcess:
    r = subprocess.run(["git", *args], cwd=REPO, text=True, capture_output=True)
    if check and r.returncode != 0:
        raise SystemExit(f"git {' '.join(args)} faalde:\n{r.stderr.strip() or r.stdout.strip()}")
    return r


def verwerk(zip_pad: Path, args) -> bool:
    nummer = args.deel or deelnummer(zip_pad)
    basis = Path(args.uitmap).expanduser().resolve() if args.uitmap else REPO / "budmaster"
    doel = basis / f"deel{nummer}_{slug(zip_pad)}"
    verslag = REPO / "docs" / f"budmaster-deel{nummer}.md"
    ruw = REPO / "budmaster" / f"scan-deel{nummer}.json"

    try:
        waar = doel.relative_to(REPO).as_posix()
    except ValueError:
        waar = str(doel)
    print(f"== {zip_pad.name}  ->  {waar}")
    bestanden = veilig_uitpakken(zip_pad, doel, args.force)
    print(f"   {len(bestanden)} bestanden uitgepakt")

    scan = subprocess.run(
        [sys.executable, str(SCANNER), str(doel), "--json", str(ruw)],
        cwd=REPO, text=True, capture_output=True,
    )
    if scan.returncode != 0:
        print(scan.stderr, file=sys.stderr)
        raise SystemExit(f"Scanner faalde op {zip_pad.name}")

    kop = (
        f"# Budmaster deel {nummer} — scan\n\n"
        f"Bron: `{zip_pad.name}` ({zip_pad.stat().st_size/1048576:.1f} MB), "
        f"uitgepakt in `{waar}`.\n"
        f"Automatisch gemaakt door `tools/importeer-budmaster.py`; niet met de hand bijwerken.\n\n"
        "---\n\n"
    )
    verslag.write_text(kop + scan.stdout, encoding="utf-8")
    print(f"   verslag: {verslag.relative_to(REPO)}")

    if not args.commit:
        print("   (geen commit; voeg --commit toe om dit deel vast te leggen)")
        return True

    paden = [verslag.relative_to(REPO).as_posix(), ruw.relative_to(REPO).as_posix()]
    if args.met_bestanden:
        try:
            paden.append(doel.relative_to(REPO).as_posix())
        except ValueError:
            raise SystemExit("--met-bestanden kan niet samen met een --uitmap buiten de repo")
    # budmaster/ is genegeerd op de LEESMIJ en de scan-json's na; -f voorkomt dat een
    # aangescherpte ignore-regel het verslag stilzwijgend buiten de commit houdt.
    git("add", "-f", "--", *paden)
    staged = git("diff", "--cached", "--name-only").stdout.strip()
    if not staged:
        print("   niets nieuws om vast te leggen")
        return True

    titel = f"Budmaster deel {nummer} binnengehaald en gescand"
    lichaam = (
        f"{titel}\n\n"
        f"Bron: {zip_pad.name} ({zip_pad.stat().st_size} bytes).\n"
        f"Uitgepakt in {waar} (niet in git).\n\n"
        f"Verslag: {verslag.relative_to(REPO)}\n"
        f"Ruwe scan: {ruw.relative_to(REPO)}\n"
    )
    git("-c", "user.name=Arena Agent", "-c", "user.email=agent@arena.ai",
        "commit", "-q", "-m", lichaam)
    kort = git("log", "-1", "--oneline").stdout.strip()
    print(f"   commit: {kort}")
    return True


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("bron", help="zip-bestand of map met zips")
    ap.add_argument("--deel", type=int, help="forceer het deelnummer")
    ap.add_argument("--commit", action="store_true", help="elk deel als eigen commit vastleggen")
    ap.add_argument("--met-bestanden", action="store_true",
                    help="ook de uitgepakte bestanden committen (groot; standaard niet)")
    ap.add_argument("--uitmap", help="hier uitpakken in plaats van budmaster/ (bijv. /tmp/budmaster)")
    ap.add_argument("--force", action="store_true", help="bestaande uitpakmap overschrijven")
    args = ap.parse_args()

    bron = Path(args.bron).expanduser()
    if not bron.exists():
        raise SystemExit(f"Bestaat niet: {bron}")
    zips = [bron] if bron.is_file() else sorted(bron.glob("*.zip"))
    if not zips:
        raise SystemExit(f"Geen zip gevonden in {bron}")

    # Op deelnummer sorteren, zodat de geschiedenis dezelfde volgorde heeft als de build.
    zips.sort(key=deelnummer)
    if not (REPO / ".git").exists():
        raise SystemExit(f"Geen git-repo gevonden in {REPO}")

    print(f"{len(zips)} zip(s) te verwerken in {REPO}\n")
    for z in zips:
        verwerk(z, args)
        print()
    if args.commit:
        print(git("log", "--oneline", "-3").stdout.rstrip())
    return 0


if __name__ == "__main__":
    sys.exit(main())
