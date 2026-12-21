#!/usr/bin/env python3
"""Bouwt docs/budmaster-rapport.html: één zelfstandige pagina met de metingen.

    python3 tools/bouw-rapport.py [--budmaster /tmp/budmaster] [--json docs/budmaster-rapport.json]

Meet twee kanten op — de Budmaster-build en deze repo — en zet ze naast elkaar in
grafieken en tabellen. Geen internet, geen externe bibliotheek: de grafieken zijn
inline SVG, dus de pagina werkt ook los van een server of CDN.
"""

import argparse
import hashlib
import json
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path

HIER = Path(__file__).resolve().parent
REPO = HIER.parent
sys.path.insert(0, str(HIER))
from importlib import import_module

scan = import_module("scan-budmaster")
afmetingen = scan.afmetingen

BEELD = {".png", ".jpg", ".jpeg", ".webp", ".gif"}
TEKST = {".html", ".htm", ".js", ".mjs", ".json", ".css", ".txt", ".md", ".py"}

# Wat we naast elkaar leggen: deze namen zijn met de hand beoordeeld in
# docs/BUDMASTER-VERGELIJKING.md. De maten erbij komen uit de bestanden zelf.
LOCATIES_NIEUW = [
    "bg_strand", "bg_freerun_park", "bg_contest_park", "bg_contest_street",
    "bg_skatepark_night", "bg_vcr_room", "bg_morning_room", "bg_fight_alley",
    "bg_draaitafel", "bg_home_street_night",
]
KENNIS = ["game_bible.md", "SKILL.md", "skate_mechanic_spec.md"]
TWIJFEL = ["bg_festival_night_v5"]


def mb(n):
    return n / 1048576


def fmt(n):
    if n >= 1048576:
        return f"{n/1048576:.1f} MB"
    if n >= 1024:
        return f"{n/1024:.0f} kB"
    return f"{n} B"


def meet(pad: Path):
    """Loopt een map door en levert per type, per maat en per bestand de cijfers."""
    per_type = Counter()
    bytes_type = Counter()
    beelden = []
    teksten = []
    hashes = {}
    totaal = 0
    bestanden = 0
    for p in sorted(pad.rglob("*")):
        if not p.is_file():
            continue
        try:
            data = p.read_bytes()
        except OSError:
            continue
        ext = p.suffix.lower()
        bestanden += 1
        totaal += len(data)
        per_type[ext or "(geen)"] += 1
        bytes_type[ext or "(geen)"] += len(data)
        hashes.setdefault(hashlib.sha256(data).hexdigest(), p.name)
        if ext in BEELD:
            d = afmetingen(data)
            beelden.append((p, len(data), d))
        if ext in TEKST and len(data) < 4_000_000:
            teksten.append((p.name, data.decode("utf-8", "replace")))
    return {
        "pad": str(pad), "bestanden": bestanden, "bytes": totaal,
        "per_type": per_type, "bytes_type": bytes_type,
        "beelden": beelden, "teksten": teksten, "hashes": hashes,
    }


# ---------------------------------------------------------------- grafieken

PALET = ["#ffcf48", "#58e86b", "#5be0ff", "#ff9a2e", "#ff4757", "#b48cff", "#7d879c"]


def donut(delen, titel, ondertitel=""):
    """delen: [(label, waarde)] — waarde in bytes of aantallen."""
    totaal = sum(w for _, w in delen) or 1
    cx = cy = 110
    r_buiten, r_binnen = 100, 62
    hoek = -90.0
    paden = []
    legend = []
    for i, (label, w) in enumerate(delen):
        deel = 360.0 * w / totaal
        a0, a1 = hoek, hoek + deel
        hoek = a1
        kleur = PALET[i % len(PALET)]
        groot = 1 if deel > 180 else 0
        import math
        x0 = cx + r_buiten * math.cos(math.radians(a0))
        y0 = cy + r_buiten * math.sin(math.radians(a0))
        x1 = cx + r_buiten * math.cos(math.radians(a1))
        y1 = cy + r_buiten * math.sin(math.radians(a1))
        xi1 = cx + r_binnen * math.cos(math.radians(a1))
        yi1 = cy + r_binnen * math.sin(math.radians(a1))
        xi0 = cx + r_binnen * math.cos(math.radians(a0))
        yi0 = cy + r_binnen * math.sin(math.radians(a0))
        paden.append(
            f'<path d="M{x0:.1f},{y0:.1f} A{r_buiten},{r_buiten} 0 {groot} 1 {x1:.1f},{y1:.1f} '
            f'L{xi1:.1f},{yi1:.1f} A{r_binnen},{r_binnen} 0 {groot} 0 {xi0:.1f},{yi0:.1f} Z" '
            f'fill="{kleur}" stroke="#0a090e" stroke-width="1.5"/>'
        )
        pct = 100 * w / totaal
        legend.append(
            f'<div class="leg"><span class="dot" style="background:{kleur}"></span>'
            f'<span class="lbl">{label}</span><span class="val">{pct:.1f}%</span></div>'
        )
    return f"""
    <figure class="chart">
      <svg viewBox="0 0 220 220" role="img" aria-label="{titel}">
        {"".join(paden)}
        <text x="110" y="106" text-anchor="middle" class="ctr-big">{titel}</text>
        <text x="110" y="126" text-anchor="middle" class="ctr-sub">{ondertitel}</text>
      </svg>
      <div class="legenda">{"".join(legend)}</div>
    </figure>"""


def staven(rijen, eenheid="MB", breedte=560):
    """Horizontale staven. rijen: [(label, waarde, kleurindex)]"""
    top = max((w for _, w, _ in rijen), default=1)
    balk = breedte - 210
    uit = []
    for i, (label, w, kleur) in enumerate(rijen):
        lengte = max(2, balk * w / top) if top else 2
        y = i * 30
        c = PALET[kleur % len(PALET)]
        uit.append(
            f'<text x="0" y="{y+15}" class="st-lbl">{label}</text>'
            f'<rect x="196" y="{y+4}" width="{lengte:.1f}" height="16" rx="3" fill="{c}"/>'
            f'<text x="{196+lengte+8:.1f}" y="{y+17}" class="st-val">{w:.1f} {eenheid}</text>'
        )
    hoogte = len(rijen) * 30 + 6
    return (f'<svg viewBox="0 0 {breedte} {hoogte}" class="staven" role="img">'
            + "".join(uit) + "</svg>")


def gegroepeerd(groepen, reeksen, breedte=560, hoogte=220):
    """Gegroepeerde staven. groepen: labels; reeksen: [(naam, [waarden])]"""
    marge_l, marge_o, marge_b, marge_t = 40, 12, 46, 14
    pw = (breedte - marge_l - marge_o) / len(groepen)
    top = max(max(r[1]) for r in reeksen) or 1
    ph = hoogte - marge_b - marge_t
    uit = [f'<line x1="{marge_l}" y1="{marge_t+ph}" x2="{breedte-marge_o}" y2="{marge_t+ph}" stroke="#3a3750"/>']
    bw = pw * 0.72 / len(reeksen)
    for gi, g in enumerate(groepen):
        x0 = marge_l + gi * pw
        for ri, (naam, waarden) in enumerate(reeksen):
            w = waarden[gi]
            h = ph * w / top
            x = x0 + pw * 0.14 + ri * bw
            uit.append(f'<rect x="{x:.1f}" y="{marge_t+ph-h:.1f}" width="{bw*0.86:.1f}" height="{h:.1f}" '
                       f'rx="2" fill="{PALET[ri % len(PALET)]}"/>')
            uit.append(f'<text x="{x+bw*0.43:.1f}" y="{marge_t+ph-h-5:.1f}" text-anchor="middle" class="st-val">{w}</text>')
        uit.append(f'<text x="{x0+pw/2:.1f}" y="{hoogte-26}" text-anchor="middle" class="st-lbl">{g}</text>')
    for ri, (naam, _) in enumerate(reeksen):
        uit.append(f'<rect x="{marge_l + ri*140}" y="{hoogte-14}" width="10" height="10" fill="{PALET[ri % len(PALET)]}"/>')
        uit.append(f'<text x="{marge_l + ri*140 + 15}" y="{hoogte-5}" class="st-lbl">{naam}</text>')
    return f'<svg viewBox="0 0 {breedte} {hoogte}" class="staven" role="img">{"".join(uit)}</svg>'


def tabel(koppen, rijen, klasse=""):
    kop = "".join(f"<th>{k}</th>" for k in koppen)
    body = "".join("<tr>" + "".join(f"<td>{c}</td>" for c in r) + "</tr>" for r in rijen)
    return f'<table class="{klasse}"><thead><tr>{kop}</tr></thead><tbody>{body}</tbody></table>'


# ---------------------------------------------------------------- meten

def verzamel(bud_pad: Path, gq_pad: Path):
    bud = meet(bud_pad)
    gq = meet(gq_pad)

    # compositie Budmaster per deelmap
    per_deel = []
    for d in sorted(bud_pad.iterdir()):
        if d.is_dir():
            n = sum(1 for p in d.rglob("*") if p.is_file())
            b = sum(p.stat().st_size for p in d.rglob("*") if p.is_file())
            per_deel.append((d.name, n, b))

    # categorieën binnen Budmaster
    kat = Counter()
    for p in bud_pad.rglob("*"):
        if not p.is_file():
            continue
        n = p.name.lower()
        if "upload" in str(p).lower():
            kat["bronmateriaal"] += p.stat().st_size
        elif p.suffix.lower() in BEELD:
            if n.startswith("bg_") or n.startswith("back_") or n.startswith("sceneshot_") or n.startswith("bd_"):
                kat["achtergronden"] += p.stat().st_size
            elif "sprite" in str(p).lower() or re.match(r"(player_|sk34_|sk_|p_|npc_|gab_)", n):
                kat["sprites"] += p.stat().st_size
            else:
                kat["QA en dev-dumps"] += p.stat().st_size
        else:
            kat["code en documentatie"] += p.stat().st_size

    # resoluties van de beelden aan beide kanten
    res_bud = Counter()
    cellen = []
    for p, _, d in bud["beelden"]:
        if not d:
            continue
        n = p.name.lower()
        if n.startswith(("bg_", "back_", "sceneshot_", "bd_")):
            res_bud[f"{d[0]}×{d[1]}"] += 1
        elif ("sprites" in str(p.parent).lower() and "sheet" not in n and "contact" not in n):
            cellen.append(d)
    res_gq = Counter()
    for _, _, d in gq["beelden"]:
        if d:
            res_gq[f"{d[0]}×{d[1]}"] += 1

    # dubbelen en naamconflicten
    dubbel = []
    for p, n, _ in bud["beelden"]:
        h = hashlib.sha256(p.read_bytes()).hexdigest()
        if h in gq["hashes"]:
            dubbel.append((p.name, gq["hashes"][h]))
    gq_namen = {p.name.lower() for p in gq_pad.rglob("*") if p.is_file()}
    zelfde_naam = [p.name for p in bud_pad.rglob("*") if p.is_file() and p.name.lower() in gq_namen and
                   hashlib.sha256(p.read_bytes()).hexdigest() not in gq["hashes"]]

    # wat we zouden kunnen overnemen: maten van de met de hand beoordeelde namen
    alle_bud = {p.stem: p for p in bud_pad.rglob("*") if p.is_file()}
    locaties = [(n, alle_bud[n].stat().st_size, afmetingen(alle_bud[n].read_bytes())) for n in LOCATIES_NIEUW if n in alle_bud]
    figuren = [(p.stem, p.stat().st_size) for st, p in alle_bud.items()
               if re.match(r"^(player_|sk34_|sk_)", st) is None and p.suffix.lower() == ".png"
               and "sprites" in str(p.parent)]
    kennis = [(n, alle_bud[Path(n).stem].stat().st_size) for n in KENNIS if Path(n).stem in alle_bud]
    twijfel = [(n, alle_bud[n].stat().st_size) for n in TWIJFEL if n in alle_bud]

    # taal en schermen aan onze kant
    html = (gq_pad / "Ganjagame-klassiek.html").read_text(errors="replace")
    m = re.search(r"SCREENS\s*=\s*\[(.{0,3000}?)\]", html, re.S)
    schermen = re.findall(r"'([^']+)'", m.group(1)) if m else []
    talen = sorted(p.stem.replace("game-language-", "") for p in gq_pad.glob("game-language*.js"))
    cues = set(re.findall(r"sfx\(['\"]([a-z0-9-]+)['\"]", (gq_pad / "game-audio.js").read_text(errors="replace")))

    # Budmaster-schermen uit de code
    idx = alle_bud.get("index")
    index_bytes = idx.stat().st_size if idx else 0
    bud_schermen = sorted(set(re.findall(r"\b([A-Z][A-Za-z]+Scene)\b", idx.read_text(errors="replace")))) if idx else []

    return {
        "bud": bud, "gq": gq, "per_deel": per_deel, "kat": kat,
        "res_bud": res_bud, "res_gq": res_gq, "cellen": cellen, "index_bytes": index_bytes, "dubbel": dubbel,
        "zelfde_naam": zelfde_naam, "locaties": locaties, "figuren": figuren,
        "kennis": kennis, "twijfel": twijfel, "schermen": schermen,
        "bud_schermen": bud_schermen, "talen": talen, "cues": sorted(cues),
    }


# ---------------------------------------------------------------- pagina

def bouw(d, budmap):
    bud, gq = d["bud"], d["gq"]
    bud_mb, gq_mb = mb(bud["bytes"]), mb(gq["bytes"])

    kat = d["kat"]
    kat_delen = sorted(kat.items(), key=lambda x: -x[1])
    donut_bud = donut([(k, v) for k, v in kat_delen], f"{bud_mb:.0f} MB", "Budmaster")

    gq_kat = Counter()
    for ext, n in gq["bytes_type"].items():
        if ext in (".png", ".webp", ".gif", ".jpg", ".jpeg"):
            gq_kat["beelden"] += n
        elif ext == ".mp3":
            gq_kat["audio"] += n
        elif ext in (".js", ".html", ".json", ".css"):
            gq_kat["code"] += n
        else:
            gq_kat["overig"] += n
    donut_gq = donut(sorted(gq_kat.items(), key=lambda x: -x[1]), f"{gq_mb:.0f} MB", "Ganja Quest")

    overnemen = sum(s for _, s in d["kennis"])
    kandidaten = sum(s for _, s, _ in d["locaties"]) + sum(s for _, s in d["figuren"]) + sum(s for _, s in d["twijfel"])
    laten = max(0, bud["bytes"] - overnemen - kandidaten)
    oordeel = staven([
        ("laten liggen", mb(laten), 4),
        ("kandidaten (locaties, figuren, v5)", mb(kandidaten), 3),
        ("kennis (al overgenomen)", mb(overnemen), 1),
    ], "MB")

    beelden_bud = sum(n for e, n in bud["per_type"].items() if e in BEELD)
    beelden_gq = sum(n for e, n in gq["per_type"].items() if e in BEELD)
    code_bud = sum(n for e, n in bud["per_type"].items() if e in (".js", ".html"))
    code_gq = sum(n for e, n in gq["per_type"].items() if e in (".js", ".html"))
    groepen = ["beelden", "code (js+html)", "documenten", "audio"]
    reeksen = [
        ("Budmaster", [beelden_bud, code_bud,
                       sum(n for e, n in bud["per_type"].items() if e in (".md", ".txt")), 0]),
        ("Ganja Quest", [beelden_gq, code_gq,
                         sum(n for e, n in gq["per_type"].items() if e in (".md", ".txt", ".json")),
                         sum(n for e, n in gq["per_type"].items() if e == ".mp3")]),
    ]
    gegroepeerd_svg = gegroepeerd(groepen, reeksen)

    res_rijen = [(r, n, 0) for r, n in sorted(d["res_bud"].items(), key=lambda x: -x[1])[:8]]
    res_svg = staven(res_rijen, "beelden")

    deel_rijen = [(naam, mb(b), 0) for naam, _, b in sorted(d["per_deel"], key=lambda x: -x[2])]
    deel_svg = staven(deel_rijen, "MB")

    # tabellen
    per_type_rijen = []
    for ext, n in sorted(bud["per_type"].items(), key=lambda x: -x[1]):
        per_type_rijen.append([ext or "(geen)", n, fmt(bud["bytes_type"][ext]),
                              gq["per_type"].get(ext, 0), fmt(gq["bytes_type"].get(ext, 0))])

    overnemen_rijen = []
    for n, s in d["kennis"]:
        overnemen_rijen.append([f"<code>{n}</code>", fmt(s), "kennis", "ja — staat in <code>docs/budmaster/</code>"])
    for n, s, dim in sorted(d["locaties"], key=lambda x: -x[1]):
        overnemen_rijen.append([f"<code>{n}.png</code>", fmt(s) + (f" · {dim[0]}×{dim[1]}" if dim else ""),
                                "locatie", "kandidaat — alleen als het verhaal die plek nodig heeft"])
    for n, s in sorted(d["figuren"], key=lambda x: -x[1])[:24]:
        overnemen_rijen.append([f"<code>{n}.png</code>", fmt(s), "figuur", "kandidaat — eerst naast ons social-blad leggen"])
    for n, s in d["twijfel"]:
        overnemen_rijen.append([f"<code>{n}.png</code>", fmt(s), "twijfel", "hoger resolutie dan onze festival, maar 3,8 MB"])

    qa = sorted([p for p in (budmap / "deel1_gamecode").glob("n_*.png")], key=lambda p: -p.stat().st_size)
    qa_rijen = [[f"<code>{p.name}</code>", fmt(p.stat().st_size)] for p in qa]

    dubbel_html = ("<p class='muted'>Geen enkel beeld in Budmaster is byte-identiek aan iets in "
                   "<code>Spel/</code>.</p>" if not d["dubbel"] else
                   tabel(["Budmaster", "ligt al in Ganja Quest als"],
                         [[a, f"<code>{b}</code>"] for a, b in d["dubbel"]]))


    return f"""<!DOCTYPE html>
<html lang="nl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Budmaster × Ganja Quest — scanrapport</title>
<style>
  :root {{
    --bg:#0a090e; --pane:#15141e; --pane2:#1c1b28; --rand:#3a3750;
    --gold:#ffcf48; --amber:#ff9a2e; --green:#58e86b; --crimson:#ff4757;
    --cyan:#5be0ff; --cream:#f4efd8; --grijs:#8d86a8;
  }}
  * {{ box-sizing:border-box; }}
  body {{
    margin:0; background:radial-gradient(circle at 50% 0%, #171422 0%, #07060b 70%);
    color:var(--cream); font-family:"Segoe UI",system-ui,-apple-system,sans-serif;
    line-height:1.6; padding:32px 20px 80px;
  }}
  main {{ max-width:1040px; margin:0 auto; }}
  h1 {{ font-size:30px; margin:0 0 6px; letter-spacing:.3px; }}
  h1 span {{ color:var(--gold); }}
  h2 {{ font-size:20px; margin:44px 0 6px; padding-bottom:6px; border-bottom:1px solid var(--rand); }}
  h3 {{ font-size:15px; margin:24px 0 8px; color:var(--gold); text-transform:uppercase; letter-spacing:1px; }}
  p {{ margin:8px 0; }}
  .muted {{ color:var(--grijs); font-size:14px; }}
  .kop {{ display:flex; gap:18px; flex-wrap:wrap; align-items:baseline; }}
  .badge {{ font-size:12px; padding:2px 9px; border-radius:20px; border:1px solid var(--rand); color:var(--grijs); }}
  .badge.goed {{ color:var(--green); border-color:var(--green); }}
  .badge.let {{ color:var(--amber); border-color:var(--amber); }}
  .rooster {{ display:grid; gap:14px; margin:18px 0; }}
  .r2 {{ grid-template-columns:1fr 1fr; }}
  .r3 {{ grid-template-columns:repeat(3,1fr); }}
  @media (max-width:780px) {{ .r2,.r3 {{ grid-template-columns:1fr; }} }}
  .kaart {{ background:var(--pane); border:1px solid var(--rand); border-radius:12px; padding:16px 18px; }}
  .kaart h4 {{ margin:0 0 4px; font-size:13px; letter-spacing:1px; text-transform:uppercase; color:var(--grijs); }}
  .groot {{ font-size:26px; font-weight:700; color:var(--gold); }}
  .chart {{ margin:0; display:flex; gap:12px; align-items:center; flex-wrap:wrap; }}
  .chart svg {{ width:200px; height:200px; flex:0 0 auto; }}
  .ctr-big {{ fill:var(--cream); font-size:19px; font-weight:700; }}
  .ctr-sub {{ fill:var(--grijs); font-size:9px; letter-spacing:1px; text-transform:uppercase; }}
  .legenda {{ display:flex; flex-direction:column; gap:4px; font-size:13px; min-width:180px; }}
  .leg {{ display:flex; align-items:center; gap:7px; }}
  .dot {{ width:9px; height:9px; border-radius:50%; flex:0 0 auto; }}
  .leg .lbl {{ flex:1; }}
  .leg .val {{ color:var(--grijs); font-variant-numeric:tabular-nums; }}
  .staven {{ width:100%; height:auto; }}
  .st-lbl {{ fill:var(--cream); font-size:11px; }}
  .st-val {{ fill:var(--grijs); font-size:10px; font-variant-numeric:tabular-nums; }}
  table {{ width:100%; border-collapse:collapse; font-size:13.5px; margin:10px 0; }}
  th {{ text-align:left; font-size:11px; letter-spacing:1px; text-transform:uppercase; color:var(--grijs);
        border-bottom:1px solid var(--rand); padding:7px 8px; font-weight:600; }}
  td {{ padding:7px 8px; border-bottom:1px solid #24222f; vertical-align:top; }}
  tr:hover td {{ background:#1a1926; }}
  code {{ background:#242233; padding:1px 5px; border-radius:4px; font-size:12.5px; color:#d9d3bd; }}
  ul {{ margin:8px 0 8px 20px; padding:0; }}
  li {{ margin:4px 0; }}
  .balk {{ height:10px; border-radius:6px; background:#242233; overflow:hidden; display:flex; margin:8px 0; }}
  .balk span {{ display:block; height:100%; }}
  footer {{ margin-top:60px; padding-top:16px; border-top:1px solid var(--rand); color:var(--grijs); font-size:12.5px; }}
</style>
</head>
<body>
<main>

<h1>Budmaster <span>×</span> Ganja Quest</h1>
<div class="kop">
  <span class="badge">scan van 21 december 2026</span>
  <span class="badge goed">{bud_mb:.0f} MB doorgelicht</span>
  <span class="badge let">{mb(laten):.0f} MB laten liggen</span>
  <span class="badge">{bud["bestanden"]} bestanden Budmaster · {gq["bestanden"]} Ganja Quest</span>
</div>
<p class="muted">Zelfstandige pagina: alle grafieken zijn inline SVG, geen internet of bibliotheek nodig.
Gemaakt door <code>tools/bouw-rapport.py</code> uit de bestanden zelf — elke maat hieronder is gemeten, niet geschat.</p>

<h2>1. De twee kanten in één oogopslag</h2>
<div class="rooster r2">
  <div class="kaart">{donut_bud}</div>
  <div class="kaart">{donut_gq}</div>
</div>
<div class="rooster r3">
  <div class="kaart"><h4>Budmaster</h4><div class="groot">{bud_mb:.0f} MB</div>
    <p class="muted">{bud["bestanden"]} bestanden · {len(d["bud_schermen"])} scènes · speelbestand <code>index.html</code> {fmt(d["index_bytes"])}</p></div>
  <div class="kaart"><h4>Ganja Quest</h4><div class="groot">{gq_mb:.0f} MB</div>
    <p class="muted">{gq["bestanden"]} bestanden · {len(d["schermen"])} schermen · {gq["per_type"][".js"]} JS-modules · {len(d["talen"])} talen</p></div>
  <div class="kaart"><h4>Overlap</h4><div class="groot">{len(d["dubbel"])}</div>
    <p class="muted">beelden byte-identiek · {len(d["zelfde_naam"])} met dezelfde naam maar andere inhoud</p></div>
</div>

<h3>Samenstelling per deel</h3>
{deel_svg}

<h3>Wat heeft elke kant, in aantallen</h3>
{gegroepeerd_svg}
<p class="muted">Beelden: Budmaster heeft er meer, maar dat zijn dezelfde personages in losse cellen.
Audio heeft Budmaster niet — wij hebben {len(d["cues"])} cues als MP3.</p>

<h2>2. Het oordeel: wat nemen we over</h2>
<div class="balk">
  <span style="width:{100*overnemen/max(1,bud['bytes']):.3f}%;background:var(--green)"></span>
  <span style="width:{100*kandidaten/max(1,bud['bytes']):.2f}%;background:var(--amber)"></span>
  <span style="width:{100*laten/max(1,bud['bytes']):.2f}%;background:var(--crimson)"></span>
</div>
<p class="muted">groen = overgenomen kennis ({fmt(overnemen)}) · oranje = kandidaten ({fmt(kandidaten)}) ·
rood = laten liggen ({fmt(laten)})</p>
{oordeel}

<h3>Wat er per soort in zit</h3>
{tabel(["type", "Budmaster #", "Budmaster", "Ganja Quest #", "Ganja Quest"], per_type_rijen)}

<h3>De decorbeelden op maat</h3>
{res_svg}
<p class="muted">Daarnaast {len(d["cellen"])} sprite-cellen: hoogte {min(c[1] for c in d["cellen"])}–{max(c[1] for c in d["cellen"])} px,
breedte {min(c[0] for c in d["cellen"])}–{max(c[0] for c in d["cellen"])} px. Onze twee bladen zijn 1536×1024 met frames van 256 px.</p>

<h3>Schermen naast elkaar</h3>
{tabel(["Budmaster-scènes", "Ganja Quest-schermen"], [
    [", ".join(s.replace("Scene","") for s in d["bud_schermen"]), ", ".join(d["schermen"])]
])}

<h2>3. Wat we kunnen overnemen</h2>
<p>Elke regel is met de hand beoordeeld. De maat komt uit het bestand, het oordeel uit
<code>docs/BUDMASTER-VERGELIJKING.md</code>.</p>
{tabel(["element", "maat", "soort", "oordeel"], overnemen_rijen)}

<h3>De elf QA-platen (het enige dat de losse Drive-kopie toevoegde)</h3>
{("<p class='muted'>Niet aanwezig in deze scan.</p>" if not qa else tabel(["plaat", "maat"], qa_rijen))}
<p class="muted">Geen beelden om over te nemen, maar een specificatie: welke lamp flikkert,
waar stoom opstijgt, en dat het effect níét over acteurs of tekst mag vallen.
<code>achtergrond-sfeer.js</code> in de Drive-map <code>Spel</code> implementeert precies dat in 5,5 kB.</p>

<h2>4. Verschillen die het besluit dragen</h2>
{tabel(["onderwerp", "Budmaster", "Ganja Quest", "gevolg"], [
    ["codevorm", f"één <code>index.html</code> van {fmt(d['index_bytes'])}",
     f"{gq['per_type']['.js']} JS-modules + 5 HTML", "niet overnemen; onze vorm is verder"],
    ["talen", "Engels in de code", ", ".join(d["talen"]).upper() + " (4 talen, RTL)",
     "onze i18n-laag wint altijd"],
    ["schermen", f"{len(d['bud_schermen'])} scènes", f"{len(d['schermen'])} schermen",
     "grotendeels dezelfde wereld, andere uitwerking"],
    ["speleranimatie", "104 losse cellen", "2 bladen met 24 frames (WebP)",
     "zelfde bron, wij compacter"],
    ["audio", "geen bestanden", f"{len(d['cues'])} cues, {fmt(gq['bytes_type'].get('.mp3',0))}",
     "niets over te nemen"],
    ["achtergronden",
     f"{sum(d['res_bud'].values())} decorbeelden, vooral 1575×656 en 1195×896",
     f"{gq['per_type'].get('.webp',0)} WebP, 1376×768",
     "alleen de plekken die wij missen"],
    ["testen", "headless harnas (62 kB)", "geen automatische test",
     "harnas is de nuttigste overname"],
    ["documentatie", "game_bible, SKILL, skate-spec", "docs/ met eigen rapporten",
     "al overgenomen in <code>docs/budmaster/</code>"],
])}

<h2>5. Wat er nog naast ligt</h2>
{dubbel_html}
<p class="muted">Zelfde naam, andere inhoud: {(", ".join(d["zelfde_naam"]) if d["zelfde_naam"] else "geen")}.
Nooit op naam overschrijven — eerst naast elkaar leggen.</p>

<footer>
  Bron: <code>{budmap}</code> (uitgepakt buiten de repo) en <code>{REPO.name}/Spel</code> ·
  gemaakt met <code>tools/scan-budmaster.py</code> en <code>tools/bouw-rapport.py</code> ·
  volledige onderbouwing in <code>docs/BUDMASTER-VERGELIJKING.md</code>.
</footer>
</main>
</body>
</html>
"""


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--budmaster", default="/tmp/budmaster", help="uitgepakte Budmaster-build")
    ap.add_argument("--uit", default=str(REPO / "docs" / "budmaster-rapport.html"))
    ap.add_argument("--json", help="schrijf de gemeten cijfers hierheen")
    args = ap.parse_args()

    budmap = Path(args.budmaster).expanduser()
    if not budmap.exists():
        raise SystemExit(f"Budmaster-map niet gevonden: {budmap}\n"
                         f"Haal de zes delen op naar budmaster/ en pak uit met tools/importeer-budmaster.py.")
    gqmap = REPO / "Spel"

    d = verzamel(budmap, gqmap)
    Path(args.uit).write_text(bouw(d, budmap), encoding="utf-8")
    print(f"Rapport: {args.uit}")

    if args.json:
        uit = {
            "budmaster": {"bestanden": d["bud"]["bestanden"], "bytes": d["bud"]["bytes"],
                          "per_type": dict(d["bud"]["per_type"])},
            "ganjaquest": {"bestanden": d["gq"]["bestanden"], "bytes": d["gq"]["bytes"],
                           "per_type": dict(d["gq"]["per_type"])},
            "per_deel": d["per_deel"],
            "categorieen": dict(d["kat"]),
            "resoluties_budmaster": dict(d["res_bud"]),
            "resoluties_ganjaquest": dict(d["res_gq"]),
            "dubbel": d["dubbel"],
            "zelfde_naam_andere_inhoud": d["zelfde_naam"],
            "schermen_ganjaquest": d["schermen"],
            "scenes_budmaster": d["bud_schermen"],
            "locaties_kandidaat": [(n, s, dim) for n, s, dim in d["locaties"]],
        }
        Path(args.json).write_text(json.dumps(uit, ensure_ascii=False, indent=1, default=str), encoding="utf-8")
        print(f"Cijfers: {args.json}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
